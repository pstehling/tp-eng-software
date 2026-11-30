// Testes do adaptador do Gemini (padrão Adapter, PP-01) — RF-10, RN-05, DA-10.
// Parte do CT-35 (docs/testes/plano-de-testes.md, seção 9): tradução de erros e troca de
// modelo quando o primeiro está sobrecarregado. O fetch é falso: nada sai para a rede.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const src = path.join(__dirname, '..', 'src');
const { AdaptadorGemini, URL_BASE } = require(path.join(src, 'servicos', 'adaptador-gemini.js'));
const { ServicoIA, MOTIVOS_FALHA_IA: MOTIVOS } = require(path.join(src, 'servicos', 'servico-ia.js'));

// Resposta HTTP mínima no formato que o adaptador lê
function respostaHttp(status, corpo) {
  return { ok: status >= 200 && status < 300, status, json: async () => corpo };
}

const respostaComTexto = (texto) => respostaHttp(200, {
  candidates: [{ content: { parts: [{ text: texto }] }, finishReason: 'STOP' }],
});

// fetch falso: devolve as respostas da lista em ordem e guarda as chamadas
function fetchFalso(respostas) {
  const chamadas = [];
  const buscar = async (url, opcoes) => {
    chamadas.push({ url, opcoes, corpo: JSON.parse(opcoes.body) });
    const proxima = respostas.shift();
    if (proxima instanceof Error) throw proxima;
    return proxima;
  };
  return { buscar, chamadas };
}

const PEDIDO = {
  instrucoes: 'Seja um tutor.',
  historico: [
    { papel: 'user', conteudo: 'O que é pilha?' },
    { papel: 'assistant', conteudo: 'LIFO.' },
    { papel: 'user', conteudo: 'E fila?' },
  ],
};

function adaptador(respostas, extras = {}) {
  const falso = fetchFalso(respostas);
  const servico = new AdaptadorGemini({ chaveApi: 'chave-teste', modelos: ['modelo-a', 'modelo-b'], fetch: falso.buscar, ...extras });
  return { servico, chamadas: falso.chamadas };
}

describe('AdaptadorGemini — tradução para a API do Gemini', () => {
  test('é um ServicoIA e exige chave e modelos', () => {
    assert.ok(adaptador([]).servico instanceof ServicoIA);
    assert.throws(() => new ServicoIA(), TypeError);
    assert.throws(() => new AdaptadorGemini({ chaveApi: '', modelos: ['m'] }));
    assert.throws(() => new AdaptadorGemini({ chaveApi: 'k', modelos: [] }));
  });

  test('envia instruções e histórico no formato do Gemini, com a chave no cabeçalho (RN-05)', async () => {
    const { servico, chamadas } = adaptador([respostaComTexto('FIFO.')]);
    const resultado = await servico.responder(PEDIDO);

    assert.deepEqual(resultado, { sucesso: true, texto: 'FIFO.', modelo: 'modelo-a' });
    const [{ url, opcoes, corpo }] = chamadas;
    assert.equal(url, `${URL_BASE}/modelo-a:generateContent`);
    assert.doesNotMatch(url, /chave-teste/); // a chave não aparece na URL
    assert.equal(opcoes.headers['x-goog-api-key'], 'chave-teste');
    assert.deepEqual(corpo.systemInstruction, { parts: [{ text: 'Seja um tutor.' }] });
    assert.deepEqual(corpo.contents.map((c) => c.role), ['user', 'model', 'user']);
    assert.equal(corpo.contents[2].parts[0].text, 'E fila?');
  });

  test('ignora as partes de "pensamento" do modelo e junta o texto', async () => {
    const { servico } = adaptador([respostaHttp(200, {
      candidates: [{ content: { parts: [{ text: 'rascunho', thought: true }, { text: 'Parte 1. ' }, { text: 'Parte 2.' }] } }],
    })]);
    assert.equal((await servico.responder(PEDIDO)).texto, 'Parte 1. Parte 2.');
  });
});

describe('AdaptadorGemini — falhas e troca de modelo (DA-10)', () => {
  test('modelo sobrecarregado (503) ou sem cota (429): tenta o próximo da lista', async () => {
    const { servico, chamadas } = adaptador([respostaHttp(503, { error: { message: 'high demand' } }), respostaComTexto('ok')]);
    const resultado = await servico.responder(PEDIDO);
    assert.equal(resultado.modelo, 'modelo-b');
    assert.deepEqual(chamadas.map((c) => c.url.split('/').pop()), ['modelo-a:generateContent', 'modelo-b:generateContent']);

    const cota = adaptador([respostaHttp(429, {}), respostaHttp(429, {})]);
    assert.equal((await cota.servico.responder(PEDIDO)).motivo, MOTIVOS.LIMITE_EXCEDIDO);
    assert.equal(cota.chamadas.length, 2);
  });

  test('chave inválida ou modelo inexistente vira ERRO_CONFIGURACAO, sem tentar outro modelo', async () => {
    for (const status of [400, 403, 404]) {
      const { servico, chamadas } = adaptador([respostaHttp(status, { error: { message: 'API key not valid' } })]);
      const resultado = await servico.responder(PEDIDO);
      assert.equal(resultado.motivo, MOTIVOS.ERRO_CONFIGURACAO, String(status));
      assert.equal(chamadas.length, 1);
    }
  });

  test('falha de rede ou tempo limite vira INDISPONIVEL', async () => {
    const rede = adaptador([new TypeError('fetch failed'), new TypeError('fetch failed')]);
    assert.equal((await rede.servico.responder(PEDIDO)).motivo, MOTIVOS.INDISPONIVEL);

    // fetch que só termina quando o adaptador cancela a requisição
    const lento = new AdaptadorGemini({
      chaveApi: 'k', modelos: ['m'], tempoLimiteMs: 20,
      fetch: (url, { signal }) => new Promise((_, rejeitar) => {
        signal.addEventListener('abort', () => rejeitar(Object.assign(new Error('aborted'), { name: 'AbortError' })));
      }),
    });
    const resultado = await lento.responder(PEDIDO);
    assert.equal(resultado.motivo, MOTIVOS.INDISPONIVEL);
    assert.match(resultado.detalhe, /tempo limite/);
  });

  test('resposta barrada pelo filtro de segurança vira RESPOSTA_BLOQUEADA', async () => {
    const pedido = adaptador([respostaHttp(200, { promptFeedback: { blockReason: 'SAFETY' } })]);
    assert.equal((await pedido.servico.responder(PEDIDO)).motivo, MOTIVOS.RESPOSTA_BLOQUEADA);

    const candidato = adaptador([respostaHttp(200, { candidates: [{ finishReason: 'SAFETY' }] })]);
    assert.equal((await candidato.servico.responder(PEDIDO)).motivo, MOTIVOS.RESPOSTA_BLOQUEADA);
  });
});

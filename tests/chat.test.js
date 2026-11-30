// Testes do chat com IA — RF-10, US-09, RN-05, DA-10.
// Casos CT-32 a CT-35 de docs/testes/plano-de-testes.md (seção 9).
// A IA é falsa (tests/apoio/aplicacao.js): nenhum teste usa a rede nem a chave real.
//
// O limite de 10 perguntas por minuto vale por usuário e dura todo este arquivo (o app é um
// só); por isso as chamadas estão distribuídas entre ANA, BRUNO e ADMIN, e o limite em si é
// testado numa montagem separada, com relógio controlado (CT-35).

const { test, describe, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const express = require(path.join(__dirname, '..', 'src', 'node_modules', 'express'));
const { iniciar, ServicoIAFalso, ANA, BRUNO, ADMIN, MOTIVOS_FALHA_IA } = require('./apoio/aplicacao');
const { criarRotasChat } = require(path.join(__dirname, '..', 'src', 'rotas', 'chat.js'));

let ctx;
before(() => { ctx = iniciar(); });
after(() => ctx.fechar());

const perguntar = (token, corpo) => ctx.requisitar('POST', '/api/chat', { token, corpo });
const ultimaChamada = () => ctx.ia.chamadas[ctx.ia.chamadas.length - 1];

describe('CT-32: validação da pergunta (RF-10, RNF-02)', () => {
  test('sem token, o chat responde 401 e a IA não é chamada', async () => {
    const { status } = await perguntar(undefined, { mensagem: 'Oi' });
    assert.equal(status, 401);
    assert.equal(ctx.ia.chamadas.length, 0);
  });

  test('pergunta vazia ou acima de 2000 caracteres recebe 400', async () => {
    for (const mensagem of [undefined, '', '   ', 'x'.repeat(2001)]) {
      const { status, dados } = await perguntar(ANA.token, { mensagem });
      assert.equal(status, 400, JSON.stringify(mensagem)?.slice(0, 20));
      assert.equal(dados.sucesso, false);
    }
    assert.equal(ctx.ia.chamadas.length, 0);
  });

  test('histórico malformado recebe 400', async () => {
    const invalidos = [
      'não é lista',
      [{ autor: 'HACKER', texto: 'x' }],
      [{ autor: 'USUARIO', texto: '' }],
      Array.from({ length: 51 }, () => ({ autor: 'USUARIO', texto: 'x' })),
    ];
    for (const historico of invalidos) {
      assert.equal((await perguntar(ANA.token, { mensagem: 'Oi', historico })).status, 400);
    }
  });
});

describe('CT-33: resposta mantendo o contexto da conversa (US-09, critério 1)', () => {
  test('a pergunta chega à IA e a resposta volta para a página', async () => {
    const { status, dados } = await perguntar(ANA.token, { mensagem: 'O que é uma fila?' });
    assert.equal(status, 200);
    assert.equal(dados.resposta, 'Resposta da IA para: O que é uma fila?');
    const { instrucoes, historico } = ultimaChamada();
    assert.deepEqual(historico, [{ papel: 'user', conteudo: 'O que é uma fila?' }]);
    assert.match(instrucoes, /português/);
    assert.doesNotMatch(instrucoes, /questão/);
  });

  test('as mensagens anteriores vão junto, cortadas nas 10 últimas e começando pelo estudante', async () => {
    const historico = [];
    for (let i = 0; i < 7; i += 1) {
      historico.push({ autor: 'USUARIO', texto: `pergunta ${i}` }, { autor: 'IA', texto: `resposta ${i}` });
    }
    const { status } = await perguntar(ANA.token, { mensagem: 'e agora?', historico });
    assert.equal(status, 200);
    const enviado = ultimaChamada().historico;
    assert.ok(enviado.length <= 10);
    assert.equal(enviado[0].papel, 'user');
    assert.deepEqual(enviado[enviado.length - 1], { papel: 'user', conteudo: 'e agora?' });
    assert.deepEqual(enviado[enviado.length - 2], { papel: 'assistant', conteudo: 'resposta 6' });
  });
});

describe('CT-34: contexto da questão e da matéria (RF-10, RF-09)', () => {
  test('antes de responder, a IA recebe a questão, mas não o gabarito', async () => {
    const { status, dados } = await perguntar(ANA.token, { mensagem: 'Me dá uma dica', questaoId: 'q1' });
    assert.equal(status, 200);
    assert.equal(dados.contexto.gabaritoLiberado, false);
    const { instrucoes } = ultimaChamada();
    assert.match(instrucoes, /merge sort/);
    assert.match(instrucoes, /B\) O\(n log n\)/);
    assert.match(instrucoes, /Algoritmos e Estruturas de Dados/);
    assert.match(instrucoes, /Ordenação/); // tópico da questão
    assert.doesNotMatch(instrucoes, /Gabarito/);
    assert.doesNotMatch(instrucoes, /sempre divide ao meio/); // explicação cadastrada
  });

  test('depois de responder, o gabarito e a explicação entram na conversa — só para quem respondeu', async () => {
    const resposta = await ctx.requisitar('POST', '/api/questoes/q1/respostas', { token: ANA.token, corpo: { alternativa_id: 'a' } });
    assert.equal(resposta.status, 201);

    const { dados } = await perguntar(ANA.token, { mensagem: 'Por que errei?', questaoId: 'q1' });
    assert.equal(dados.contexto.gabaritoLiberado, true);
    assert.match(ultimaChamada().instrucoes, /Gabarito: alternativa B/);
    assert.match(ultimaChamada().instrucoes, /sempre divide ao meio/);
    assert.match(ultimaChamada().instrucoes, /marcou a alternativa A \(incorreta\)/);

    // Bruno não respondeu a q1: para ele o gabarito continua fora da conversa
    const doBruno = await perguntar(BRUNO.token, { mensagem: 'Me dá uma dica', questaoId: 'q1' });
    assert.equal(doBruno.dados.contexto.gabaritoLiberado, false);
    assert.doesNotMatch(ultimaChamada().instrucoes, /Gabarito/);
  });

  test('com uma matéria, a IA recebe o nome dela', async () => {
    const { status, dados } = await perguntar(BRUNO.token, { mensagem: 'O que é normalização?', materiaId: 'bd' });
    assert.equal(status, 200);
    assert.deepEqual(dados.contexto.materia, { id: 'bd', nome: 'Banco de Dados' });
    assert.match(ultimaChamada().instrucoes, /Matéria em estudo: Banco de Dados/);
  });

  test('questão ou matéria inexistente recebe 404, sem chamar a IA', async () => {
    const antes = ctx.ia.chamadas.length;
    assert.equal((await perguntar(BRUNO.token, { mensagem: 'Oi', questaoId: 'nao-existe' })).status, 404);
    assert.equal((await perguntar(BRUNO.token, { mensagem: 'Oi', materiaId: 'nao-existe' })).status, 404);
    assert.equal(ctx.ia.chamadas.length, antes);
  });
});

describe('CT-35: falhas do provedor de IA afetam só o chat (US-09, critério 2; DA-10)', () => {
  let logOriginal;
  before(() => { logOriginal = console.error; console.error = () => {}; });
  after(() => { console.error = logOriginal; });
  afterEach(() => { ctx.ia.falha = null; });

  test('provedor indisponível: 503 com mensagem amigável e opção de reenviar; o resto da aplicação segue no ar', async () => {
    ctx.ia.falha = MOTIVOS_FALHA_IA.INDISPONIVEL;
    const { status, dados } = await perguntar(ADMIN.token, { mensagem: 'Oi' });
    assert.equal(status, 503);
    assert.equal(dados.podeReenviar, true);
    assert.match(dados.erro, /Tente reenviar/);
    assert.doesNotMatch(dados.erro, /falha simulada/); // o detalhe técnico fica só no log

    assert.equal((await ctx.requisitar('GET', '/api/materias', { token: ADMIN.token })).status, 200);
  });

  test('cota esgotada também permite reenviar; resposta bloqueada pede para reformular', async () => {
    ctx.ia.falha = MOTIVOS_FALHA_IA.LIMITE_EXCEDIDO;
    const limite = await perguntar(ADMIN.token, { mensagem: 'Oi' });
    assert.equal(limite.status, 503);
    assert.equal(limite.dados.podeReenviar, true);

    ctx.ia.falha = MOTIVOS_FALHA_IA.RESPOSTA_BLOQUEADA;
    const bloqueada = await perguntar(ADMIN.token, { mensagem: 'Oi' });
    assert.equal(bloqueada.status, 422);
    assert.equal(bloqueada.dados.podeReenviar, false);
  });

  test('sem chave configurada, o chat responde 503 e o /api/status informa', async () => {
    ctx.app.locals.servicoIA = null;
    try {
      const { status, dados } = await perguntar(ADMIN.token, { mensagem: 'Oi' });
      assert.equal(status, 503);
      assert.match(dados.erro, /GEMINI_API_KEY/);
      const estado = await ctx.requisitar('GET', '/api/status');
      assert.equal(estado.dados.servicos.ia, 'nao_configurado');
    } finally {
      ctx.app.locals.servicoIA = ctx.ia;
    }
    assert.equal((await ctx.requisitar('GET', '/api/status')).dados.servicos.ia, 'configurado');
  });

  test('cada usuário tem um limite de perguntas por minuto (429), que libera depois de 1 minuto', async () => {
    let relogio = 0;
    const aplicacao = express();
    aplicacao.use(express.json());
    aplicacao.use('/api', criarRotasChat({
      autenticar: (req, res, next) => { req.usuario = { id: req.get('x-usuario') }; next(); },
      obterRepositorios: () => null,
      obterServicoIA: () => new ServicoIAFalso(),
      limitePorMinuto: 2,
      agora: () => relogio,
    }));
    const servidor = aplicacao.listen(0);
    const enviar = (usuario) => fetch(`http://127.0.0.1:${servidor.address().port}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-usuario': usuario },
      body: JSON.stringify({ mensagem: 'Oi' }),
    }).then((r) => r.status);

    try {
      assert.deepEqual([await enviar('u1'), await enviar('u1'), await enviar('u1')], [200, 200, 429]);
      assert.equal(await enviar('u2'), 200); // o limite é de cada usuário
      relogio += 61000;
      assert.equal(await enviar('u1'), 200);
    } finally {
      servidor.close();
    }
  });
});

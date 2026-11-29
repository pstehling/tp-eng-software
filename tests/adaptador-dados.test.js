// Testes do adaptador de dados do Supabase (DA-07) — sem rede: um cliente falso registra
// as consultas montadas e devolve dados configurados. Caso CT-31 de docs/testes/plano-de-testes.md.
// Requisitos: RF-07, RF-09, RF-11 | RNF-03 | Regra: RN-04.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const src = path.join(__dirname, '..', 'src');
const {
  SupabaseRepositorioQuestoes,
  SupabaseRepositorioMateriais,
} = require(path.join(src, 'servicos', 'adaptador-supabase-dados.js'));
const { Questao, Pasta, Arquivo } = require(path.join(src, 'models'));

// Consulta falsa no estilo do cliente do Supabase: cada método encadeado é registrado e,
// ao ser aguardada (await), a consulta devolve a resposta configurada para a tabela.
function clienteFalso(respostas = {}) {
  const consultas = [];
  const armazenamento = [];
  function consulta(tabela) {
    const registro = { tabela, chamadas: [] };
    consultas.push(registro);
    const proxy = new Proxy({}, {
      get(_, metodo) {
        if (metodo === 'then') {
          const resposta = respostas[tabela]?.shift?.() || respostas[tabela] || { data: [], error: null };
          return (resolver) => resolver(resposta);
        }
        return (...args) => { registro.chamadas.push([metodo, ...args]); return proxy; };
      },
    });
    return proxy;
  }
  return {
    consultas,
    armazenamento,
    from: consulta,
    storage: {
      from: (bucket) => ({
        upload: async (caminho, conteudo, opcoes) => { armazenamento.push(['upload', bucket, caminho, opcoes]); return { data: {}, error: null }; },
        remove: async (caminhos) => { armazenamento.push(['remove', bucket, caminhos]); return { data: [], error: null }; },
      }),
    },
  };
}

const linhaQuestao = {
  id: 'aed-01', materia_id: 'aed', topico_id: 'aed-complexidade', dificuldade: 'FACIL',
  enunciado: 'Busca binária?', alternativas: [{ id: 'a', texto: 'O(1)' }, { id: 'b', texto: 'O(log n)' }],
  alternativa_correta: 'b', explicacao: 'Divide ao meio.',
};

describe('SupabaseRepositorioQuestoes', () => {
  test('CT-31: os filtros viram condições da consulta no banco (RNF-03)', async () => {
    const cliente = clienteFalso({ questoes: { data: [linhaQuestao], error: null } });
    const questoes = await new SupabaseRepositorioQuestoes(cliente).listarQuestoes({
      materiaId: 'aed', dificuldade: 'FACIL', q: '50%_off',
    });

    assert.ok(questoes[0] instanceof Questao);
    assert.equal(questoes[0].alternativaCorretaId, 'b');
    const chamadas = cliente.consultas[0].chamadas;
    assert.deepEqual(chamadas.filter(([m]) => m === 'eq'), [['eq', 'materia_id', 'aed'], ['eq', 'dificuldade', 'FACIL']]);
    // Os curingas % e _ digitados pelo usuário são escapados
    assert.deepEqual(chamadas.find(([m]) => m === 'ilike'), ['ilike', 'enunciado', '%50\\%\\_off%']);
  });

  test('CT-31: erro do banco vira exceção (tratada como 500 pelo app, DA-05)', async () => {
    const cliente = clienteFalso({ questoes: { data: null, error: { message: 'permission denied' } } });
    await assert.rejects(() => new SupabaseRepositorioQuestoes(cliente).obterQuestao('x'), /permission denied/);
  });

  test('CT-31: matérias trazem tópicos e contagem de questões', async () => {
    const cliente = clienteFalso({
      materias: { data: [{ id: 'aed', nome: 'AED', descricao: '' }], error: null },
      topicos: { data: [{ id: 't1', nome: 'Ordenação', materia_id: 'aed' }], error: null },
      questoes: { data: [{ materia_id: 'aed' }, { materia_id: 'aed' }, { materia_id: 'bd' }], error: null },
    });
    const [{ materia, totalQuestoes }] = await new SupabaseRepositorioQuestoes(cliente).listarMaterias();
    assert.equal(materia.topicos[0].nome, 'Ordenação');
    assert.equal(totalQuestoes, 2);
  });
});

describe('SupabaseRepositorioMateriais', () => {
  test('CT-31: toda consulta de materiais filtra pelo dono (RN-04, além da RLS)', async () => {
    const cliente = clienteFalso({ itens_materiais: { data: [{ id: 'p1', tipo: 'PASTA', nome: 'X', dono_id: 'u1', pasta_id: null }], error: null } });
    const itens = await new SupabaseRepositorioMateriais(cliente).listarItens('u1', null);
    assert.ok(itens[0] instanceof Pasta);
    const chamadas = cliente.consultas[0].chamadas;
    assert.deepEqual(chamadas.find(([m]) => m === 'eq'), ['eq', 'dono_id', 'u1']);
    assert.deepEqual(chamadas.find(([m]) => m === 'is'), ['is', 'pasta_id', null]);
  });

  test('CT-31: o arquivo vai para <dono>/<id> no Storage e o registro guarda o caminho', async () => {
    const cliente = clienteFalso({
      itens_materiais: [{ data: { id: 'gerado', tipo: 'ARQUIVO', nome: 'a.pdf', dono_id: 'u1', tipo_mime: 'application/pdf', tamanho_bytes: 3, caminho_arquivo: 'u1/gerado' }, error: null }],
    });
    const arquivo = await new SupabaseRepositorioMateriais(cliente).salvarArquivo({
      donoId: 'u1', nome: 'a.pdf', tipoMime: 'application/pdf', tamanhoBytes: 3, conteudo: Buffer.from('abc'),
    });
    assert.ok(arquivo instanceof Arquivo);
    const [operacao, bucket, caminho, opcoes] = cliente.armazenamento[0];
    assert.equal(operacao, 'upload');
    assert.equal(bucket, 'materiais');
    assert.match(caminho, /^u1\/[0-9a-f-]{36}$/);
    assert.equal(opcoes.contentType, 'application/pdf');
  });

  test('CT-31: se gravar o registro falhar, o arquivo enviado é removido do Storage', async () => {
    const cliente = clienteFalso({ itens_materiais: [{ data: null, error: { message: 'violates check constraint' } }] });
    await assert.rejects(() => new SupabaseRepositorioMateriais(cliente).salvarArquivo({
      donoId: 'u1', nome: 'a.pdf', tipoMime: 'application/pdf', tamanhoBytes: 3, conteudo: Buffer.from('abc'),
    }));
    assert.deepEqual(cliente.armazenamento.map(([op]) => op), ['upload', 'remove']);
  });
});

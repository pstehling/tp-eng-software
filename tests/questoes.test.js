// Testes do banco de questões e da tela inicial — RF-04, RF-06, RF-07, RF-08, RF-09, RN-02.
// Casos CT-20 a CT-25 de docs/testes/plano-de-testes.md.
// As rotas rodam com repositórios em memória (src/servicos/repositorios-memoria.js).

const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, criarRepositorios, ANA, BRUNO, ADMIN } = require('./apoio/aplicacao');

describe('Matérias e banco de questões', () => {
  let ctx;
  before(() => { ctx = iniciar(); });
  after(() => ctx.fechar());
  beforeEach(() => { ctx.app.locals.repositorios = criarRepositorios(); });

  const get = (rota, token = ANA.token) => ctx.requisitar('GET', rota, { token });

  test('CT-20: matérias trazem tópicos e quantidade de questões (RF-06)', async () => {
    const { status, dados } = await get('/api/materias');
    assert.equal(status, 200);
    const aed = dados.materias.find((m) => m.id === 'aed');
    assert.equal(aed.totalQuestoes, 2);
    assert.deepEqual(aed.topicos.map((t) => t.id), ['aed-ordenacao', 'aed-grafos']);
  });

  test('CT-21: filtros combinados devolvem só as questões que atendem a todos (US-06, critério 1)', async () => {
    const porMateria = await get('/api/questoes?materia=aed');
    assert.deepEqual(porMateria.dados.questoes.map((q) => q.id), ['q1', 'q2']);

    const combinados = await get('/api/questoes?materia=aed&dificuldade=DIFICIL');
    assert.deepEqual(combinados.dados.questoes.map((q) => q.id), ['q2']);

    const palavraChave = await get('/api/questoes?q=join');
    assert.deepEqual(palavraChave.dados.questoes.map((q) => q.id), ['q3']);
  });

  test('CT-21: busca sem resultado sugere mudar os filtros (US-06, critério 2)', async () => {
    const { status, dados } = await get('/api/questoes?materia=bd&dificuldade=FACIL');
    assert.equal(status, 200);
    assert.equal(dados.total, 0);
    assert.match(dados.mensagem, /Nenhuma questão encontrada/);
  });

  test('CT-21: dificuldade fora do domínio é recusada com 400', async () => {
    assert.equal((await get('/api/questoes?dificuldade=FACILIMA')).status, 400);
  });

  test('CT-22: a questão vai para o estudante sem o gabarito nem a explicação', async () => {
    const { status, dados } = await get('/api/questoes/q1');
    assert.equal(status, 200);
    assert.equal(dados.questao.alternativas.length, 3);
    assert.equal(dados.questao.alternativaCorretaId, undefined);
    assert.equal(dados.questao.explicacao, undefined);
    assert.equal((await get('/api/questoes/nao-existe')).status, 404);
  });

  test('CT-22: responder corrige na hora, mostra gabarito e explicação e grava no histórico (US-08)', async () => {
    const errada = await ctx.requisitar('POST', '/api/questoes/q1/respostas', { token: ANA.token, corpo: { alternativa_id: 'a' } });
    assert.equal(errada.status, 201);
    assert.equal(errada.dados.correta, false);
    assert.equal(errada.dados.alternativaCorretaId, 'b');
    assert.match(errada.dados.explicacao, /merge sort/);

    const certa = await ctx.requisitar('POST', '/api/questoes/q1/respostas', { token: ANA.token, corpo: { alternativa_id: 'b' } });
    assert.equal(certa.dados.correta, true);

    const historico = await ctx.app.locals.repositorios.questoes.listarRespostas(ANA.id);
    assert.equal(historico.length, 2);
  });

  test('CT-22: alternativa que não pertence à questão é recusada com 400', async () => {
    const { status } = await ctx.requisitar('POST', '/api/questoes/q1/respostas', { token: ANA.token, corpo: { alternativa_id: 'z' } });
    assert.equal(status, 400);
  });

  test('CT-23: tela inicial mostra nome, progresso geral e por matéria (RF-04, US-03)', async () => {
    const primeira = await get('/api/inicio');
    assert.equal(primeira.status, 200);
    assert.equal(primeira.dados.primeiroAcesso, true); // US-03, critério 2

    for (const [questao, alternativa] of [['q1', 'b'], ['q2', 'a'], ['q3', 'a']]) {
      await ctx.requisitar('POST', `/api/questoes/${questao}/respostas`, { token: ANA.token, corpo: { alternativa_id: alternativa } });
    }
    const { dados } = await get('/api/inicio');
    assert.equal(dados.nome, ANA.nome);
    assert.deepEqual(dados.progresso, { total: 3, acertos: 2, percentualAcerto: 67 });
    assert.deepEqual(dados.porMateria.find((m) => m.id === 'aed'), {
      id: 'aed', nome: 'Algoritmos e Estruturas de Dados', total: 2, acertos: 1, percentualAcerto: 50,
    });
    assert.equal(dados.primeiroAcesso, false);
  });

  test('CT-23: o progresso de um estudante não aparece para outro', async () => {
    await ctx.requisitar('POST', '/api/questoes/q1/respostas', { token: ANA.token, corpo: { alternativa_id: 'b' } });
    const { dados } = await get('/api/inicio', BRUNO.token);
    assert.equal(dados.progresso.total, 0);
  });
});

describe('Povoamento do banco de questões (RF-08 / RN-02 / US-07)', () => {
  let ctx;
  before(() => { ctx = iniciar(); });
  after(() => ctx.fechar());
  beforeEach(() => { ctx.app.locals.repositorios = criarRepositorios(); });

  const novaQuestao = {
    enunciado: 'Qual estrutura segue a política FIFO?',
    alternativas: [{ id: 'a', texto: 'Pilha' }, { id: 'b', texto: 'Fila' }],
    alternativaCorretaId: 'b',
    explicacao: 'Fila: o primeiro a entrar é o primeiro a sair.',
    dificuldade: 'FACIL',
    materiaId: 'aed',
    topicoId: 'aed-ordenacao',
  };

  test('CT-24: estudante comum não pode importar questões (403)', async () => {
    const { status } = await ctx.requisitar('POST', '/api/admin/questoes', { token: ANA.token, corpo: [novaQuestao] });
    assert.equal(status, 403);
  });

  test('CT-25: administrador importa em lote e recebe relatório; questões inválidas são rejeitadas', async () => {
    const invalida = { ...novaQuestao, alternativaCorretaId: 'z' };
    const materiaInexistente = { ...novaQuestao, materiaId: 'quimica', topicoId: undefined };
    const { status, dados } = await ctx.requisitar('POST', '/api/admin/questoes', {
      token: ADMIN.token, corpo: { questoes: [novaQuestao, invalida, materiaInexistente] },
    });
    assert.equal(status, 201);
    assert.equal(dados.relatorio.recebidas, 3);
    assert.equal(dados.relatorio.incluidas, 1);
    assert.deepEqual(dados.relatorio.rejeitadas.map((r) => r.indice), [1, 2]);

    const busca = await ctx.requisitar('GET', '/api/questoes?q=FIFO', { token: ANA.token });
    assert.equal(busca.dados.total, 1);
  });

  test('CT-25: lote sem nenhuma questão válida responde 400', async () => {
    const { status, dados } = await ctx.requisitar('POST', '/api/admin/questoes', {
      token: ADMIN.token, corpo: [{ enunciado: '' }],
    });
    assert.equal(status, 400);
    assert.equal(dados.relatorio.incluidas, 0);
  });
});

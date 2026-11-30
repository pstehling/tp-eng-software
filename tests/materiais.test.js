// Testes do repositório pessoal de materiais — RF-11, RNF-04, RN-04 (US-10).
// Casos CT-28 a CT-30 de docs/testes/plano-de-testes.md.

const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { iniciar, criarRepositorios, ANA, BRUNO } = require('./apoio/aplicacao');

describe('Materiais próprios (RF-11)', () => {
  let ctx;
  before(() => { ctx = iniciar(); });
  after(() => ctx.fechar());
  beforeEach(() => { ctx.app.locals.repositorios = criarRepositorios(); });

  const post = (rota, corpo, token = ANA.token) => ctx.requisitar('POST', rota, { token, corpo });

  function enviarArquivo(conteudo, { nome = 'resumo.pdf', tipo = 'application/pdf', pasta, token = ANA.token } = {}) {
    return ctx.requisitar('POST', `/api/materiais/arquivos${pasta ? `?pasta=${pasta}` : ''}`, {
      token,
      corpo: conteudo,
      cabecalhos: { 'Content-Type': tipo, 'X-Nome-Arquivo': encodeURIComponent(nome) },
    });
  }

  test('CT-28: cria pasta, anotação dentro dela e lista o conteúdo', async () => {
    const pasta = await post('/api/materiais/pastas', { nome: 'Cálculo I' });
    assert.equal(pasta.status, 201);
    assert.equal(pasta.dados.item.tipo, 'PASTA');

    const anotacao = await post('/api/materiais/anotacoes', {
      nome: 'Limites', conteudo: 'lim x→0 sen(x)/x = 1', pasta_id: pasta.dados.item.id,
    });
    assert.equal(anotacao.status, 201);

    const raiz = await ctx.requisitar('GET', '/api/materiais', { token: ANA.token });
    assert.deepEqual(raiz.dados.itens.map((i) => i.nome), ['Cálculo I']);

    const dentro = await ctx.requisitar('GET', `/api/materiais?pasta=${pasta.dados.item.id}`, { token: ANA.token });
    assert.equal(dentro.dados.pasta.nome, 'Cálculo I');
    assert.deepEqual(dentro.dados.itens.map((i) => i.tipo), ['ANOTACAO']);
  });

  test('CT-28: anotação pode ser lida e editada; nome vazio é recusado', async () => {
    const criada = await post('/api/materiais/anotacoes', { nome: 'Grafos', conteudo: 'BFS usa fila.' });
    const id = criada.dados.item.id;
    const lida = await ctx.requisitar('GET', `/api/materiais/anotacoes/${id}`, { token: ANA.token });
    assert.equal(lida.dados.conteudo, 'BFS usa fila.');

    const editada = await ctx.requisitar('PUT', `/api/materiais/anotacoes/${id}`, {
      token: ANA.token, corpo: { nome: 'Grafos', conteudo: 'BFS usa fila; DFS usa pilha.' },
    });
    assert.equal(editada.status, 200);
    assert.equal((await post('/api/materiais/pastas', { nome: '   ' })).status, 400);
  });

  test('CT-29: upload de PDF fica acessível no diretório pessoal e pode ser baixado (US-10, critério 1)', async () => {
    const conteudo = Buffer.from('%PDF-1.4 conteúdo de teste');
    const enviado = await enviarArquivo(conteudo, { nome: 'Lista 1.pdf' });
    assert.equal(enviado.status, 201);
    assert.equal(enviado.dados.item.tamanhoBytes, conteudo.length);

    const baixado = await ctx.requisitar('GET', `/api/materiais/arquivos/${enviado.dados.item.id}`, { token: ANA.token });
    assert.equal(baixado.status, 200);
    assert.equal(baixado.headers.get('content-type'), 'application/pdf');
    assert.deepEqual(baixado.dados, conteudo);

    const inicio = await ctx.requisitar('GET', '/api/inicio', { token: ANA.token });
    assert.deepEqual(inicio.dados.materiaisRecentes.map((m) => m.nome), ['Lista 1.pdf']); // RF-04
  });

  test('CT-29: formato fora da lista é recusado com 415 (RNF-04)', async () => {
    const { status, dados } = await enviarArquivo(Buffer.from('MZ'), { nome: 'virus.exe', tipo: 'application/x-msdownload' });
    assert.equal(status, 415);
    assert.match(dados.erro, /PDF, PNG, JPG ou TXT/);
  });

  test('CT-29: arquivo acima de 50 MB é recusado com 413 antes de ser transferido (US-10, critério 2)', async () => {
    // Declara 50 MB + 1 byte e não envia o corpo: o servidor precisa responder só pelo cabeçalho
    const status = await new Promise((resolve, reject) => {
      const req = http.request(`${ctx.base}/api/materiais/arquivos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ANA.token}`,
          'Content-Type': 'application/pdf',
          'Content-Length': 50 * 1024 * 1024 + 1,
          'X-Nome-Arquivo': 'grande.pdf',
        },
      }, (resp) => { resolve(resp.statusCode); req.destroy(); });
      req.on('error', (erro) => (erro.code === 'ECONNRESET' ? null : reject(erro)));
      req.flushHeaders();
    });
    assert.equal(status, 413);
  });

  test('CT-30: um estudante não vê nem apaga os materiais de outro (RN-04)', async () => {
    const pasta = await post('/api/materiais/pastas', { nome: 'Particular' });
    const id = pasta.dados.item.id;
    const arquivo = await enviarArquivo(Buffer.from('texto'), { nome: 'notas.txt', tipo: 'text/plain' });

    const listaBruno = await ctx.requisitar('GET', '/api/materiais', { token: BRUNO.token });
    assert.deepEqual(listaBruno.dados.itens, []);
    assert.equal((await ctx.requisitar('GET', `/api/materiais?pasta=${id}`, { token: BRUNO.token })).status, 404);
    assert.equal((await ctx.requisitar('GET', `/api/materiais/arquivos/${arquivo.dados.item.id}`, { token: BRUNO.token })).status, 404);
    assert.equal((await post('/api/materiais/pastas', { nome: 'Intrusa', pasta_id: id }, BRUNO.token)).status, 404);
    assert.equal((await ctx.requisitar('DELETE', `/api/materiais/${id}`, { token: BRUNO.token })).status, 404);

    assert.equal((await ctx.requisitar('DELETE', `/api/materiais/${id}`, { token: ANA.token })).status, 200);
  });

  test('CT-30: id que não é UUID e nome de arquivo malformado não viram erro 500', async () => {
    assert.equal((await ctx.requisitar('GET', '/api/materiais?pasta=abc', { token: ANA.token })).status, 404);
    assert.equal((await ctx.requisitar('DELETE', '/api/materiais/abc', { token: ANA.token })).status, 404);
    assert.equal((await ctx.requisitar('GET', '/api/materiais/arquivos/abc', { token: ANA.token })).status, 404);
    const malformado = await ctx.requisitar('POST', '/api/materiais/arquivos', {
      token: ANA.token, corpo: Buffer.from('x'), cabecalhos: { 'Content-Type': 'text/plain', 'X-Nome-Arquivo': '%E0%A4%A' },
    });
    assert.equal(malformado.status, 400);
  });

  test('CT-30: apagar uma pasta apaga o que está dentro', async () => {
    const pasta = await post('/api/materiais/pastas', { nome: 'Antiga' });
    const id = pasta.dados.item.id;
    await post('/api/materiais/anotacoes', { nome: 'Dentro', conteudo: '', pasta_id: id });
    await ctx.requisitar('DELETE', `/api/materiais/${id}`, { token: ANA.token });
    assert.equal(ctx.app.locals.repositorios.materiais.itens.length, 0);
  });
});

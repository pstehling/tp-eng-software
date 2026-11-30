// Testes do perfil do usuário — RF-05, US-04, RN-02. Casos CT-26 e CT-27 de
// docs/testes/plano-de-testes.md.

const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, criarRepositorios, ANA, ADMIN } = require('./apoio/aplicacao');

describe('Perfil do usuário (RF-05)', () => {
  let ctx;
  before(() => { ctx = iniciar(); });
  after(() => ctx.fechar());
  beforeEach(() => { ctx.app.locals.repositorios = criarRepositorios(); });

  test('CT-26: o perfil é criado no primeiro acesso com o nome do cadastro e papel ESTUDANTE', async () => {
    const { status, dados } = await ctx.requisitar('GET', '/api/perfil', { token: ANA.token });
    assert.equal(status, 200);
    assert.equal(dados.perfil.nome, ANA.nome);
    assert.equal(dados.perfil.email, ANA.email);
    assert.equal(dados.perfil.papel, 'ESTUDANTE');
  });

  test('CT-26: editar nome, curso e avatar reflete na tela inicial (US-04, critério 1)', async () => {
    const { status } = await ctx.requisitar('PUT', '/api/perfil', {
      token: ANA.token,
      corpo: { nome: 'Ana S.', curso: 'Ciência da Computação', avatar_url: 'https://exemplo.com/ana.png' },
    });
    assert.equal(status, 200);
    const inicio = await ctx.requisitar('GET', '/api/inicio', { token: ANA.token });
    assert.equal(inicio.dados.nome, 'Ana S.');
  });

  test('CT-26: dados inválidos são recusados e o papel não muda pelo perfil (RN-02)', async () => {
    const invalido = await ctx.requisitar('PUT', '/api/perfil', {
      token: ANA.token, corpo: { nome: 'A', avatar_url: 'javascript:alert(1)' },
    });
    assert.equal(invalido.status, 400);
    assert.equal(invalido.dados.erros.length, 2);

    await ctx.requisitar('PUT', '/api/perfil', { token: ANA.token, corpo: { nome: 'Ana Souza', papel: 'ADMIN' } });
    const { dados } = await ctx.requisitar('GET', '/api/perfil', { token: ANA.token });
    assert.equal(dados.perfil.papel, 'ESTUDANTE');

    const admin = await ctx.requisitar('GET', '/api/perfil', { token: ADMIN.token });
    assert.equal(admin.dados.perfil.papel, 'ADMIN');
  });

  test('CT-27: trocar a senha exige a senha atual correta (US-04, critério 2)', async () => {
    const errada = await ctx.requisitar('POST', '/api/perfil/senha', {
      token: ANA.token, corpo: { senha_atual: 'naoEhEssa1', nova_senha: 'novaSenha9' },
    });
    assert.equal(errada.status, 400);
    assert.match(errada.dados.erro, /Senha atual incorreta/);

    const fraca = await ctx.requisitar('POST', '/api/perfil/senha', {
      token: ANA.token, corpo: { senha_atual: ANA.senha, nova_senha: 'curta' },
    });
    assert.equal(fraca.status, 400);

    const ok = await ctx.requisitar('POST', '/api/perfil/senha', {
      token: ANA.token, corpo: { senha_atual: ANA.senha, nova_senha: 'novaSenha9' },
    });
    assert.equal(ok.status, 200);
    const login = await ctx.requisitar('POST', '/api/login', { corpo: { email: ANA.email, senha: 'novaSenha9' } });
    assert.equal(login.status, 200);
  });
});

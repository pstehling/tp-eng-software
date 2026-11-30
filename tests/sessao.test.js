// Testes da sessão e da proteção das rotas privadas por JWT — T-08 (Issue #24), RNF-02, RF-02.
// Casos CT-16 a CT-19 de docs/testes/plano-de-testes.md.
// Parte 1: rotas HTTP com um serviço de autenticação falso.
// Parte 2: o adaptador traduz getUser/refreshSession/signOut do Supabase para a interface.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { iniciar, ANA } = require('./apoio/aplicacao');

const src = path.join(__dirname, '..', 'src');
const { AdaptadorSupabaseAuth } = require(path.join(src, 'servicos', 'adaptador-supabase-auth.js'));
const { MOTIVOS_FALHA_AUTENTICACAO: MOTIVOS } = require(path.join(src, 'servicos', 'servico-autenticacao.js'));

describe('Rotas privadas exigem JWT (T-08 / RNF-02)', () => {
  let ctx;
  before(() => { ctx = iniciar(); });
  after(() => ctx.fechar());

  test('CT-16: sem token, toda rota privada responde 401', async () => {
    for (const rota of ['/api/inicio', '/api/materias', '/api/questoes', '/api/perfil', '/api/materiais']) {
      const { status, dados } = await ctx.requisitar('GET', rota);
      assert.equal(status, 401, rota);
      assert.equal(dados.sucesso, false, rota);
    }
  });

  test('CT-16: token inválido ou cabeçalho sem "Bearer" responde 401', async () => {
    assert.equal((await ctx.requisitar('GET', '/api/materias', { token: 'adulterado' })).status, 401);
    const semBearer = await ctx.requisitar('GET', '/api/materias', { cabecalhos: { Authorization: ANA.token } });
    assert.equal(semBearer.status, 401);
  });

  test('CT-16: com token válido a rota responde normalmente', async () => {
    const { status, dados } = await ctx.requisitar('GET', '/api/materias', { token: ANA.token });
    assert.equal(status, 200);
    assert.equal(dados.sucesso, true);
  });

  test('CT-17: provedor fora do ar não vira "sessão expirada": responde 503 (lição do T-06)', async () => {
    ctx.servico.indisponivel = true;
    try {
      assert.equal((await ctx.requisitar('GET', '/api/materias', { token: ANA.token })).status, 503);
    } finally {
      ctx.servico.indisponivel = false;
    }
  });

  test('CT-18: o login devolve a sessão e leva para a tela inicial (US-01)', async () => {
    const { status, dados } = await ctx.requisitar('POST', '/api/login', { corpo: { email: ANA.email, senha: ANA.senha } });
    assert.equal(status, 200);
    assert.equal(dados.redirecionar, '/inicio.html');
    assert.equal(dados.sessao.tokenAcesso, ANA.token);
    assert.ok(dados.sessao.tokenRenovacao);
  });

  test('CT-18: a sessão é renovada com o token de renovação; token desconhecido recebe 401', async () => {
    const ok = await ctx.requisitar('POST', '/api/sessao/renovar', { corpo: { token_renovacao: `renovacao-${ANA.id}` } });
    assert.equal(ok.status, 200);
    assert.equal(ok.dados.sessao.tokenAcesso, ANA.token);
    const invalido = await ctx.requisitar('POST', '/api/sessao/renovar', { corpo: { token_renovacao: 'x' } });
    assert.equal(invalido.status, 401);
  });

  test('CT-19: logout encerra a sessão no provedor (RF-02)', async () => {
    const { status, dados } = await ctx.requisitar('POST', '/api/logout', {
      token: ANA.token, corpo: { token_renovacao: `renovacao-${ANA.id}` },
    });
    assert.equal(status, 200);
    assert.equal(dados.redirecionar, '/login/index.html');
    assert.ok(ctx.servico.chamadas.some(([metodo, token]) => metodo === 'sair' && token === ANA.token));
  });

  test('CT-19: logout sem sessão também responde 200 (o navegador apaga a sessão de qualquer jeito)', async () => {
    assert.equal((await ctx.requisitar('POST', '/api/logout')).status, 200);
  });
});

// Cliente falso: cada método devolve o que foi configurado e registra a chamada
function supabaseFalso(respostas = {}, chamadas = []) {
  const responder = (metodo) => async (...args) => {
    chamadas.push([metodo, ...args]);
    return respostas[metodo] || { data: {}, error: null };
  };
  return {
    auth: {
      getUser: responder('getUser'),
      refreshSession: responder('refreshSession'),
      setSession: responder('setSession'),
      signOut: responder('signOut'),
      signInWithPassword: responder('signInWithPassword'),
    },
  };
}

describe('AdaptadorSupabaseAuth — sessão e JWT', () => {
  test('entrar() devolve a sessão com os nomes do domínio', async () => {
    const servico = new AdaptadorSupabaseAuth(supabaseFalso({
      signInWithPassword: {
        data: {
          session: { access_token: 'jwt', refresh_token: 'rt', expires_at: 123 },
          user: { id: 'u1', email: 'a@ufla.br', user_metadata: { nome: 'Ana' } },
        },
        error: null,
      },
    }));
    const resultado = await servico.entrar({ email: 'a@ufla.br', senha: 'x' });
    assert.deepEqual(resultado.sessao, { tokenAcesso: 'jwt', tokenRenovacao: 'rt', expiraEm: 123 });
    assert.deepEqual(resultado.usuario, { id: 'u1', email: 'a@ufla.br', nome: 'Ana' });
  });

  test('obterUsuario() valida o token no provedor', async () => {
    const chamadas = [];
    const servico = new AdaptadorSupabaseAuth(supabaseFalso({
      getUser: { data: { user: { id: 'u1', email: 'a@ufla.br', user_metadata: {} } }, error: null },
    }, chamadas));
    const resultado = await servico.obterUsuario('jwt');
    assert.equal(resultado.usuario.id, 'u1');
    assert.deepEqual(chamadas[0], ['getUser', 'jwt']);
  });

  test('obterUsuario() distingue token rejeitado (4xx) de falha do provedor', async () => {
    const rejeitado = new AdaptadorSupabaseAuth(supabaseFalso({
      getUser: { data: { user: null }, error: { status: 403, message: 'invalid JWT' } },
    }));
    assert.equal((await rejeitado.obterUsuario('x')).motivo, MOTIVOS.TOKEN_INVALIDO);

    const foraDoAr = new AdaptadorSupabaseAuth(supabaseFalso({
      getUser: { data: { user: null }, error: { status: 0, message: 'Failed to fetch' } },
    }));
    assert.equal((await foraDoAr.obterUsuario('x')).motivo, MOTIVOS.ERRO_SERVICO);

    assert.equal((await rejeitado.obterUsuario('')).motivo, MOTIVOS.TOKEN_INVALIDO);
  });

  test('renovarSessao() e sair() usam um cliente isolado, sem tocar no compartilhado', async () => {
    const compartilhado = [];
    const isolado = [];
    const servico = new AdaptadorSupabaseAuth(supabaseFalso({}, compartilhado), {
      criarClienteIsolado: () => supabaseFalso({
        refreshSession: { data: { session: { access_token: 'novo', refresh_token: 'rt2', expires_at: 1 } }, error: null },
      }, isolado),
    });

    const renovada = await servico.renovarSessao('rt');
    assert.equal(renovada.sessao.tokenAcesso, 'novo');
    assert.deepEqual((await servico.sair({ tokenAcesso: 'jwt', tokenRenovacao: 'rt' })), { sucesso: true });

    assert.deepEqual(isolado.map(([m]) => m), ['refreshSession', 'setSession', 'signOut']);
    assert.deepEqual(compartilhado, []);
  });
});

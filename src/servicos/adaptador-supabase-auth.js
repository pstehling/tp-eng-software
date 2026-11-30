// Adapter do padrão Adapter — ver docs/padroes/padroes-de-projeto.md (PP-01).
// Adapta o cliente do Supabase Auth (Adaptee, @supabase/supabase-js) à interface
// ServicoAutenticacao (Target). É o único arquivo do backend que conhece os nomes dos
// métodos do Supabase, o formato dos seus parâmetros e os seus códigos de erro.

const {
  ServicoAutenticacao,
  MOTIVOS_FALHA_AUTENTICACAO: MOTIVOS,
  sucesso,
  falha,
} = require('./servico-autenticacao');

// Códigos estáveis do Supabase Auth (AuthApiError.code). A mensagem em texto só é usada
// como alternativa quando o erro não traz código.
const CODIGOS_EMAIL_JA_CADASTRADO = ['user_already_exists', 'email_exists'];
const CODIGO_EMAIL_NAO_CONFIRMADO = 'email_not_confirmed';
const CODIGOS_CREDENCIAIS_INVALIDAS = ['invalid_credentials', 'invalid_grant'];

function emailJaCadastrado(erro) {
  return CODIGOS_EMAIL_JA_CADASTRADO.includes(erro.code) || /already registered/i.test(erro.message);
}

// Com "Confirm email" ativo, o Supabase não devolve erro para e-mail já confirmado:
// devolve um usuário fictício sem identidades (documentação de signUp em
// @supabase/auth-js, GoTrueClient.d.ts). O erro "User already registered" só ocorre
// com a confirmação desativada, e é tratado em emailJaCadastrado().
function usuarioFicticio(dados) {
  return Array.isArray(dados?.user?.identities) && dados.user.identities.length === 0;
}

function emailNaoConfirmado(erro) {
  return erro.code === CODIGO_EMAIL_NAO_CONFIRMADO || erro.message === 'Email not confirmed';
}

function credenciaisInvalidas(erro) {
  return CODIGOS_CREDENCIAIS_INVALIDAS.includes(erro?.code) || /invalid.*credentials/i.test(erro?.message);
}

// Token rejeitado pelo provedor (expirado, adulterado) é 4xx; falha de rede ou do
// próprio provedor não tem status ou é 5xx, e não pode virar "token inválido" (mesma
// lição do T-06 no login).
function tokenRejeitado(erro) {
  return typeof erro?.status === 'number' && erro.status >= 400 && erro.status < 500;
}

// Converte a sessão do Supabase para o formato da interface (nomes do nosso domínio).
function sessaoDoDominio(sessao) {
  if (!sessao) return null;
  return {
    tokenAcesso: sessao.access_token,
    tokenRenovacao: sessao.refresh_token,
    expiraEm: sessao.expires_at,
  };
}

function usuarioDoDominio(usuario) {
  if (!usuario) return null;
  const metadados = usuario.user_metadata || {};
  return { id: usuario.id, email: usuario.email, nome: metadados.nome || metadados.display_name || '' };
}

class AdaptadorSupabaseAuth extends ServicoAutenticacao {
  // criarClienteIsolado: fábrica de clientes novos, usada nas operações que precisam
  // "assumir" a sessão de um usuário (setSession). Assim a sessão de uma requisição não
  // fica guardada no cliente compartilhado por todas as outras.
  constructor(clienteSupabase, { criarClienteIsolado = () => clienteSupabase } = {}) {
    super();
    this.auth = clienteSupabase.auth;
    this.criarClienteIsolado = criarClienteIsolado;
  }

  async cadastrar({ nome, email, senha, urlConfirmacao }) {
    // O Supabase gera o hash da senha (RNF-02), cria a conta pendente de verificação
    // e envia o link de confirmação por e-mail (RF-03).
    const { data, error } = await this.auth.signUp({
      email,
      password: senha,
      options: {
        data: { display_name: nome, nome },
        emailRedirectTo: urlConfirmacao,
      },
    });
    if (!error) return usuarioFicticio(data) ? falha(MOTIVOS.EMAIL_JA_CADASTRADO) : sucesso();
    if (emailJaCadastrado(error)) return falha(MOTIVOS.EMAIL_JA_CADASTRADO);
    return falha(MOTIVOS.ERRO_SERVICO, error.message);
  }

  async entrar({ email, senha }) {
    const { data, error } = await this.auth.signInWithPassword({ email, password: senha });
    if (!error) {
      // T-08: a sessão (JWT) passa a ser devolvida para o frontend enviá-la nas rotas privadas
      return sucesso({ sessao: sessaoDoDominio(data?.session), usuario: usuarioDoDominio(data?.user) });
    }
    if (emailNaoConfirmado(error)) return falha(MOTIVOS.EMAIL_NAO_CONFIRMADO);
    if (credenciaisInvalidas(error)) return falha(MOTIVOS.CREDENCIAIS_INVALIDAS, error.message);
    return falha(MOTIVOS.ERRO_SERVICO, error.message);
  }

  async obterUsuario(tokenAcesso) {
    if (!tokenAcesso) return falha(MOTIVOS.TOKEN_INVALIDO);
    // getUser(jwt) confere a assinatura e a validade do token no próprio Supabase Auth
    const { data, error } = await this.auth.getUser(tokenAcesso);
    if (!error && data?.user) return sucesso({ usuario: usuarioDoDominio(data.user) });
    if (!error || tokenRejeitado(error)) return falha(MOTIVOS.TOKEN_INVALIDO, error?.message);
    return falha(MOTIVOS.ERRO_SERVICO, error.message);
  }

  async renovarSessao(tokenRenovacao) {
    if (!tokenRenovacao) return falha(MOTIVOS.TOKEN_INVALIDO);
    const { data, error } = await this.criarClienteIsolado().auth.refreshSession({ refresh_token: tokenRenovacao });
    if (!error && data?.session) return sucesso({ sessao: sessaoDoDominio(data.session) });
    if (!error || tokenRejeitado(error)) return falha(MOTIVOS.TOKEN_INVALIDO, error?.message);
    return falha(MOTIVOS.ERRO_SERVICO, error.message);
  }

  async sair({ tokenAcesso, tokenRenovacao }) {
    const cliente = this.criarClienteIsolado();
    const { error: erroSessao } = await cliente.auth.setSession({
      access_token: tokenAcesso,
      refresh_token: tokenRenovacao || tokenAcesso,
    });
    // Sessão já inválida: para o usuário, o resultado do logout é o mesmo
    if (erroSessao) return sucesso();
    const { error } = await cliente.auth.signOut();
    if (error) return falha(MOTIVOS.ERRO_SERVICO, error.message);
    return sucesso();
  }

  async solicitarRecuperacaoSenha({ email, urlRedefinicao }) {
    const { error } = await this.auth.resetPasswordForEmail(email, { redirectTo: urlRedefinicao });
    if (!error) return sucesso();
    return falha(MOTIVOS.ERRO_SERVICO, error.message);
  }

  async redefinirSenha({ tokenAcesso, tokenRenovacao, novaSenha }) {
    // 1. Assume temporariamente a sessão do usuário usando o token do link
    //    (também usado pela troca de senha no perfil, RF-05)
    const cliente = this.criarClienteIsolado();
    const { error: erroSessao } = await cliente.auth.setSession({
      access_token: tokenAcesso,
      refresh_token: tokenRenovacao || tokenAcesso,
    });
    if (erroSessao) return falha(MOTIVOS.TOKEN_INVALIDO, erroSessao.message);

    // 2. Atualiza a senha do usuário autenticado
    const { error: erroAtualizacao } = await cliente.auth.updateUser({ password: novaSenha });
    if (erroAtualizacao) return falha(MOTIVOS.ERRO_SERVICO, erroAtualizacao.message);
    return sucesso();
  }
}

module.exports = { AdaptadorSupabaseAuth };

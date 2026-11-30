// Camada de apresentação (API HTTP) — proteção das rotas privadas por JWT (T-08, RNF-02).
// Lê o cabeçalho "Authorization: Bearer <token>", pede à interface ServicoAutenticacao
// que valide o token e, se ele for válido, guarda o usuário em req.usuario.
// Sem token ou com token inválido, a requisição para aqui com 401.
const { MOTIVOS_FALHA_AUTENTICACAO } = require('../servicos/servico-autenticacao');

// Express 4 não repassa erros de funções async ao tratador de erros (DA-05).
const assincrona = (rota) => (req, res, next) => Promise.resolve(rota(req, res, next)).catch(next);

function tokenDoCabecalho(req) {
  const [tipo, token] = (req.get('authorization') || '').split(' ');
  return tipo === 'Bearer' && token ? token : null;
}

function criarMiddlewareAutenticacao({ obterServicoAutenticacao }) {
  return assincrona(async (req, res, next) => {
    const tokenAcesso = tokenDoCabecalho(req);
    if (!tokenAcesso) {
      return res.status(401).json({ sucesso: false, erro: 'Faça login para continuar.' });
    }

    const servicoAuth = obterServicoAutenticacao();
    if (!servicoAuth) {
      return res.status(503).json({ sucesso: false, erro: 'Serviço de autenticação não configurado.' });
    }

    const resultado = await servicoAuth.obterUsuario(tokenAcesso);
    if (!resultado.sucesso) {
      if (resultado.motivo === MOTIVOS_FALHA_AUTENTICACAO.ERRO_SERVICO) {
        return res.status(503).json({
          sucesso: false,
          erro: 'Serviço de autenticação temporariamente indisponível. Tente novamente mais tarde.',
        });
      }
      return res.status(401).json({ sucesso: false, erro: 'Sessão expirada. Faça login novamente.' });
    }

    req.usuario = { ...resultado.usuario, tokenAcesso };
    next();
  });
}

module.exports = { criarMiddlewareAutenticacao, assincrona };

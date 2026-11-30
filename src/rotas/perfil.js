// Camada de apresentação (API HTTP) — perfil do usuário (US-04).
// Requisitos: RF-05 | RNF-02 | Regra: RN-02 (o papel não é editável pelo próprio usuário).
const express = require('express');
const { Usuario, validarSenha } = require('../models');
const { MOTIVOS_FALHA_AUTENTICACAO } = require('../servicos/servico-autenticacao');
const { assincrona } = require('./autenticar');

function perfilParaResposta(perfil, email) {
  return {
    id: perfil.id,
    nome: perfil.nome,
    email,
    curso: perfil.curso || '',
    avatarUrl: perfil.avatarUrl || '',
    papel: perfil.papel,
  };
}

function criarRotasPerfil({ autenticar, obterServicoAutenticacao, obterRepositorios }) {
  const rotas = express.Router();

  // O perfil é criado no primeiro acesso, com o nome informado no cadastro
  async function perfilDoUsuario(repositorios, usuario) {
    const existente = await repositorios.perfis.obterPerfil(usuario.id);
    if (existente) return existente;
    return repositorios.perfis.criarPerfil({ id: usuario.id, nome: usuario.nome || usuario.email, email: usuario.email });
  }

  rotas.get('/perfil', autenticar, assincrona(async (req, res) => {
    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return res.status(503).json({ sucesso: false, erro: 'Banco de dados não configurado.' });

    const perfil = await perfilDoUsuario(repositorios, req.usuario);
    res.json({ sucesso: true, perfil: perfilParaResposta(perfil, req.usuario.email) });
  }));

  // US-04, critério 1: editar nome, curso e avatar
  rotas.put('/perfil', autenticar, assincrona(async (req, res) => {
    const { nome, curso = '', avatar_url = '' } = req.body || {};
    const erros = Usuario.validarPerfil({ nome, curso, avatarUrl: avatar_url });
    if (erros.length) return res.status(400).json({ sucesso: false, erro: erros.join(' '), erros });

    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return res.status(503).json({ sucesso: false, erro: 'Banco de dados não configurado.' });

    await perfilDoUsuario(repositorios, req.usuario);
    const perfil = await repositorios.perfis.atualizarPerfil(req.usuario.id, {
      nome: nome.trim(),
      curso: curso.trim(),
      avatarUrl: avatar_url.trim(),
    });
    res.json({ sucesso: true, mensagem: 'Perfil atualizado.', perfil: perfilParaResposta(perfil, req.usuario.email) });
  }));

  // US-04, critério 2: trocar a senha informando a senha atual
  rotas.post('/perfil/senha', autenticar, assincrona(async (req, res) => {
    const { senha_atual, nova_senha } = req.body || {};
    const errosSenha = validarSenha(nova_senha);
    if (errosSenha.length) return res.status(400).json({ sucesso: false, erro: errosSenha.join(' '), erros: errosSenha });

    const servicoAuth = obterServicoAutenticacao();
    if (!servicoAuth) return res.status(503).json({ sucesso: false, erro: 'Serviço de autenticação não configurado.' });

    // Confirma a senha atual entrando de novo; a sessão obtida é usada para gravar a nova
    const login = await servicoAuth.entrar({ email: req.usuario.email, senha: senha_atual });
    if (!login.sucesso) {
      if (login.motivo === MOTIVOS_FALHA_AUTENTICACAO.ERRO_SERVICO) {
        return res.status(503).json({ sucesso: false, erro: 'Serviço de autenticação temporariamente indisponível.' });
      }
      return res.status(400).json({ sucesso: false, erro: 'Senha atual incorreta.' });
    }

    const resultado = await servicoAuth.redefinirSenha({
      tokenAcesso: login.sessao?.tokenAcesso || req.usuario.tokenAcesso,
      tokenRenovacao: login.sessao?.tokenRenovacao,
      novaSenha: nova_senha,
    });
    if (!resultado.sucesso) return res.status(400).json({ sucesso: false, erro: 'Não foi possível trocar a senha.' });

    res.json({ sucesso: true, mensagem: 'Senha alterada com sucesso.' });
  }));

  return rotas;
}

module.exports = { criarRotasPerfil };

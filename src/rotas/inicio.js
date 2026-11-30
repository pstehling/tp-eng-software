// Camada de apresentação (API HTTP) — dados da tela inicial do estudante (US-03).
// Requisitos: RF-04 (saudação, progresso, atalhos e materiais recentes) | RNF-02.
const express = require('express');
const { calcularProgresso } = require('../models');
const { assincrona } = require('./autenticar');

const LIMITE_RECENTES = 5;

function criarRotasInicio({ autenticar, obterRepositorios }) {
  const rotas = express.Router();

  rotas.get('/inicio', autenticar, assincrona(async (req, res) => {
    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) {
      return res.status(503).json({ sucesso: false, erro: 'Banco de dados não configurado.' });
    }

    const [perfil, respostas, materias, recentes] = await Promise.all([
      repositorios.perfis.obterPerfil(req.usuario.id),
      repositorios.questoes.listarRespostas(req.usuario.id),
      repositorios.questoes.listarMaterias(),
      repositorios.materiais.listarRecentes(req.usuario.id, LIMITE_RECENTES),
    ]);

    // Progresso por matéria: as respostas só guardam a questão, então a matéria vem dela
    const questoes = await repositorios.questoes.listarQuestoes({});
    const materiaDaQuestao = new Map(questoes.map((q) => [q.id, q.materiaId]));
    const porMateria = materias
      .map(({ materia }) => ({
        id: materia.id,
        nome: materia.nome,
        ...calcularProgresso(respostas.filter((r) => materiaDaQuestao.get(r.questaoId) === materia.id)),
      }))
      .filter((m) => m.total > 0);

    res.json({
      sucesso: true,
      nome: perfil?.nome || req.usuario.nome || req.usuario.email,
      progresso: calcularProgresso(respostas),
      porMateria,
      materiaisRecentes: recentes.map((item) => ({
        id: item.id,
        nome: item.nome,
        tipo: item.constructor.name.toUpperCase(),
        ultimoAcessoEm: item.ultimoAcessoEm,
      })),
      // US-03, critério 2: guia de primeiros passos para quem ainda não usou a plataforma
      primeiroAcesso: respostas.length === 0 && recentes.length === 0,
    });
  }));

  return rotas;
}

module.exports = { criarRotasInicio };

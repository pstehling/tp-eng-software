// Camada de apresentação (API HTTP) — matérias, banco de questões e resolução
// (docs/modelagem/modelagem.md, 4.2 "Resolver questão").
// Requisitos: RF-06, RF-07, RF-08, RF-09 | RNF-02, RNF-03 | Regra: RN-02.
// Todas as rotas são privadas (T-08): passam antes pelo middleware autenticar.
const express = require('express');
const { Questao, DIFICULDADES } = require('../models');
const { assincrona } = require('./autenticar');

function dadosIndisponiveis(res) {
  return res.status(503).json({
    sucesso: false,
    erro: 'Banco de dados não configurado. Verifique o arquivo .env (ver src/README.md).',
  });
}

// O gabarito e a explicação só são enviados depois que o estudante responde (RF-09).
function questaoParaEstudante(questao) {
  return {
    id: questao.id,
    enunciado: questao.enunciado,
    alternativas: questao.alternativas.map(({ id, texto }) => ({ id, texto })),
    dificuldade: questao.dificuldade,
    materiaId: questao.materiaId,
    topicoId: questao.topicoId,
  };
}

function criarRotasQuestoes({ autenticar, obterRepositorios }) {
  const rotas = express.Router();

  // RF-06 - Matérias com tópicos e quantidade de questões
  rotas.get('/materias', autenticar, assincrona(async (req, res) => {
    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return dadosIndisponiveis(res);

    const materias = await repositorios.questoes.listarMaterias();
    res.json({
      sucesso: true,
      materias: materias.map(({ materia, totalQuestoes }) => ({
        id: materia.id,
        nome: materia.nome,
        descricao: materia.descricao,
        topicos: materia.topicos.map(({ id, nome }) => ({ id, nome })),
        totalQuestoes,
      })),
    });
  }));

  // RF-07 - Banco de questões com filtros combináveis (US-06)
  rotas.get('/questoes', autenticar, assincrona(async (req, res) => {
    const { materia, topico, dificuldade, q } = req.query;
    if (dificuldade && !Object.values(DIFICULDADES).includes(dificuldade)) {
      return res.status(400).json({ sucesso: false, erro: 'Dificuldade inválida (use FACIL, MEDIA ou DIFICIL).' });
    }

    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return dadosIndisponiveis(res);

    const questoes = await repositorios.questoes.listarQuestoes({
      materiaId: materia || undefined,
      topicoId: topico || undefined,
      dificuldade: dificuldade || undefined,
      q: q || undefined,
    });
    res.json({
      sucesso: true,
      total: questoes.length,
      questoes: questoes.map(questaoParaEstudante),
      // US-06, critério 2: sem resultado, sugerir outra busca
      mensagem: questoes.length === 0
        ? 'Nenhuma questão encontrada com esses filtros. Tente remover algum filtro ou buscar outro termo.'
        : undefined,
    });
  }));

  // RF-09 - Uma questão para resolver (sem o gabarito)
  rotas.get('/questoes/:id', autenticar, assincrona(async (req, res) => {
    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return dadosIndisponiveis(res);

    const questao = await repositorios.questoes.obterQuestao(req.params.id);
    if (!questao) return res.status(404).json({ sucesso: false, erro: 'Questão não encontrada.' });
    res.json({ sucesso: true, questao: questaoParaEstudante(questao) });
  }));

  // RF-09 - Responder: a correção é feita pelo domínio (Questao.corrigir) e entra no histórico
  rotas.post('/questoes/:id/respostas', autenticar, assincrona(async (req, res) => {
    const { alternativa_id } = req.body || {};

    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return dadosIndisponiveis(res);

    const questao = await repositorios.questoes.obterQuestao(req.params.id);
    if (!questao) return res.status(404).json({ sucesso: false, erro: 'Questão não encontrada.' });
    if (!questao.alternativas.some((a) => a.id === alternativa_id)) {
      return res.status(400).json({ sucesso: false, erro: 'Escolha uma das alternativas da questão.' });
    }

    const resposta = questao.corrigir(req.usuario.id, alternativa_id);
    await repositorios.questoes.registrarResposta(resposta);

    res.status(201).json({
      sucesso: true,
      correta: resposta.correta,
      alternativaCorretaId: questao.alternativaCorretaId,
      explicacao: questao.explicacao,
    });
  }));

  // RF-08 / RN-02 / US-07 - Importação em lote (JSON) pelo administrador, com relatório
  rotas.post('/admin/questoes', autenticar, assincrona(async (req, res) => {
    const repositorios = obterRepositorios(req.usuario);
    if (!repositorios) return dadosIndisponiveis(res);

    const perfil = await repositorios.perfis.obterPerfil(req.usuario.id);
    if (!perfil || !perfil.podeEditarBancoDeQuestoes()) {
      return res.status(403).json({ sucesso: false, erro: 'Apenas administradores podem cadastrar questões.' });
    }

    const lista = Array.isArray(req.body) ? req.body : req.body?.questoes;
    if (!Array.isArray(lista) || lista.length === 0) {
      return res.status(400).json({ sucesso: false, erro: 'Envie uma lista de questões em JSON (ver src/banco/exemplo-importacao.json).' });
    }

    const materias = new Map(
      (await repositorios.questoes.listarMaterias()).map(({ materia }) => [materia.id, materia])
    );
    const validas = [];
    const rejeitadas = [];
    lista.forEach((dados, indice) => {
      const questao = new Questao({ ...dados, alternativas: dados?.alternativas || [] });
      const erros = questao.validar();
      const materia = materias.get(questao.materiaId);
      if (questao.materiaId && !materia) erros.push(`Matéria inexistente: ${questao.materiaId}.`);
      if (materia && questao.topicoId && !materia.topicos.some((t) => t.id === questao.topicoId)) {
        erros.push(`Tópico ${questao.topicoId} não pertence à matéria ${questao.materiaId}.`);
      }
      if (erros.length) rejeitadas.push({ indice, erros });
      else validas.push(questao);
    });

    const incluidas = validas.length ? await repositorios.questoes.incluirQuestoes(validas) : 0;
    res.status(incluidas > 0 ? 201 : 400).json({
      sucesso: incluidas > 0,
      relatorio: { recebidas: lista.length, incluidas, rejeitadas },
      erro: incluidas > 0 ? undefined : 'Nenhuma questão válida para incluir.',
    });
  }));

  return rotas;
}

module.exports = { criarRotasQuestoes, questaoParaEstudante };

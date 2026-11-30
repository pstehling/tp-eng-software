// Camada de apresentação (API HTTP) — chat com IA contextualizado (RF-10, US-09).
// Diagrama de sequência "Dúvida com IA" (docs/modelagem/modelagem.md, 4.3) e DA-10.
// Regra RN-05: só o servidor fala com o provedor de IA; a rota conhece apenas a interface
// ServicoIA, e o adaptador (que guarda a chave) é escolhido em app.js.
//
// A conversa fica no navegador (DA-10): a cada pergunta, a página envia as mensagens
// anteriores, o domínio (ConversaIA) valida e corta o histórico, e a rota acrescenta o
// contexto da matéria ou da questão buscado no banco.
const express = require('express');
const { ConversaIA, AUTORES, instrucoesDoTutor } = require('../models');
const { MOTIVOS_FALHA_IA } = require('../servicos/servico-ia');
const { assincrona } = require('./autenticar');

// Mensagens antigas aceitas por envio (o domínio ainda corta para as últimas 10 enviadas à IA)
const MAXIMO_HISTORICO_RECEBIDO = 50;

const RESPOSTAS_DE_FALHA = {
  [MOTIVOS_FALHA_IA.INDISPONIVEL]: [503, 'O assistente de IA está indisponível no momento. Tente reenviar em alguns instantes.'],
  [MOTIVOS_FALHA_IA.LIMITE_EXCEDIDO]: [503, 'O assistente de IA atingiu o limite de uso. Tente reenviar em alguns minutos.'],
  [MOTIVOS_FALHA_IA.RESPOSTA_BLOQUEADA]: [422, 'O assistente não conseguiu responder a essa mensagem. Tente reformular a pergunta.'],
  [MOTIVOS_FALHA_IA.ERRO_CONFIGURACAO]: [503, 'O assistente de IA não está configurado corretamente. Avise a equipe.'],
};

// Limite simples por usuário, para que uma pessoa não esgote a cota do grupo (RNF-03)
function criarLimitador(limitePorMinuto, agora) {
  const envios = new Map();
  return (usuarioId) => {
    const instante = agora();
    const recentes = (envios.get(usuarioId) || []).filter((t) => instante - t < 60000);
    if (recentes.length >= limitePorMinuto) {
      envios.set(usuarioId, recentes);
      return false;
    }
    recentes.push(instante);
    envios.set(usuarioId, recentes);
    return true;
  };
}

function criarRotasChat({ autenticar, obterRepositorios, obterServicoIA, limitePorMinuto = 10, agora = Date.now }) {
  const rotas = express.Router();
  const dentroDoLimite = criarLimitador(limitePorMinuto, agora);

  rotas.post('/chat', autenticar, assincrona(async (req, res) => {
    const { mensagem, historico = [], questaoId, materiaId } = req.body || {};

    // 1. Monta a conversa no domínio: autor, texto vazio e tamanho são regras do ConversaIA
    if (!Array.isArray(historico) || historico.length > MAXIMO_HISTORICO_RECEBIDO) {
      return res.status(400).json({ sucesso: false, erro: 'Histórico da conversa inválido.' });
    }
    const conversa = new ConversaIA({ usuarioId: req.usuario.id, contexto: { questaoId, materiaId } });
    try {
      for (const anterior of historico) conversa.adicionar(anterior?.autor, anterior?.texto);
    } catch (erro) {
      return res.status(400).json({ sucesso: false, erro: 'Histórico da conversa inválido.' });
    }
    try {
      conversa.adicionar(AUTORES.USUARIO, mensagem);
    } catch (erro) {
      return res.status(400).json({ sucesso: false, erro: erro.message.replace('A mensagem', 'A pergunta') });
    }

    const servicoIA = obterServicoIA();
    if (!servicoIA) {
      return res.status(503).json({
        sucesso: false,
        erro: 'Chat com IA não configurado. Defina GEMINI_API_KEY no arquivo .env (ver src/README.md).',
      });
    }

    // 2. Contexto da matéria ou da questão (RF-10)
    const repositorios = obterRepositorios(req.usuario);
    if ((questaoId || materiaId) && !repositorios) {
      return res.status(503).json({ sucesso: false, erro: 'Banco de dados não configurado.' });
    }
    let questao = null;
    let materia = null;
    let topico = null;
    let gabaritoLiberado = false;
    let alternativaMarcada = null;
    if (questaoId) {
      questao = await repositorios.questoes.obterQuestao(String(questaoId));
      if (!questao) return res.status(404).json({ sucesso: false, erro: 'Questão não encontrada.' });
      // RF-09: o gabarito só entra na conversa se o estudante já respondeu a questão.
      // listarRespostas vem da mais recente para a mais antiga: a primeira é a última tentativa.
      const ultima = (await repositorios.questoes.listarRespostas(req.usuario.id))
        .find((r) => r.questaoId === questao.id);
      gabaritoLiberado = Boolean(ultima);
      alternativaMarcada = ultima ? ultima.alternativaId : null;
    }
    const idDaMateria = questao ? questao.materiaId : materiaId;
    if (idDaMateria) {
      const materias = await repositorios.questoes.listarMaterias();
      materia = materias.map((m) => m.materia).find((m) => m.id === String(idDaMateria)) || null;
      if (!materia && !questao) return res.status(404).json({ sucesso: false, erro: 'Matéria não encontrada.' });
      topico = questao && materia ? materia.topicos.find((t) => t.id === questao.topicoId) || null : null;
    }

    // 3. Limite por usuário e chamada ao provedor pela interface ServicoIA
    if (!dentroDoLimite(req.usuario.id)) {
      return res.status(429).json({
        sucesso: false,
        erro: `Você enviou muitas perguntas seguidas (limite de ${limitePorMinuto} por minuto). Aguarde um pouco.`,
      });
    }

    const resultado = await servicoIA.responder({
      instrucoes: instrucoesDoTutor({ materia, topico, questao, gabaritoLiberado, alternativaMarcada }),
      historico: conversa.historicoParaEnvio(),
    });

    if (!resultado.sucesso) {
      const [status, erro] = RESPOSTAS_DE_FALHA[resultado.motivo] || RESPOSTAS_DE_FALHA[MOTIVOS_FALHA_IA.INDISPONIVEL];
      // O detalhe técnico fica no log do servidor, não vai para o navegador (DA-05)
      console.error(`[chat] ${resultado.motivo}: ${resultado.detalhe}`);
      return res.status(status).json({ sucesso: false, erro, podeReenviar: status === 503 });
    }

    res.json({
      sucesso: true,
      resposta: resultado.texto,
      contexto: {
        materia: materia ? { id: materia.id, nome: materia.nome } : null,
        questaoId: questao ? questao.id : null,
        gabaritoLiberado,
      },
    });
  }));

  return rotas;
}

module.exports = { criarRotasChat };

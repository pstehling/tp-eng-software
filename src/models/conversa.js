// Modelo de domínio: ConversaIA e MensagemIA.
// Corresponde ao diagrama de classes e ao diagrama "Dúvida com IA"
// de docs/modelagem/modelagem.md.
// Requisitos: RF-10 | Regra: RN-05 (a chave da API fica no backend, fora do domínio).

const AUTORES = Object.freeze({
  USUARIO: 'USUARIO',
  IA: 'IA',
});

// Restrição da visão geral: limitar o contexto enviado à API de IA (cota limitada).
const LIMITE_HISTORICO_PADRAO = 10;

// Tamanho máximo de cada mensagem, para não estourar a cota do provedor com um único envio.
// As respostas da IA podem ser mais longas que as perguntas do estudante.
const LIMITE_CARACTERES = Object.freeze({
  [AUTORES.USUARIO]: 2000,
  [AUTORES.IA]: 10000,
});

class MensagemIA {
  constructor({ autor, texto, criadaEm = new Date() }) {
    this.autor = autor;
    this.texto = texto;
    this.criadaEm = criadaEm;
  }
}

class ConversaIA {
  // contexto opcional: { questaoId } e/ou { materiaId }
  constructor({ id, usuarioId, contexto = {}, mensagens = [] }) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.contexto = contexto;
    this.mensagens = mensagens;
  }

  adicionar(autor, texto, agora = new Date()) {
    if (!Object.values(AUTORES).includes(autor)) {
      throw new Error(`Autor inválido: ${autor}`);
    }
    if (typeof texto !== 'string' || !texto.trim()) {
      throw new Error('A mensagem não pode ser vazia.');
    }
    if (texto.trim().length > LIMITE_CARACTERES[autor]) {
      throw new Error(`A mensagem passa do limite de ${LIMITE_CARACTERES[autor]} caracteres.`);
    }
    const mensagem = new MensagemIA({ autor, texto: texto.trim(), criadaEm: agora });
    this.mensagens.push(mensagem);
    return mensagem;
  }

  // Monta apenas as últimas mensagens, no formato genérico de papéis usado por APIs de chat.
  // A conversa enviada sempre começa por uma mensagem do estudante: um corte que deixe
  // uma resposta da IA no início é descartado, porque as APIs de chat esperam essa ordem.
  historicoParaEnvio(limite = LIMITE_HISTORICO_PADRAO) {
    const ultimas = this.mensagens.slice(-limite);
    const inicio = ultimas.findIndex((m) => m.autor === AUTORES.USUARIO);
    return (inicio === -1 ? [] : ultimas.slice(inicio)).map((m) => ({
      papel: m.autor === AUTORES.USUARIO ? 'user' : 'assistant',
      conteudo: m.texto,
    }));
  }
}

// Instruções enviadas ao provedor junto com a conversa (RF-10: "mantendo o contexto da
// matéria/questão"). Recebe objetos do domínio já carregados pela rota:
// - materia/topico: { nome } (opcionais);
// - questao: Questao (opcional);
// - gabaritoLiberado: true só se o estudante já respondeu a questão. Antes disso o gabarito
//   não vai para a IA, pela mesma regra do RF-09: ele só é mostrado depois da resposta;
// - alternativaMarcada: id da alternativa da última tentativa do estudante (opcional).
function instrucoesDoTutor({
  materia = null, topico = null, questao = null, gabaritoLiberado = false, alternativaMarcada = null,
} = {}) {
  const linhas = [
    'Você é o tutor do While(estuda), uma plataforma de estudos para estudantes de computação da UFLA.',
    'Responda sempre em português do Brasil, de forma clara, didática e objetiva.',
    'Escreva em texto simples: sem tabelas, sem LaTeX e sem cifrões ($); escreva fórmulas como O(n log n).',
    'Use listas curtas com "- " quando ajudarem e destaque termos importantes com **negrito**, sem outros recursos de formatação.',
    'Se a pergunta não tiver relação com estudos de computação, diga educadamente que só pode ajudar com isso.',
    'Se não tiver certeza de algo, diga que não tem certeza em vez de inventar.',
  ];

  if (materia) linhas.push('', `Matéria em estudo: ${materia.nome}.`);
  if (topico) linhas.push(`Tópico: ${topico.nome}.`);

  if (questao) {
    linhas.push('', 'O estudante está trabalhando nesta questão:', questao.enunciado);
    for (const alternativa of questao.alternativas) {
      linhas.push(`${alternativa.id.toUpperCase()}) ${alternativa.texto}`);
    }
    if (gabaritoLiberado) {
      linhas.push(
        '',
        `O estudante já respondeu. Gabarito: alternativa ${questao.alternativaCorretaId.toUpperCase()}.`,
        alternativaMarcada
          ? `Na última tentativa, ele marcou a alternativa ${alternativaMarcada.toUpperCase()} (${
            alternativaMarcada === questao.alternativaCorretaId ? 'correta' : 'incorreta'}).`
          : '',
        questao.explicacao ? `Explicação cadastrada: ${questao.explicacao}` : '',
        'Ajude-o a entender por que essa é a resposta e por que as outras estão erradas.'
      );
    } else {
      linhas.push(
        '',
        'O estudante ainda não respondeu esta questão. Não diga qual é a alternativa correta,',
        'nem confirme ou descarte alternativas específicas: explique os conceitos e dê dicas',
        'para que ele chegue à resposta sozinho.'
      );
    }
  }

  return linhas.filter((linha, i, todas) => linha !== '' || todas[i - 1] !== '').join('\n').trim();
}

module.exports = {
  ConversaIA, MensagemIA, AUTORES, LIMITE_HISTORICO_PADRAO, LIMITE_CARACTERES, instrucoesDoTutor,
};

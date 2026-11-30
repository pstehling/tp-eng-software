// Interface-alvo (Target) do padrão Adapter para o serviço de IA — mesma ideia de
// ServicoAutenticacao (docs/padroes/padroes-de-projeto.md, PP-01, seção 9).
// A rota do chat (src/rotas/chat.js) conhece só este contrato; qual provedor responde
// (Gemini hoje, outro amanhã) fica escondido em um adaptador.
// Requisito: RF-10 | Regra: RN-05 (a chave do provedor fica no adaptador, no servidor).

// Motivos de falha que a rota sabe tratar. Cada adaptador traduz os erros do seu provedor.
const MOTIVOS_FALHA_IA = Object.freeze({
  // Provedor fora do ar, sobrecarregado, lento demais ou sem rede (US-09, critério 2)
  INDISPONIVEL: 'INDISPONIVEL',
  // Cota ou limite de requisições do provedor esgotado
  LIMITE_EXCEDIDO: 'LIMITE_EXCEDIDO',
  // O provedor se recusou a responder (filtro de segurança)
  RESPOSTA_BLOQUEADA: 'RESPOSTA_BLOQUEADA',
  // Chave inválida ou modelo inexistente: problema de configuração do servidor
  ERRO_CONFIGURACAO: 'ERRO_CONFIGURACAO',
});

class ServicoIA {
  constructor() {
    if (new.target === ServicoIA) {
      throw new TypeError('ServicoIA é abstrata; use um adaptador (ex.: AdaptadorGemini).');
    }
  }

  // instrucoes: texto de orientação do tutor (instrucoesDoTutor, src/models/conversa.js).
  // historico: [{ papel: 'user' | 'assistant', conteudo }], de ConversaIA.historicoParaEnvio().
  // Devolve { sucesso: true, texto } ou { sucesso: false, motivo, detalhe }.
  async responder({ instrucoes, historico }) {
    throw new Error('responder() não implementado.');
  }
}

module.exports = { ServicoIA, MOTIVOS_FALHA_IA };

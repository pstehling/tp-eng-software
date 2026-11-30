// Adaptador (Adapter) do padrão PP-01 para a API do Google Gemini — RF-10, RN-05.
// Traduz a interface ServicoIA para a API REST do Gemini (generateContent) e os erros dela
// para MOTIVOS_FALHA_IA. É o único arquivo que conhece o formato do Gemini.
// Usa o fetch nativo do Node (>= 18): nenhuma biblioteca extra.
//
// Tolerância a falha parcial (docs/arquitetura/arquitetura.md, seção 6 e DA-10): cada modelo
// tem tempo limite; se um modelo estiver sobrecarregado ou sem cota, tenta o próximo da lista.
// Se todos falharem, só o chat fica indisponível: o resto da aplicação não depende disto.
const { ServicoIA, MOTIVOS_FALHA_IA: MOTIVOS } = require('./servico-ia');

const URL_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TEMPO_LIMITE_PADRAO_MS = 25000;

function falha(motivo, detalhe = '') {
  return { sucesso: false, motivo, detalhe };
}

// Papéis do domínio ('user' / 'assistant') para os do Gemini ('user' / 'model')
function paraConteudosGemini(historico) {
  return historico.map(({ papel, conteudo }) => ({
    role: papel === 'assistant' ? 'model' : 'user',
    parts: [{ text: conteudo }],
  }));
}

// Erros HTTP do Gemini para os motivos da interface
function motivoDoStatus(status) {
  if (status === 429) return MOTIVOS.LIMITE_EXCEDIDO;
  if (status === 400 || status === 401 || status === 403 || status === 404) return MOTIVOS.ERRO_CONFIGURACAO;
  return MOTIVOS.INDISPONIVEL; // 5xx e qualquer outro
}

class AdaptadorGemini extends ServicoIA {
  // chaveApi: GEMINI_API_KEY (lida em config.js e passada por app.js — DA-04).
  // modelos: em ordem de preferência. fetch é injetável para os testes não usarem a rede.
  constructor({ chaveApi, modelos, fetch: buscar = globalThis.fetch, tempoLimiteMs = TEMPO_LIMITE_PADRAO_MS }) {
    super();
    if (!chaveApi) throw new Error('AdaptadorGemini precisa da chave da API.');
    if (!Array.isArray(modelos) || modelos.length === 0) throw new Error('Informe ao menos um modelo do Gemini.');
    this.chaveApi = chaveApi;
    this.modelos = modelos;
    this.buscar = buscar;
    this.tempoLimiteMs = tempoLimiteMs;
  }

  async responder({ instrucoes, historico }) {
    let ultimaFalha = falha(MOTIVOS.INDISPONIVEL);
    for (const modelo of this.modelos) {
      const resultado = await this.chamarModelo(modelo, instrucoes, historico);
      if (resultado.sucesso) return resultado;
      ultimaFalha = resultado;
      // Só vale tentar outro modelo quando o problema é carga ou cota deste modelo
      if (![MOTIVOS.INDISPONIVEL, MOTIVOS.LIMITE_EXCEDIDO].includes(resultado.motivo)) break;
    }
    return ultimaFalha;
  }

  async chamarModelo(modelo, instrucoes, historico) {
    const controle = new AbortController();
    const relogio = setTimeout(() => controle.abort(), this.tempoLimiteMs);
    try {
      const resposta = await this.buscar(`${URL_BASE}/${encodeURIComponent(modelo)}:generateContent`, {
        method: 'POST',
        // A chave vai no cabeçalho, e não na URL, para não aparecer em logs de acesso
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.chaveApi },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instrucoes }] },
          contents: paraConteudosGemini(historico),
          generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
        }),
        signal: controle.signal,
      });

      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        return falha(motivoDoStatus(resposta.status), `${modelo}: HTTP ${resposta.status} ${dados?.error?.message || ''}`.trim());
      }

      if (dados.promptFeedback?.blockReason) {
        return falha(MOTIVOS.RESPOSTA_BLOQUEADA, `${modelo}: ${dados.promptFeedback.blockReason}`);
      }
      const candidato = dados.candidates?.[0];
      const texto = (candidato?.content?.parts || [])
        .filter((parte) => !parte.thought && typeof parte.text === 'string')
        .map((parte) => parte.text)
        .join('')
        .trim();
      if (!texto) {
        const bloqueado = ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'].includes(candidato?.finishReason);
        return falha(bloqueado ? MOTIVOS.RESPOSTA_BLOQUEADA : MOTIVOS.INDISPONIVEL,
          `${modelo}: resposta vazia (${candidato?.finishReason || 'sem candidato'})`);
      }
      return { sucesso: true, texto, modelo };
    } catch (erro) {
      // Tempo limite (AbortError) ou falha de rede: o provedor está inacessível
      return falha(MOTIVOS.INDISPONIVEL, `${modelo}: ${erro.name === 'AbortError' ? 'tempo limite' : erro.message}`);
    } finally {
      clearTimeout(relogio);
    }
  }
}

module.exports = { AdaptadorGemini, URL_BASE };

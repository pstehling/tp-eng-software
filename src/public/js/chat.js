// Chat com IA (RF-10 / US-09). A página guarda a conversa e envia, a cada pergunta, as
// mensagens anteriores e o contexto (questão ou matéria) para POST /api/chat (DA-10).
// O navegador nunca fala com o provedor de IA nem conhece a chave (RN-05).
exigirLogin();
montarMenu();

const parametros = new URLSearchParams(window.location.search);
const contexto = {
  questaoId: parametros.get('questao') || undefined,
  materiaId: parametros.get('materia') || undefined,
};

const conversa = document.getElementById('conversa');
const formulario = document.getElementById('form-chat');
const campo = document.getElementById('pergunta');
const botaoEnviar = document.getElementById('btn-enviar');
const mensagem = document.getElementById('mensagem');
const acoesErro = document.getElementById('acoes-erro');

// Mensagens já trocadas: [{ autor: 'USUARIO' | 'IA', texto }]
let historico = [];
let perguntaPendente = null;

// Formatação mínima das respostas da IA: **negrito** e itens de lista ("- " ou "* ").
// Cada pedaço vira um nó de texto ou <strong>: o texto da IA nunca é interpretado como HTML.
function formatarResposta(texto) {
  // Restos de LaTeX que o modelo às vezes usa: "$O(n \log n)$" vira "O(n log n)"
  const linhas = texto.replace(/\$/g, '').replace(/\\([a-zA-Z]+)/g, '$1').split('\n')
    .map((linha) => linha.replace(/^(\s*)[-*]\s+/, '$1• '));
  const nos = [];
  linhas.forEach((linha, i) => {
    if (i > 0) nos.push('\n');
    linha.split(/(\*\*[^*]+\*\*)/).forEach((pedaco) => {
      if (/^\*\*[^*]+\*\*$/.test(pedaco)) nos.push(el('strong', { texto: pedaco.slice(2, -2) }));
      // *itálico* de um asterisco só: fica só o texto
      else if (pedaco) nos.push(pedaco.replace(/\*([^*\s][^*]*)\*/g, '$1'));
    });
  });
  return nos;
}

function mostrarNaConversa(autor, texto, extraClasse = '') {
  const bolha = el('div', { class: `bolha bolha-${autor === 'USUARIO' ? 'usuario' : 'ia'} ${extraClasse}`.trim() },
    el('strong', { texto: autor === 'USUARIO' ? 'Você' : 'IA' }),
    // white-space: pre-wrap mantém as quebras de linha
    autor === 'USUARIO' ? el('p', { texto }) : el('p', {}, formatarResposta(texto)));
  conversa.append(bolha);
  bolha.scrollIntoView({ behavior: 'smooth', block: 'end' });
  return bolha;
}

async function enviar(pergunta) {
  mostrarMensagem(mensagem, '');
  acoesErro.hidden = true;
  botaoEnviar.disabled = true;
  const pensando = mostrarNaConversa('IA', 'Pensando…', 'bolha-pensando');

  const { status, dados } = await api('/api/chat', {
    method: 'POST',
    corpo: { mensagem: pergunta, historico, ...contexto },
  }).catch(() => ({ status: 0, dados: { erro: 'Sem conexão com o servidor.', podeReenviar: true } }));

  pensando.remove();
  botaoEnviar.disabled = false;

  if (status !== 200) {
    // US-09, critério 2: alerta amigável e botão para reenviar a mesma pergunta
    mostrarMensagem(mensagem, dados.erro || 'Não foi possível falar com a IA.');
    if (dados.podeReenviar || status === 429) {
      perguntaPendente = pergunta;
      acoesErro.hidden = false;
    }
    return false;
  }

  if (dados.contexto) document.getElementById('aviso-questao').hidden = !(dados.contexto.questaoId && !dados.contexto.gabaritoLiberado);
  historico.push({ autor: 'USUARIO', texto: pergunta }, { autor: 'IA', texto: dados.resposta });
  mostrarNaConversa('IA', dados.resposta);
  perguntaPendente = null;
  return true;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const pergunta = campo.value.trim();
  if (!pergunta || botaoEnviar.disabled) return;
  mostrarNaConversa('USUARIO', pergunta);
  campo.value = '';
  atualizarContador();
  await enviar(pergunta);
});

document.getElementById('btn-reenviar').addEventListener('click', () => {
  if (perguntaPendente) enviar(perguntaPendente);
});

document.getElementById('btn-limpar').addEventListener('click', () => {
  historico = [];
  perguntaPendente = null;
  conversa.replaceChildren();
  acoesErro.hidden = true;
  mostrarMensagem(mensagem, '');
  campo.focus();
});

// Enter envia; Shift+Enter quebra a linha
campo.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter' && !evento.shiftKey) {
    evento.preventDefault();
    formulario.requestSubmit();
  }
});

function atualizarContador() {
  document.getElementById('contador').textContent = campo.value.length;
}
campo.addEventListener('input', atualizarContador);

// Mostra sobre o que é a conversa (questão ou matéria) antes da primeira pergunta
async function carregarContexto() {
  const textoContexto = document.getElementById('contexto');
  if (contexto.questaoId) {
    const { status, dados } = await api(`/api/questoes/${encodeURIComponent(contexto.questaoId)}`);
    if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
    textoContexto.replaceChildren('Conversa sobre a questão: ', el('em', { texto: dados.questao.enunciado }), ' ',
      el('a', { href: `/questao.html?id=${encodeURIComponent(contexto.questaoId)}`, texto: 'Voltar à questão' }));
    // Quem decide se o gabarito entra na conversa é o servidor (RF-09); a página só avisa.
    // Vindo da correção (respondida=1), o aviso não aparece; depois da primeira resposta,
    // o servidor confirma em contexto.gabaritoLiberado.
    document.getElementById('aviso-questao').hidden = parametros.get('respondida') === '1';
  } else if (contexto.materiaId) {
    const { status, dados } = await api('/api/materias');
    if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
    const materia = dados.materias.find((m) => m.id === contexto.materiaId);
    if (!materia) return mostrarMensagem(mensagem, 'Matéria não encontrada.');
    textoContexto.replaceChildren('Conversa sobre a matéria ', el('strong', { texto: materia.nome }),
      '. Pergunte sobre qualquer tópico dela.');
  }
  campo.focus();
}

carregarContexto();

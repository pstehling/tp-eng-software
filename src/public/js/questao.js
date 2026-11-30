// Resolução de questão (RF-09 / US-08). A correção vem do servidor: o gabarito só é
// conhecido pelo navegador depois que o estudante responde.
exigirLogin();
montarMenu();

const id = new URLSearchParams(window.location.search).get('id');
const formulario = document.getElementById('form-questao');
const mensagem = document.getElementById('mensagem');

function rotuloDe(alternativaId) {
  return document.querySelector(`input[value="${CSS.escape(alternativaId)}"]`)?.closest('label');
}

async function carregar() {
  const { status, dados } = await api(`/api/questoes/${encodeURIComponent(id || '')}`);
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);

  const { questao } = dados;
  document.getElementById('etiquetas').replaceChildren(
    el('span', { class: 'etiqueta', texto: NOMES_DIFICULDADE[questao.dificuldade] }));
  document.getElementById('enunciado').textContent = questao.enunciado;
  document.getElementById('alternativas').replaceChildren(...questao.alternativas.map((a) =>
    el('label', { class: 'alternativa' },
      el('input', { type: 'radio', name: 'alternativa', value: a.id, required: true }),
      el('span', { texto: `${a.id.toUpperCase()}) ${a.texto}` }))));
  formulario.hidden = false;

  // RF-10: o chat recebe a questão como contexto. Depois da correção, o gabarito pode
  // entrar na conversa (o servidor confere se a resposta foi registrada).
  const alvo = `/chat.html?questao=${encodeURIComponent(questao.id)}`;
  document.getElementById('link-chat').href = alvo;
  document.getElementById('link-chat-correcao').href = `${alvo}&respondida=1`;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const escolhida = formulario.querySelector('input[name="alternativa"]:checked');
  if (!escolhida) return;

  const botao = document.getElementById('btn-responder');
  botao.disabled = true;
  const { status, dados } = await api(`/api/questoes/${encodeURIComponent(id)}/respostas`, {
    method: 'POST', corpo: { alternativa_id: escolhida.value },
  });
  if (status !== 201) {
    botao.disabled = false;
    return mostrarMensagem(mensagem, dados.erro);
  }

  // US-08, critério 1: mostra se acertou e destaca o gabarito
  formulario.querySelectorAll('input').forEach((campo) => { campo.disabled = true; });
  rotuloDe(dados.alternativaCorretaId)?.classList.add('alternativa-correta');
  if (!dados.correta) rotuloDe(escolhida.value)?.classList.add('alternativa-errada');

  mostrarMensagem(document.getElementById('resultado'),
    dados.correta ? 'Resposta correta!' : `Resposta incorreta. A alternativa correta é a ${dados.alternativaCorretaId.toUpperCase()}.`,
    dados.correta ? 'sucesso' : 'erro');
  document.getElementById('explicacao').textContent = dados.explicacao || 'Sem explicação cadastrada.';
  document.getElementById('correcao').hidden = false;
});

document.getElementById('btn-de-novo').addEventListener('click', () => {
  formulario.querySelectorAll('input').forEach((campo) => { campo.disabled = false; campo.checked = false; });
  formulario.querySelectorAll('label').forEach((r) => r.classList.remove('alternativa-correta', 'alternativa-errada'));
  document.getElementById('btn-responder').disabled = false;
  document.getElementById('correcao').hidden = true;
});

carregar();

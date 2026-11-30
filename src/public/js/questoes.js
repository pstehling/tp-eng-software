// Banco de questões (RF-07 / US-06). Os filtros ficam na URL, para que a página de
// matérias (US-05) possa abrir o banco já filtrado e o botão "voltar" funcione.
exigirLogin();
montarMenu();

const formulario = document.getElementById('filtros');
const campoMateria = document.getElementById('materia');
const campoTopico = document.getElementById('topico');
let materias = [];

function preencherTopicos(materiaId, topicoSelecionado = '') {
  const materia = materias.find((m) => m.id === materiaId);
  campoTopico.replaceChildren(
    el('option', { value: '', texto: 'Todos' }),
    ...(materia ? materia.topicos : []).map((t) => el('option', { value: t.id, texto: t.nome }))
  );
  campoTopico.value = topicoSelecionado;
  campoTopico.disabled = !materia;
}

async function buscar() {
  const parametros = new URLSearchParams();
  for (const campo of ['materia', 'topico', 'dificuldade', 'q']) {
    const valor = document.getElementById(campo).value.trim();
    if (valor) parametros.set(campo, valor);
  }
  history.replaceState(null, '', `?${parametros}`);

  const { status, dados } = await api(`/api/questoes?${parametros}`);
  const mensagem = document.getElementById('mensagem');
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);

  // US-06, critério 2: busca sem resultado mostra uma sugestão
  mostrarMensagem(mensagem, dados.mensagem, 'info');
  document.getElementById('contagem').textContent = dados.total ? `${dados.total} questão(ões) encontrada(s).` : '';

  const nomeMateria = Object.fromEntries(materias.map((m) => [m.id, m.nome]));
  document.getElementById('resultado').replaceChildren(...dados.questoes.map((q) =>
    el('li', {},
      el('div', {},
        el('span', { class: 'etiqueta', texto: nomeMateria[q.materiaId] || q.materiaId }),
        el('span', { class: 'etiqueta', texto: NOMES_DIFICULDADE[q.dificuldade] }),
        el('p', { texto: q.enunciado })),
      el('a', { class: 'botao', href: `/questao.html?id=${encodeURIComponent(q.id)}`, texto: 'Resolver' }))));
}

campoMateria.addEventListener('change', () => preencherTopicos(campoMateria.value));
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  buscar();
});

(async () => {
  const { status, dados } = await api('/api/materias');
  if (status === 200) {
    materias = dados.materias;
    campoMateria.append(...materias.map((m) => el('option', { value: m.id, texto: m.nome })));
  }

  const inicial = new URLSearchParams(window.location.search);
  campoMateria.value = inicial.get('materia') || '';
  preencherTopicos(campoMateria.value, inicial.get('topico') || '');
  document.getElementById('dificuldade').value = inicial.get('dificuldade') || '';
  document.getElementById('q').value = inicial.get('q') || '';
  buscar();
})();

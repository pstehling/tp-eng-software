// Tela inicial (RF-04 / US-03): dados de GET /api/inicio
exigirLogin();
montarMenu();

async function carregarInicio() {
  const { status, dados } = await api('/api/inicio');
  if (status !== 200) {
    mostrarMensagem(document.getElementById('mensagem'), dados.erro);
    return;
  }

  document.getElementById('saudacao').textContent = `Olá, ${dados.nome}!`;
  document.getElementById('primeiros-passos').hidden = !dados.primeiroAcesso;
  document.getElementById('total').textContent = dados.progresso.total;
  document.getElementById('acertos').textContent = dados.progresso.acertos;
  document.getElementById('percentual').textContent = `${dados.progresso.percentualAcerto}%`;

  const porMateria = document.getElementById('por-materia');
  porMateria.replaceChildren(
    ...(dados.porMateria.length
      ? dados.porMateria.map((m) => el('div', { class: 'cartao' },
        el('h3', {}, el('a', { href: `/questoes.html?materia=${encodeURIComponent(m.id)}`, texto: m.nome })),
        el('p', { texto: `${m.acertos} de ${m.total} acertos (${m.percentualAcerto}%)` }),
        el('div', { class: 'barra', role: 'img', 'aria-label': `${m.percentualAcerto}% de acerto` },
          el('span', { style: `width: ${m.percentualAcerto}%` }))))
      : [el('p', { texto: 'Você ainda não respondeu questões. Comece pelo banco de questões.' })])
  );

  const recentes = document.getElementById('recentes');
  recentes.replaceChildren(
    ...(dados.materiaisRecentes.length
      ? dados.materiaisRecentes.map((item) => el('li', {},
        el('span', {}, el('span', { class: 'etiqueta', texto: item.tipo === 'ARQUIVO' ? 'Arquivo' : 'Anotação' }), item.nome),
        el('a', { href: `/materiais.html?abrir=${encodeURIComponent(item.id)}&tipo=${item.tipo}`, texto: 'Abrir' })))
      : [el('li', {}, 'Nenhum material aberto ainda.')])
  );
}

carregarInicio();

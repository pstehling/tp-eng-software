// Sessão do estudante no navegador e chamadas à API (T-08, RF-02).
// A sessão (token de acesso + token de renovação) fica no localStorage, para continuar
// logado ao reabrir o navegador. Toda chamada a rota privada leva o token no cabeçalho
// Authorization; se o servidor responder 401, a sessão é renovada uma vez e, se não
// der, o usuário volta para o login.
const CHAVE_SESSAO = 'whileestuda.sessao';

function lerSessao() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_SESSAO));
  } catch (erro) {
    return null;
  }
}

function guardarSessao(sessao) {
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
}

function apagarSessao() {
  localStorage.removeItem(CHAVE_SESSAO);
}

function irParaLogin() {
  apagarSessao();
  window.location.href = '/login/index.html';
}

// Páginas privadas chamam no início: sem sessão guardada, nem tenta carregar
function exigirLogin() {
  if (!lerSessao()) irParaLogin();
}

async function renovarSessao() {
  const sessao = lerSessao();
  if (!sessao || !sessao.tokenRenovacao) return false;
  const resposta = await fetch('/api/sessao/renovar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token_renovacao: sessao.tokenRenovacao }),
  });
  if (!resposta.ok) return false;
  const dados = await resposta.json();
  guardarSessao(dados.sessao);
  return true;
}

// api('/api/questoes') ou api('/api/perfil', { method: 'PUT', corpo: {...} }).
// Devolve { status, dados }. Para baixar arquivos, use { comoBlob: true }.
async function api(rota, { method = 'GET', corpo, cabecalhos = {}, comoBlob = false, jaRenovou = false } = {}) {
  const sessao = lerSessao();
  const headers = { ...cabecalhos };
  if (sessao) headers.Authorization = `Bearer ${sessao.tokenAcesso}`;
  let body = corpo;
  if (corpo !== undefined && !(corpo instanceof Blob)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(corpo);
  }

  const resposta = await fetch(rota, { method, headers, body });

  if (resposta.status === 401 && !jaRenovou) {
    if (await renovarSessao()) return api(rota, { method, corpo, cabecalhos, comoBlob, jaRenovou: true });
    irParaLogin();
    return new Promise(() => {}); // a página está sendo trocada
  }

  if (comoBlob && resposta.ok) return { status: resposta.status, dados: await resposta.blob() };
  return { status: resposta.status, dados: await resposta.json() };
}

async function sair() {
  const sessao = lerSessao();
  try {
    await fetch('/api/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessao ? { Authorization: `Bearer ${sessao.tokenAcesso}` } : {}),
      },
      body: JSON.stringify({ token_renovacao: sessao && sessao.tokenRenovacao }),
    });
  } finally {
    irParaLogin();
  }
}

// Cria elementos sem usar innerHTML com dados do usuário (evita injeção de HTML)
function el(tag, atributos = {}, ...filhos) {
  const elemento = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (nome.startsWith('on')) elemento.addEventListener(nome.slice(2), valor);
    else if (nome === 'texto') elemento.textContent = valor;
    else elemento.setAttribute(nome, valor === true ? '' : valor);
  }
  for (const filho of filhos.flat()) {
    if (filho === null || filho === undefined || filho === false) continue;
    elemento.append(filho instanceof Node ? filho : String(filho));
  }
  return elemento;
}

function mostrarMensagem(alvo, texto, tipo = 'erro') {
  alvo.textContent = texto || '';
  alvo.className = `mensagem mensagem-${tipo}`;
  alvo.hidden = !texto;
}

// Menu comum das páginas privadas; a página atual fica marcada para leitores de tela
function montarMenu() {
  const paginas = [
    ['/inicio.html', 'Início'],
    ['/materias.html', 'Matérias'],
    ['/questoes.html', 'Questões'],
    ['/materiais.html', 'Materiais'],
    ['/chat.html', 'Dúvidas (IA)'],
    ['/perfil.html', 'Perfil'],
  ];
  const atual = window.location.pathname;
  const menu = el('ul', { class: 'menu' },
    paginas.map(([href, nome]) => el('li', {}, el('a', { href, 'aria-current': atual === href ? 'page' : null, texto: nome }))),
    el('li', {}, el('button', { type: 'button', class: 'botao-link', onclick: sair, texto: 'Sair' })));
  const cabecalho = el('header', {},
    el('nav', { 'aria-label': 'Navegação principal' }, el('a', { href: '/inicio.html', class: 'logo', texto: 'While(estuda)' }), menu));
  document.body.prepend(cabecalho);
}

const NOMES_DIFICULDADE = { FACIL: 'Fácil', MEDIA: 'Média', DIFICIL: 'Difícil' };

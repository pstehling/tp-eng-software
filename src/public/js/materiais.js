// Repositório pessoal de materiais (RF-11 / US-10). A pasta aberta fica na URL (?pasta=id).
exigirLogin();
montarMenu();

const LIMITE_BYTES = 50 * 1024 * 1024; // RNF-04 (o servidor confere de novo)
const mensagem = document.getElementById('mensagem');
const parametros = new URLSearchParams(window.location.search);
let pastaAtual = parametros.get('pasta');
let anotacaoAberta = null; // id da anotação no editor (null = nova)

const TIPOS_POR_EXTENSAO = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', txt: 'text/plain' };

function formatarTamanho(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function abrirPasta(id) {
  pastaAtual = id;
  history.pushState(null, '', id ? `?pasta=${encodeURIComponent(id)}` : '?');
  carregar();
}

async function abrirArquivo(item) {
  const { status, dados } = await api(`/api/materiais/arquivos/${encodeURIComponent(item.id)}`, { comoBlob: true });
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro || 'Não foi possível abrir o arquivo.');
  const endereco = URL.createObjectURL(dados);
  window.open(endereco, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(endereco), 60000);
}

async function abrirAnotacao(id) {
  const { status, dados } = await api(`/api/materiais/anotacoes/${encodeURIComponent(id)}`);
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
  anotacaoAberta = id;
  document.getElementById('nome-anotacao').value = dados.item.nome;
  document.getElementById('conteudo-anotacao').value = dados.conteudo;
  document.getElementById('editor').hidden = false;
  document.getElementById('nome-anotacao').focus();
}

async function excluir(item) {
  const aviso = item.tipo === 'PASTA' ? `Excluir a pasta "${item.nome}" e tudo o que está dentro?` : `Excluir "${item.nome}"?`;
  if (!window.confirm(aviso)) return;
  const { status, dados } = await api(`/api/materiais/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
  carregar();
}

function linhaDoItem(item) {
  const rotulos = { PASTA: 'Pasta', ARQUIVO: 'Arquivo', ANOTACAO: 'Anotação' };
  const abrir = {
    PASTA: () => abrirPasta(item.id),
    ARQUIVO: () => abrirArquivo(item),
    ANOTACAO: () => abrirAnotacao(item.id),
  }[item.tipo];
  return el('li', {},
    el('span', {}, el('span', { class: 'etiqueta', texto: rotulos[item.tipo] }), item.nome,
      item.tamanhoBytes ? ` (${formatarTamanho(item.tamanhoBytes)})` : ''),
    el('span', { class: 'acoes' },
      el('button', { type: 'button', class: 'botao-secundario', onclick: abrir, texto: 'Abrir' }),
      el('button', { type: 'button', class: 'botao-perigo', onclick: () => excluir(item), texto: 'Excluir', 'aria-label': `Excluir ${item.nome}` })));
}

async function carregar() {
  const rota = pastaAtual ? `/api/materiais?pasta=${encodeURIComponent(pastaAtual)}` : '/api/materiais';
  const { status, dados } = await api(rota);
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);

  const caminho = document.getElementById('caminho');
  caminho.replaceChildren(dados.pasta
    ? el('span', {}, el('button', { type: 'button', class: 'botao-link', onclick: () => abrirPasta(dados.pasta.pastaId), texto: '← Voltar' }),
      ` Pasta: ${dados.pasta.nome}`)
    : 'Pasta principal');

  document.getElementById('itens').replaceChildren(...(dados.itens.length
    ? dados.itens.map(linhaDoItem)
    : [el('li', {}, 'Esta pasta está vazia.')]));
}

document.getElementById('form-pasta').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const campo = document.getElementById('nome-pasta');
  const { status, dados } = await api('/api/materiais/pastas', { method: 'POST', corpo: { nome: campo.value, pasta_id: pastaAtual } });
  if (status !== 201) return mostrarMensagem(mensagem, dados.erro);
  campo.value = '';
  mostrarMensagem(mensagem, '');
  carregar();
});

document.getElementById('form-arquivo').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const arquivo = document.getElementById('arquivo').files[0];
  if (!arquivo) return;
  // US-10, critério 2: avisa antes de enviar; o servidor recusa de qualquer forma (413)
  if (arquivo.size > LIMITE_BYTES) return mostrarMensagem(mensagem, 'O arquivo excede o limite de 50 MB.');

  const extensao = arquivo.name.split('.').pop().toLowerCase();
  const tipo = arquivo.type || TIPOS_POR_EXTENSAO[extensao] || 'application/octet-stream';
  const botao = document.getElementById('btn-enviar');
  botao.disabled = true;
  const rota = pastaAtual ? `/api/materiais/arquivos?pasta=${encodeURIComponent(pastaAtual)}` : '/api/materiais/arquivos';
  const { status, dados } = await api(rota, {
    method: 'POST',
    corpo: arquivo,
    cabecalhos: { 'Content-Type': tipo, 'X-Nome-Arquivo': encodeURIComponent(arquivo.name) },
  });
  botao.disabled = false;
  if (status !== 201) return mostrarMensagem(mensagem, dados.erro);
  evento.target.reset();
  mostrarMensagem(mensagem, `"${dados.item.nome}" enviado.`, 'sucesso');
  carregar();
});

document.getElementById('btn-nova-anotacao').addEventListener('click', () => {
  anotacaoAberta = null;
  document.getElementById('form-anotacao').reset();
  document.getElementById('editor').hidden = false;
  document.getElementById('nome-anotacao').focus();
});

document.getElementById('btn-fechar-editor').addEventListener('click', () => {
  document.getElementById('editor').hidden = true;
});

document.getElementById('form-anotacao').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const corpo = {
    nome: document.getElementById('nome-anotacao').value,
    conteudo: document.getElementById('conteudo-anotacao').value,
    pasta_id: pastaAtual,
  };
  const { status, dados } = anotacaoAberta
    ? await api(`/api/materiais/anotacoes/${encodeURIComponent(anotacaoAberta)}`, { method: 'PUT', corpo })
    : await api('/api/materiais/anotacoes', { method: 'POST', corpo });
  if (status !== 200 && status !== 201) return mostrarMensagem(mensagem, dados.erro);
  anotacaoAberta = dados.item.id;
  mostrarMensagem(mensagem, 'Anotação salva.', 'sucesso');
  carregar();
});

window.addEventListener('popstate', () => {
  pastaAtual = new URLSearchParams(window.location.search).get('pasta');
  carregar();
});

// Vindo da tela inicial (materiais recentes): abre o item direto
if (parametros.get('abrir')) {
  const item = { id: parametros.get('abrir'), tipo: parametros.get('tipo') };
  if (item.tipo === 'ARQUIVO') abrirArquivo(item);
  else abrirAnotacao(item.id);
}

carregar();

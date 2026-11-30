// Perfil do usuário (RF-05 / US-04)
exigirLogin();
montarMenu();

function exibirPerfil(perfil) {
  document.getElementById('email').textContent = `E-mail: ${perfil.email}`;
  document.getElementById('nome').value = perfil.nome;
  document.getElementById('curso').value = perfil.curso;
  document.getElementById('avatar-url').value = perfil.avatarUrl;
  const avatar = document.getElementById('avatar');
  avatar.hidden = !perfil.avatarUrl;
  if (perfil.avatarUrl) avatar.src = perfil.avatarUrl;
  document.getElementById('area-admin').hidden = perfil.papel !== 'ADMIN';
}

document.getElementById('form-perfil').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const { status, dados } = await api('/api/perfil', {
    method: 'PUT',
    corpo: {
      nome: document.getElementById('nome').value,
      curso: document.getElementById('curso').value,
      avatar_url: document.getElementById('avatar-url').value,
    },
  });
  const mensagem = document.getElementById('mensagem-perfil');
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
  exibirPerfil(dados.perfil);
  mostrarMensagem(mensagem, dados.mensagem, 'sucesso');
});

document.getElementById('form-senha').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const { status, dados } = await api('/api/perfil/senha', {
    method: 'POST',
    corpo: {
      senha_atual: document.getElementById('senha-atual').value,
      nova_senha: document.getElementById('nova-senha').value,
    },
  });
  const mensagem = document.getElementById('mensagem-senha');
  if (status !== 200) return mostrarMensagem(mensagem, dados.erro);
  evento.target.reset();
  mostrarMensagem(mensagem, dados.mensagem, 'sucesso');
});

(async () => {
  const { status, dados } = await api('/api/perfil');
  if (status !== 200) return mostrarMensagem(document.getElementById('mensagem-perfil'), dados.erro);
  exibirPerfil(dados.perfil);
})();

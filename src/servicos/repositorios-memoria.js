// Implementação em memória das interfaces de src/servicos/repositorios.js (DA-07).
// Usada pelos testes automatizados, que assim exercitam as rotas sem rede nem banco.
// Os dados vivem só enquanto o processo está no ar.
const { randomUUID } = require('node:crypto');
const {
  Materia, Topico, Questao, Usuario, Pasta, Arquivo, Anotacao,
} = require('../models');
const { RepositorioQuestoes, RepositorioPerfis, RepositorioMateriais } = require('./repositorios');

class RepositorioQuestoesEmMemoria extends RepositorioQuestoes {
  constructor({ materias = [], questoes = [] } = {}) {
    super();
    this.materias = materias.map((m) => new Materia({ ...m, topicos: (m.topicos || []).map((t) => new Topico(t)) }));
    this.questoes = questoes.map((q) => new Questao(q));
    this.respostas = [];
  }

  async listarMaterias() {
    return this.materias.map((materia) => ({
      materia,
      totalQuestoes: this.questoes.filter((q) => q.materiaId === materia.id).length,
    }));
  }

  async listarQuestoes(filtros = {}) {
    return Questao.filtrar(this.questoes, filtros);
  }

  async obterQuestao(id) {
    return this.questoes.find((q) => q.id === id) || null;
  }

  async registrarResposta(resposta) {
    this.respostas.push(resposta);
    return resposta;
  }

  async listarRespostas(usuarioId) {
    return this.respostas
      .filter((r) => r.usuarioId === usuarioId)
      .sort((a, b) => b.respondidaEm - a.respondidaEm);
  }

  async incluirQuestoes(questoes) {
    for (const questao of questoes) {
      this.questoes.push(new Questao({ ...questao, id: questao.id || randomUUID() }));
    }
    return questoes.length;
  }
}

class RepositorioPerfisEmMemoria extends RepositorioPerfis {
  constructor(perfis = []) {
    super();
    this.perfis = new Map(perfis.map((p) => [p.id, new Usuario(p)]));
  }

  async obterPerfil(usuarioId) {
    return this.perfis.get(usuarioId) || null;
  }

  async criarPerfil({ id, nome, email }) {
    const perfil = new Usuario({ id, nome, email });
    this.perfis.set(id, perfil);
    return perfil;
  }

  async atualizarPerfil(usuarioId, { nome, curso, avatarUrl }) {
    const perfil = this.perfis.get(usuarioId);
    if (!perfil) return null;
    Object.assign(perfil, { nome, curso, avatarUrl });
    return perfil;
  }
}

class RepositorioMateriaisEmMemoria extends RepositorioMateriais {
  constructor() {
    super();
    this.itens = [];
    this.conteudos = new Map(); // id do Arquivo -> Buffer
  }

  async listarItens(donoId, pastaId = null) {
    return this.itens.filter((item) => item.acessivelPor(donoId) && item.pastaId === pastaId);
  }

  async obterItem(donoId, id) {
    return this.itens.find((item) => item.id === id && item.acessivelPor(donoId)) || null;
  }

  async criarPasta({ donoId, nome, pastaId = null }) {
    const pasta = new Pasta({ id: randomUUID(), nome, donoId, pastaId });
    this.itens.push(pasta);
    return pasta;
  }

  async criarAnotacao({ donoId, nome, conteudo = '', pastaId = null }) {
    const anotacao = new Anotacao({ id: randomUUID(), nome, conteudo, donoId, pastaId });
    this.itens.push(anotacao);
    return anotacao;
  }

  async atualizarAnotacao(donoId, id, { nome, conteudo }) {
    const anotacao = await this.obterItem(donoId, id);
    if (!(anotacao instanceof Anotacao)) return null;
    Object.assign(anotacao, { nome, conteudo, ultimoAcessoEm: new Date() });
    return anotacao;
  }

  async salvarArquivo({ donoId, nome, tipoMime, tamanhoBytes, pastaId = null, conteudo }) {
    const arquivo = new Arquivo({ id: randomUUID(), nome, donoId, pastaId, tipoMime, tamanhoBytes });
    this.itens.push(arquivo);
    this.conteudos.set(arquivo.id, conteudo);
    return arquivo;
  }

  async lerArquivo(donoId, id) {
    const arquivo = await this.obterItem(donoId, id);
    if (!(arquivo instanceof Arquivo)) return null;
    arquivo.ultimoAcessoEm = new Date();
    return { arquivo, conteudo: this.conteudos.get(id) };
  }

  async registrarAcesso(donoId, id) {
    const item = await this.obterItem(donoId, id);
    if (item && !(item instanceof Pasta)) item.ultimoAcessoEm = new Date();
    return item;
  }

  async removerItem(donoId, id) {
    const item = await this.obterItem(donoId, id);
    if (!item) return false;
    for (const filho of this.itens.filter((i) => i.pastaId === id)) {
      await this.removerItem(donoId, filho.id);
    }
    this.itens = this.itens.filter((i) => i.id !== id);
    this.conteudos.delete(id);
    return true;
  }

  async listarRecentes(donoId, limite = 5) {
    return this.itens
      .filter((item) => item.acessivelPor(donoId) && item.ultimoAcessoEm)
      .sort((a, b) => b.ultimoAcessoEm - a.ultimoAcessoEm)
      .slice(0, limite);
  }
}

module.exports = { RepositorioQuestoesEmMemoria, RepositorioPerfisEmMemoria, RepositorioMateriaisEmMemoria };

// Adaptadores das interfaces de src/servicos/repositorios.js para o banco PostgreSQL e o
// Storage do Supabase (decisão DA-07, docs/arquitetura/arquitetura.md).
// As tabelas, as políticas de acesso (RLS) e o bucket estão em src/banco/esquema.sql.
//
// Cada adaptador recebe um cliente do Supabase criado em app.js COM O TOKEN DO USUÁRIO
// da requisição. Assim o próprio banco aplica as políticas de RLS (auth.uid()): mesmo
// que uma consulta esquecesse o filtro por dono, um usuário não leria dados de outro (RN-04).
const { randomUUID } = require('node:crypto');
const {
  Materia, Topico, Questao, RespostaQuestao, Usuario, Pasta, Arquivo, Anotacao,
} = require('../models');
const { RepositorioQuestoes, RepositorioPerfis, RepositorioMateriais } = require('./repositorios');

const BUCKET_MATERIAIS = 'materiais';

// Erro do banco é inesperado para as rotas: vira 500 no tratador central (DA-05)
function verificar({ data, error }) {
  if (error) throw new Error(`Falha no banco de dados: ${error.message}`);
  return data;
}

// Escapa os curingas do LIKE para a busca por palavra-chave tratar o termo como texto
function termoDeBusca(q) {
  return `%${String(q).trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

function questaoDoBanco(linha) {
  return new Questao({
    id: linha.id,
    enunciado: linha.enunciado,
    alternativas: linha.alternativas || [],
    alternativaCorretaId: linha.alternativa_correta,
    explicacao: linha.explicacao || '',
    dificuldade: linha.dificuldade,
    materiaId: linha.materia_id,
    topicoId: linha.topico_id,
  });
}

class SupabaseRepositorioQuestoes extends RepositorioQuestoes {
  constructor(cliente) {
    super();
    this.cliente = cliente;
  }

  async listarMaterias() {
    const [materias, topicos, questoes] = await Promise.all([
      this.cliente.from('materias').select('id, nome, descricao').order('nome').then(verificar),
      this.cliente.from('topicos').select('id, nome, materia_id').order('nome').then(verificar),
      this.cliente.from('questoes').select('materia_id').then(verificar),
    ]);
    return materias.map((m) => ({
      materia: new Materia({
        id: m.id,
        nome: m.nome,
        descricao: m.descricao || '',
        topicos: topicos.filter((t) => t.materia_id === m.id)
          .map((t) => new Topico({ id: t.id, nome: t.nome, materiaId: t.materia_id })),
      }),
      totalQuestoes: questoes.filter((q) => q.materia_id === m.id).length,
    }));
  }

  // RNF-03: o filtro é feito pelo banco (com índices), e não trazendo tudo para o servidor
  async listarQuestoes({ materiaId, topicoId, dificuldade, q } = {}) {
    let consulta = this.cliente.from('questoes').select('*');
    if (materiaId) consulta = consulta.eq('materia_id', materiaId);
    if (topicoId) consulta = consulta.eq('topico_id', topicoId);
    if (dificuldade) consulta = consulta.eq('dificuldade', dificuldade);
    if (q && String(q).trim()) consulta = consulta.ilike('enunciado', termoDeBusca(q));
    const linhas = verificar(await consulta.order('id'));
    return linhas.map(questaoDoBanco);
  }

  async obterQuestao(id) {
    const linha = verificar(await this.cliente.from('questoes').select('*').eq('id', id).maybeSingle());
    return linha ? questaoDoBanco(linha) : null;
  }

  async registrarResposta(resposta) {
    verificar(await this.cliente.from('respostas').insert({
      usuario_id: resposta.usuarioId,
      questao_id: resposta.questaoId,
      alternativa_id: resposta.alternativaId,
      correta: resposta.correta,
      respondida_em: resposta.respondidaEm.toISOString(),
    }));
    return resposta;
  }

  async listarRespostas(usuarioId) {
    const linhas = verificar(await this.cliente.from('respostas').select('*')
      .eq('usuario_id', usuarioId).order('respondida_em', { ascending: false }));
    return linhas.map((l) => new RespostaQuestao({
      usuarioId: l.usuario_id,
      questaoId: l.questao_id,
      alternativaId: l.alternativa_id,
      correta: l.correta,
      respondidaEm: new Date(l.respondida_em),
    }));
  }

  // RN-02: além da verificação na rota, a política de RLS só aceita inserção de ADMIN
  async incluirQuestoes(questoes) {
    verificar(await this.cliente.from('questoes').insert(questoes.map((q) => ({
      enunciado: q.enunciado,
      alternativas: q.alternativas.map(({ id, texto }) => ({ id, texto })),
      alternativa_correta: q.alternativaCorretaId,
      explicacao: q.explicacao,
      dificuldade: q.dificuldade,
      materia_id: q.materiaId,
      topico_id: q.topicoId || null,
    }))));
    return questoes.length;
  }
}

function perfilDoBanco(linha) {
  return new Usuario({
    id: linha.id,
    nome: linha.nome,
    email: null,
    papel: linha.papel,
    curso: linha.curso,
    avatarUrl: linha.avatar_url,
  });
}

class SupabaseRepositorioPerfis extends RepositorioPerfis {
  constructor(cliente) {
    super();
    this.cliente = cliente;
  }

  async obterPerfil(usuarioId) {
    const linha = verificar(await this.cliente.from('perfis').select('*').eq('id', usuarioId).maybeSingle());
    return linha ? perfilDoBanco(linha) : null;
  }

  // O gatilho do banco já cria o perfil no cadastro; isto cobre contas anteriores a ele
  async criarPerfil({ id, nome }) {
    verificar(await this.cliente.from('perfis').upsert({ id, nome }, { onConflict: 'id', ignoreDuplicates: true }));
    return this.obterPerfil(id);
  }

  async atualizarPerfil(usuarioId, { nome, curso, avatarUrl }) {
    const linha = verificar(await this.cliente.from('perfis')
      .update({ nome, curso: curso || null, avatar_url: avatarUrl || null })
      .eq('id', usuarioId).select().maybeSingle());
    return linha ? perfilDoBanco(linha) : null;
  }
}

function itemDoBanco(linha) {
  const base = { id: linha.id, nome: linha.nome, donoId: linha.dono_id, pastaId: linha.pasta_id };
  const ultimoAcessoEm = linha.ultimo_acesso_em ? new Date(linha.ultimo_acesso_em) : null;
  if (linha.tipo === 'PASTA') return new Pasta(base);
  if (linha.tipo === 'ARQUIVO') {
    const arquivo = new Arquivo({ ...base, tipoMime: linha.tipo_mime, tamanhoBytes: linha.tamanho_bytes, ultimoAcessoEm });
    arquivo.caminhoArquivo = linha.caminho_arquivo;
    return arquivo;
  }
  return new Anotacao({ ...base, conteudo: linha.conteudo || '', ultimoAcessoEm });
}

class SupabaseRepositorioMateriais extends RepositorioMateriais {
  constructor(cliente) {
    super();
    this.cliente = cliente;
  }

  tabela() {
    return this.cliente.from('itens_materiais');
  }

  async listarItens(donoId, pastaId = null) {
    let consulta = this.tabela().select('*').eq('dono_id', donoId);
    consulta = pastaId ? consulta.eq('pasta_id', pastaId) : consulta.is('pasta_id', null);
    const linhas = verificar(await consulta.order('tipo', { ascending: false }).order('nome'));
    return linhas.map(itemDoBanco);
  }

  async obterItem(donoId, id) {
    const linha = verificar(await this.tabela().select('*').eq('dono_id', donoId).eq('id', id).maybeSingle());
    return linha ? itemDoBanco(linha) : null;
  }

  async inserir(dados) {
    const linha = verificar(await this.tabela().insert(dados).select().single());
    return itemDoBanco(linha);
  }

  async criarPasta({ donoId, nome, pastaId = null }) {
    return this.inserir({ dono_id: donoId, nome, pasta_id: pastaId, tipo: 'PASTA' });
  }

  async criarAnotacao({ donoId, nome, conteudo = '', pastaId = null }) {
    return this.inserir({
      dono_id: donoId, nome, conteudo, pasta_id: pastaId, tipo: 'ANOTACAO',
      ultimo_acesso_em: new Date().toISOString(),
    });
  }

  async atualizarAnotacao(donoId, id, { nome, conteudo }) {
    const linha = verificar(await this.tabela()
      .update({ nome, conteudo, ultimo_acesso_em: new Date().toISOString() })
      .eq('dono_id', donoId).eq('id', id).eq('tipo', 'ANOTACAO').select().maybeSingle());
    return linha ? itemDoBanco(linha) : null;
  }

  // O arquivo vai para o Storage em <dono>/<id>; a política do bucket só deixa cada
  // usuário mexer na própria pasta (RN-04). O registro na tabela guarda o caminho.
  async salvarArquivo({ donoId, nome, tipoMime, tamanhoBytes, pastaId = null, conteudo }) {
    const id = randomUUID();
    const caminho = `${donoId}/${id}`;
    verificar(await this.cliente.storage.from(BUCKET_MATERIAIS).upload(caminho, conteudo, { contentType: tipoMime }));
    try {
      return await this.inserir({
        id, dono_id: donoId, nome, pasta_id: pastaId, tipo: 'ARQUIVO',
        tipo_mime: tipoMime, tamanho_bytes: tamanhoBytes, caminho_arquivo: caminho,
      });
    } catch (erro) {
      await this.cliente.storage.from(BUCKET_MATERIAIS).remove([caminho]);
      throw erro;
    }
  }

  async lerArquivo(donoId, id) {
    const arquivo = await this.obterItem(donoId, id);
    if (!(arquivo instanceof Arquivo)) return null;
    const blob = verificar(await this.cliente.storage.from(BUCKET_MATERIAIS).download(arquivo.caminhoArquivo));
    await this.registrarAcesso(donoId, id);
    return { arquivo, conteudo: Buffer.from(await blob.arrayBuffer()) };
  }

  async registrarAcesso(donoId, id) {
    const linha = verificar(await this.tabela().update({ ultimo_acesso_em: new Date().toISOString() })
      .eq('dono_id', donoId).eq('id', id).neq('tipo', 'PASTA').select().maybeSingle());
    return linha ? itemDoBanco(linha) : null;
  }

  // Apaga também o que estiver dentro da pasta: primeiro os arquivos do Storage,
  // depois as linhas (a chave estrangeira pasta_id remove os filhos em cascata).
  async removerItem(donoId, id) {
    const item = await this.obterItem(donoId, id);
    if (!item) return false;

    const caminhos = [];
    const pendentes = [item];
    while (pendentes.length) {
      const atual = pendentes.pop();
      if (atual instanceof Arquivo) caminhos.push(atual.caminhoArquivo);
      if (atual instanceof Pasta) pendentes.push(...await this.listarItens(donoId, atual.id));
    }
    if (caminhos.length) verificar(await this.cliente.storage.from(BUCKET_MATERIAIS).remove(caminhos));
    verificar(await this.tabela().delete().eq('dono_id', donoId).eq('id', id));
    return true;
  }

  async listarRecentes(donoId, limite = 5) {
    const linhas = verificar(await this.tabela().select('*').eq('dono_id', donoId)
      .not('ultimo_acesso_em', 'is', null).order('ultimo_acesso_em', { ascending: false }).limit(limite));
    return linhas.map(itemDoBanco);
  }
}

// Monta os três repositórios sobre um mesmo cliente (o do usuário da requisição)
function criarRepositoriosSupabase(cliente) {
  return {
    questoes: new SupabaseRepositorioQuestoes(cliente),
    perfis: new SupabaseRepositorioPerfis(cliente),
    materiais: new SupabaseRepositorioMateriais(cliente),
  };
}

module.exports = {
  criarRepositoriosSupabase,
  SupabaseRepositorioQuestoes,
  SupabaseRepositorioPerfis,
  SupabaseRepositorioMateriais,
};

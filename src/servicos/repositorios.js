// Interfaces de acesso aos dados de estudo — decisão DA-07 (docs/arquitetura/arquitetura.md).
// Seguem a mesma ideia de ServicoAutenticacao (padrão Adapter, PP-01): as rotas conhecem só
// estes métodos, que recebem e devolvem objetos do domínio (src/models/). Quem guarda os
// dados (Supabase ou memória, nos testes) fica escondido em um adaptador.
// Requisitos: RF-04 a RF-09, RF-11 | RNF-03, RNF-04 | Regras: RN-02, RN-04.

// As três classes abaixo são abstratas: só as subclasses (adaptadores) podem ser criadas.
function impedirInstancia(classe, alvo) {
  if (alvo === classe) throw new TypeError(`${classe.name} é abstrata; use um adaptador.`);
}

function naoImplementado(metodo) {
  throw new Error(`${metodo}() não implementado.`);
}

// RF-06, RF-07, RF-08, RF-09 e RF-04 (histórico de respostas)
class RepositorioQuestoes {
  constructor() { impedirInstancia(RepositorioQuestoes, new.target); }

  // Lista de Materia (com topicos) e, para cada matéria, quantas questões existem.
  // Devolve [{ materia, totalQuestoes }].
  async listarMaterias() { naoImplementado('listarMaterias'); }

  // RF-07: filtros combináveis { materiaId, topicoId, dificuldade, q }. Devolve [Questao].
  async listarQuestoes(filtros) { naoImplementado('listarQuestoes'); }

  // Devolve a Questao ou null.
  async obterQuestao(id) { naoImplementado('obterQuestao'); }

  // RF-09: grava uma RespostaQuestao já corrigida pelo domínio.
  async registrarResposta(resposta) { naoImplementado('registrarResposta'); }

  // RF-04 / RF-09: histórico de respostas do usuário, da mais recente para a mais antiga.
  async listarRespostas(usuarioId) { naoImplementado('listarRespostas'); }

  // RF-08 / RN-02: inclui questões já validadas pelo domínio. Devolve a quantidade incluída.
  async incluirQuestoes(questoes) { naoImplementado('incluirQuestoes'); }
}

// RF-05: perfil do usuário (nome, curso, avatar e papel)
class RepositorioPerfis {
  constructor() { impedirInstancia(RepositorioPerfis, new.target); }

  // Devolve um Usuario do domínio ou null quando o perfil ainda não existe.
  async obterPerfil(usuarioId) { naoImplementado('obterPerfil'); }

  // Cria o perfil no primeiro acesso, sempre com papel ESTUDANTE (RN-02).
  async criarPerfil(usuario) { naoImplementado('criarPerfil'); }

  // Atualiza só os campos editáveis pelo próprio usuário: { nome, curso, avatarUrl }.
  async atualizarPerfil(usuarioId, campos) { naoImplementado('atualizarPerfil'); }
}

// RF-11 / RNF-04 / RN-04: repositório pessoal de pastas, arquivos e anotações
class RepositorioMateriais {
  constructor() { impedirInstancia(RepositorioMateriais, new.target); }

  // Itens (Pasta, Arquivo, Anotacao) de uma pasta do usuário (pastaId null = raiz).
  async listarItens(donoId, pastaId) { naoImplementado('listarItens'); }

  // Item do usuário ou null. RN-04: item de outro usuário é tratado como inexistente.
  async obterItem(donoId, id) { naoImplementado('obterItem'); }

  async criarPasta({ donoId, nome, pastaId }) { naoImplementado('criarPasta'); }

  async criarAnotacao({ donoId, nome, conteudo, pastaId }) { naoImplementado('criarAnotacao'); }

  async atualizarAnotacao(donoId, id, { nome, conteudo }) { naoImplementado('atualizarAnotacao'); }

  // Guarda o conteúdo (Buffer) e o registro do Arquivo.
  async salvarArquivo({ donoId, nome, tipoMime, tamanhoBytes, pastaId, conteudo }) { naoImplementado('salvarArquivo'); }

  // Devolve { arquivo, conteudo } e marca o último acesso (RF-04: materiais recentes).
  async lerArquivo(donoId, id) { naoImplementado('lerArquivo'); }

  // Marca o último acesso de uma anotação aberta (RF-04).
  async registrarAcesso(donoId, id) { naoImplementado('registrarAcesso'); }

  // Remove o item (e, se for pasta, o que estiver dentro).
  async removerItem(donoId, id) { naoImplementado('removerItem'); }

  // RF-04: arquivos e anotações acessados por último.
  async listarRecentes(donoId, limite) { naoImplementado('listarRecentes'); }
}

module.exports = { RepositorioQuestoes, RepositorioPerfis, RepositorioMateriais };

// Apoio aos testes das rotas privadas (Sprint final): sobe a aplicação com um serviço de
// autenticação falso, uma IA falsa e repositórios em memória, sem rede nem banco.
// Não termina em .test.js, então não é executado sozinho pelo `npm test`.
const path = require('node:path');

const src = path.join(__dirname, '..', '..', 'src');
const app = require(path.join(src, 'server.js'));
const {
  ServicoAutenticacao,
  MOTIVOS_FALHA_AUTENTICACAO: MOTIVOS,
} = require(path.join(src, 'servicos', 'servico-autenticacao.js'));
const {
  RepositorioQuestoesEmMemoria,
  RepositorioPerfisEmMemoria,
  RepositorioMateriaisEmMemoria,
} = require(path.join(src, 'servicos', 'repositorios-memoria.js'));
const { ServicoIA, MOTIVOS_FALHA_IA } = require(path.join(src, 'servicos', 'servico-ia.js'));

const ANA = { id: 'u-ana', email: 'ana@estudante.ufla.br', nome: 'Ana Souza', senha: 'senhaSegura1', token: 'token-ana' };
const BRUNO = { id: 'u-bruno', email: 'bruno@estudante.ufla.br', nome: 'Bruno Lima', senha: 'outraSenha2', token: 'token-bruno' };
const ADMIN = { id: 'u-admin', email: 'monitor@ufla.br', nome: 'Monitora', senha: 'senhaAdmin3', token: 'token-admin' };

// Contas fixas; cada uma tem um token de acesso válido. Guarda as chamadas para conferência.
class ServicoAutenticacaoFalso extends ServicoAutenticacao {
  constructor(contas = [ANA, BRUNO, ADMIN]) {
    super();
    this.contas = contas.map((c) => ({ ...c }));
    this.chamadas = [];
    this.indisponivel = false;
  }

  usuarioPublico(conta) {
    return { id: conta.id, email: conta.email, nome: conta.nome };
  }

  async entrar({ email, senha }) {
    this.chamadas.push(['entrar', email]);
    if (this.indisponivel) return { sucesso: false, motivo: MOTIVOS.ERRO_SERVICO, detalhe: '' };
    const conta = this.contas.find((c) => c.email === email && c.senha === senha);
    if (!conta) return { sucesso: false, motivo: MOTIVOS.CREDENCIAIS_INVALIDAS, detalhe: '' };
    return {
      sucesso: true,
      sessao: { tokenAcesso: conta.token, tokenRenovacao: `renovacao-${conta.id}`, expiraEm: 0 },
      usuario: this.usuarioPublico(conta),
    };
  }

  async obterUsuario(tokenAcesso) {
    this.chamadas.push(['obterUsuario', tokenAcesso]);
    if (this.indisponivel) return { sucesso: false, motivo: MOTIVOS.ERRO_SERVICO, detalhe: '' };
    const conta = this.contas.find((c) => c.token === tokenAcesso);
    if (!conta) return { sucesso: false, motivo: MOTIVOS.TOKEN_INVALIDO, detalhe: '' };
    return { sucesso: true, usuario: this.usuarioPublico(conta) };
  }

  async renovarSessao(tokenRenovacao) {
    this.chamadas.push(['renovarSessao', tokenRenovacao]);
    const conta = this.contas.find((c) => `renovacao-${c.id}` === tokenRenovacao);
    if (!conta) return { sucesso: false, motivo: MOTIVOS.TOKEN_INVALIDO, detalhe: '' };
    return { sucesso: true, sessao: { tokenAcesso: conta.token, tokenRenovacao, expiraEm: 0 } };
  }

  async sair({ tokenAcesso }) {
    this.chamadas.push(['sair', tokenAcesso]);
    return { sucesso: true };
  }

  async redefinirSenha({ tokenAcesso, novaSenha }) {
    this.chamadas.push(['redefinirSenha', tokenAcesso]);
    const conta = this.contas.find((c) => c.token === tokenAcesso);
    if (!conta) return { sucesso: false, motivo: MOTIVOS.TOKEN_INVALIDO, detalhe: '' };
    conta.senha = novaSenha;
    return { sucesso: true };
  }
}

// IA falsa (RF-10): responde sempre o mesmo texto ou a falha configurada, e guarda o que
// recebeu, para os testes conferirem as instruções e o histórico enviados ao provedor.
class ServicoIAFalso extends ServicoIA {
  constructor() {
    super();
    this.chamadas = [];
    this.falha = null; // ex.: MOTIVOS_FALHA_IA.INDISPONIVEL
  }

  async responder({ instrucoes, historico }) {
    this.chamadas.push({ instrucoes, historico });
    if (this.falha) return { sucesso: false, motivo: this.falha, detalhe: 'falha simulada' };
    return { sucesso: true, texto: `Resposta da IA para: ${historico[historico.length - 1].conteudo}` };
  }
}

// Duas matérias e três questões de exemplo (o conteúdo real fica em src/banco/dados-iniciais.sql)
function dadosDeExemplo() {
  return {
    materias: [
      {
        id: 'aed', nome: 'Algoritmos e Estruturas de Dados', descricao: 'Ordenação, grafos e complexidade.',
        topicos: [{ id: 'aed-ordenacao', nome: 'Ordenação', materiaId: 'aed' }, { id: 'aed-grafos', nome: 'Grafos', materiaId: 'aed' }],
      },
      {
        id: 'bd', nome: 'Banco de Dados', descricao: 'Modelagem e SQL.',
        topicos: [{ id: 'bd-sql', nome: 'SQL', materiaId: 'bd' }],
      },
    ],
    questoes: [
      {
        id: 'q1', materiaId: 'aed', topicoId: 'aed-ordenacao', dificuldade: 'FACIL',
        enunciado: 'Qual a complexidade do merge sort no pior caso?',
        alternativas: [{ id: 'a', texto: 'O(n)' }, { id: 'b', texto: 'O(n log n)' }, { id: 'c', texto: 'O(n²)' }],
        alternativaCorretaId: 'b', explicacao: 'O merge sort sempre divide ao meio e intercala em tempo linear.',
      },
      {
        id: 'q2', materiaId: 'aed', topicoId: 'aed-grafos', dificuldade: 'DIFICIL',
        enunciado: 'Qual algoritmo encontra caminhos mínimos com pesos negativos?',
        alternativas: [{ id: 'a', texto: 'Dijkstra' }, { id: 'b', texto: 'Bellman-Ford' }],
        alternativaCorretaId: 'b', explicacao: 'Bellman-Ford aceita pesos negativos e detecta ciclos negativos.',
      },
      {
        id: 'q3', materiaId: 'bd', topicoId: 'bd-sql', dificuldade: 'MEDIA',
        enunciado: 'Qual cláusula combina linhas de duas tabelas? (JOIN)',
        alternativas: [{ id: 'a', texto: 'JOIN' }, { id: 'b', texto: 'GROUP BY' }],
        alternativaCorretaId: 'a', explicacao: 'JOIN combina linhas pelas colunas relacionadas.',
      },
    ],
  };
}

function criarRepositorios({ perfis } = {}) {
  return {
    questoes: new RepositorioQuestoesEmMemoria(dadosDeExemplo()),
    perfis: new RepositorioPerfisEmMemoria(perfis || [
      { id: ADMIN.id, nome: ADMIN.nome, email: ADMIN.email, papel: 'ADMIN' },
    ]),
    materiais: new RepositorioMateriaisEmMemoria(),
  };
}

// Sobe a aplicação numa porta livre com dependências falsas e devolve um cliente HTTP simples
function iniciar() {
  const servico = new ServicoAutenticacaoFalso();
  const repositorios = criarRepositorios();
  const ia = new ServicoIAFalso();
  app.locals.servicoAutenticacao = servico;
  app.locals.repositorios = repositorios;
  app.locals.servicoIA = ia;
  const server = app.listen(0);
  // Evita que o servidor feche uma conexão ociosa no instante em que o fetch a reaproveita
  // (ECONNRESET intermitente em máquinas lentas)
  server.keepAliveTimeout = 60000;
  const base = `http://127.0.0.1:${server.address().port}`;

  async function requisitar(metodo, rota, { token, corpo, cabecalhos = {} } = {}) {
    const headers = { ...cabecalhos };
    if (token) headers.Authorization = `Bearer ${token}`;
    let body;
    if (Buffer.isBuffer(corpo)) body = corpo;
    else if (corpo !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(corpo);
    }
    const resp = await fetch(`${base}${rota}`, { method: metodo, headers, body });
    const tipo = resp.headers.get('content-type') || '';
    const dados = tipo.includes('application/json') ? await resp.json() : Buffer.from(await resp.arrayBuffer());
    return { status: resp.status, dados, headers: resp.headers };
  }

  return {
    app, server, base, servico, repositorios, ia, requisitar,
    fechar() {
      delete app.locals.servicoAutenticacao;
      delete app.locals.repositorios;
      delete app.locals.servicoIA;
      server.close();
    },
  };
}

module.exports = {
  iniciar, ServicoAutenticacaoFalso, ServicoIAFalso, criarRepositorios, dadosDeExemplo, ANA, BRUNO, ADMIN, MOTIVOS, MOTIVOS_FALHA_IA,
};

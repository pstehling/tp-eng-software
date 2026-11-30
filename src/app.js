// Montagem da aplicação (raiz de composição) — docs/arquitetura/arquitetura.md, seção 3.
// É o único arquivo que conhece todas as camadas: cria os serviços externos a partir da
// configuração, entrega-os às rotas e registra o frontend estático e o tratamento de erros.
const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const config = require('./config');
const { AdaptadorSupabaseAuth } = require('./servicos/adaptador-supabase-auth');
const { criarRepositoriosSupabase } = require('./servicos/adaptador-supabase-dados');
const { AdaptadorGemini } = require('./servicos/adaptador-gemini');
const { criarRotasStatus } = require('./rotas/status');
const { criarRotasAutenticacao } = require('./rotas/autenticacao');
const { criarMiddlewareAutenticacao } = require('./rotas/autenticar');
const { criarRotasInicio } = require('./rotas/inicio');
const { criarRotasQuestoes } = require('./rotas/questoes');
const { criarRotasPerfil } = require('./rotas/perfil');
const { criarRotasMateriais } = require('./rotas/materiais');
const { criarRotasChat } = require('./rotas/chat');

const app = express();

// Limite acima do padrão (100 kB) para caber uma anotação longa (RF-11)
app.use(express.json({ limit: '1mb' }));

// Frontend (camada de interface): páginas estáticas servidas pela mesma origem da API (DA-02)
app.use(express.static(path.join(__dirname, 'public')));

// O cliente do Supabase é criado sob demanda, para que a aplicação (e os testes)
// possam subir mesmo sem o .env configurado. Nos testes, um cliente falso pode ser
// injetado em app.locals.supabase.
let supabaseCliente = null;

// Para ambientes Node.js < 22 sem WebSocket nativo (ex.: Node 20 no CI),
// fornecemos um transporte seguro para o Realtime, que a aplicação não utiliza.
// O servidor também não guarda nem renova sessões sozinho: elas pertencem ao navegador.
function opcoesDoCliente(extras = {}) {
  return {
    ...(typeof WebSocket === 'undefined' ? { realtime: { transport: class StubWebSocket {} } } : {}),
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...extras,
  };
}

function supabaseConfigurado() {
  return Boolean(config.supabase.url && config.supabase.chaveAnonima);
}

function obterSupabase() {
  if (app.locals.supabase) return app.locals.supabase;
  if (supabaseCliente) return supabaseCliente;
  if (!supabaseConfigurado()) return null;
  supabaseCliente = createClient(config.supabase.url, config.supabase.chaveAnonima, opcoesDoCliente());
  return supabaseCliente;
}

// Cliente novo, sem estado compartilhado. Com tokenAcesso, toda consulta vai ao banco em nome
// desse usuário, e as políticas de RLS do src/banco/esquema.sql valem para ela (RN-04).
function criarClienteSupabase(tokenAcesso = null) {
  if (app.locals.supabase) return app.locals.supabase;
  if (!supabaseConfigurado()) return null;
  const extras = tokenAcesso ? { global: { headers: { Authorization: `Bearer ${tokenAcesso}` } } } : {};
  return createClient(config.supabase.url, config.supabase.chaveAnonima, opcoesDoCliente(extras));
}

// Padrão Adapter (docs/padroes/padroes-de-projeto.md, PP-01): as rotas dependem apenas
// da interface ServicoAutenticacao. Qualquer implementação dela pode ser injetada em
// app.locals.servicoAutenticacao; sem injeção, o Supabase é adaptado a essa interface.
function obterServicoAutenticacao() {
  if (app.locals.servicoAutenticacao) return app.locals.servicoAutenticacao;
  const supabase = obterSupabase();
  return supabase ? new AdaptadorSupabaseAuth(supabase, { criarClienteIsolado: () => criarClienteSupabase() }) : null;
}

// DA-07: as rotas de dados dependem só das interfaces de servicos/repositorios.js.
// Nos testes, app.locals.repositorios traz implementações em memória; sem injeção, cada
// requisição recebe repositórios do Supabase ligados ao token do usuário autenticado.
function obterRepositorios(usuario) {
  if (app.locals.repositorios) return app.locals.repositorios;
  const cliente = criarClienteSupabase(usuario?.tokenAcesso);
  return cliente ? criarRepositoriosSupabase(cliente) : null;
}

// RF-10 / RN-05 / DA-10: o chat depende só da interface ServicoIA. Nos testes,
// app.locals.servicoIA traz uma IA falsa (ou null, para simular "não configurado"), e
// nenhum teste chega a usar a chave real. Sem injeção, o Gemini é adaptado à interface.
let servicoIA = null;
function obterServicoIA() {
  if ('servicoIA' in app.locals) return app.locals.servicoIA;
  if (!servicoIA && config.ia.chaveApi) {
    servicoIA = new AdaptadorGemini({ chaveApi: config.ia.chaveApi, modelos: config.ia.modelos });
  }
  return servicoIA;
}

// T-08 / RNF-02: middleware que exige um JWT válido nas rotas privadas
const autenticar = criarMiddlewareAutenticacao({ obterServicoAutenticacao });

// API HTTP (camada de apresentação): cada grupo de rotas recebe apenas o que usa
app.use('/api', criarRotasStatus({ obterServicoAutenticacao, obterServicoIA }));
app.use('/api', criarRotasAutenticacao({ obterServicoAutenticacao, urlAplicacao: config.urlAplicacao }));
app.use('/api', criarRotasInicio({ autenticar, obterRepositorios }));
app.use('/api', criarRotasQuestoes({ autenticar, obterRepositorios }));
app.use('/api', criarRotasPerfil({ autenticar, obterServicoAutenticacao, obterRepositorios }));
app.use('/api', criarRotasMateriais({ autenticar, obterRepositorios }));
app.use('/api', criarRotasChat({ autenticar, obterRepositorios, obterServicoIA }));

// Rotas da API inexistentes respondem JSON, e não a página HTML padrão do Express (DA-05)
app.use('/api', (req, res) => {
  res.status(404).json({ sucesso: false, erro: 'Rota não encontrada.' });
});

// Tratamento centralizado de erros inesperados (DA-05): o detalhe fica no log do
// servidor e o cliente recebe uma mensagem genérica, sem rastro interno.
// eslint-disable-next-line no-unused-vars
app.use((erro, req, res, next) => {
  // Corpo acima do limite (ex.: upload maior que 50 MB sem Content-Length, RNF-04)
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ sucesso: false, erro: 'O arquivo excede o limite de 50 MB.' });
  }
  // JSON malformado enviado pelo cliente
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ sucesso: false, erro: 'Requisição com JSON inválido.' });
  }
  console.error(erro);
  res.status(500).json({ sucesso: false, erro: 'Erro interno no servidor. Tente novamente.' });
});

module.exports = app;

# Código-fonte da aplicação

Aplicação web do **While(estuda)**: servidor **Node.js + Express** que serve as páginas
estáticas de `public/` e expõe a API em `/api`, integrada ao **Supabase** (Auth, PostgreSQL e Storage) e ao **Google Gemini** (chat com IA, RF-10).

## Pré-requisitos

- Node.js 20 ou superior
- npm
- Um projeto no [Supabase](https://supabase.com), com os scripts de `banco/` executados (ver abaixo)

## Instalação e execução

```bash
cd src
npm install
cp .env.example .env
npm start
```

Depois acesse `http://localhost:3000`.

### Preparar o banco (uma vez por projeto Supabase)

1. No painel do Supabase, abra **SQL Editor**.
2. Cole e rode [`banco/esquema.sql`](banco/esquema.sql): cria as tabelas, as políticas de acesso (RLS), o gatilho que cria o perfil no cadastro e o bucket `materiais` (50 MB, PDF/PNG/JPG/TXT).
3. Cole e rode [`banco/dados-iniciais.sql`](banco/dados-iniciais.sql): 5 matérias, 10 tópicos e 30 questões.
4. (Opcional, RF-08) Para importar questões em `/admin.html`, torne um usuário administrador com o `update` comentado no fim do `esquema.sql`. O arquivo [`banco/exemplo-importacao.json`](banco/exemplo-importacao.json) serve de exemplo.

Os dois scripts podem ser executados de novo sem erro.

Para reiniciar automaticamente durante o desenvolvimento:

```bash
npm run dev
```

## Variáveis de ambiente (`.env`)

| Variável | Obrigatória | Descrição |
|---|---|---|
| `SUPABASE_URL` | Sim | URL do projeto Supabase (Settings > API). |
| `SUPABASE_ANON_KEY` | Sim | Chave pública (anon) do projeto Supabase. |
| `PORT` | Não | Porta do servidor (padrão `3000`). |
| `APP_URL` | Não | Endereço público da aplicação, usado nos links enviados por e-mail (padrão `http://localhost:3000`). |
| `DOMINIOS_INSTITUCIONAIS` | Não | Domínios aceitos no cadastro (RN-01), separados por vírgula. Padrão: `ufla.br,estudante.ufla.br`. |
| `GEMINI_API_KEY` | Sim, para o chat | Chave da API do Google Gemini (RF-10). Fica só no servidor (RN-05); sem ela, só `POST /api/chat` responde `503`. |
| `GEMINI_MODELOS` | Não | Modelos do Gemini tentados em ordem, separados por vírgula. Padrão: `gemini-3.5-flash-lite,gemini-3.1-flash-lite`. |

> O arquivo `.env` **não deve ser versionado** (já está no `.gitignore`). Sem ele, as páginas
> abrem normalmente, mas os endpoints de autenticação e de dados respondem `503`.
>
> No painel do Supabase, em Authentication > URL Configuration, cadastre
> `http://localhost:3000/login/index.html` e `http://localhost:3000/recuperar-senha/index.html`
> como URLs de redirecionamento permitidas.

## Estrutura

```text
src/
├── server.js              # ponto de entrada: só inicia o servidor HTTP
├── app.js                 # montagem da aplicação: estáticos, rotas, serviços externos, 404 e erros
├── config.js              # leitura das variáveis de ambiente (.env)
├── rotas/                 # camada de apresentação da API (ver docs/arquitetura/arquitetura.md)
│   ├── status.js          # GET /api/status
│   ├── autenticacao.js    # cadastro, login, sessão, logout, recuperação de senha — RF-01..RF-03
│   ├── autenticar.js      # middleware que exige JWT nas rotas privadas — RNF-02 (T-08)
│   ├── inicio.js          # tela inicial: progresso e materiais recentes — RF-04
│   ├── questoes.js        # matérias, banco de questões, respostas, importação — RF-06..RF-09
│   ├── perfil.js          # perfil e troca de senha — RF-05
│   ├── materiais.js       # pastas, anotações e arquivos — RF-11, RNF-04
│   └── chat.js            # chat com IA, com o contexto da questão ou matéria — RF-10, RN-05
├── models/                # modelos de domínio (ver docs/modelagem/modelagem.md)
│   ├── usuario.js         # Usuario, TokenVerificacao — RF-01, RF-02, RF-03, RN-01..RN-03
│   ├── questao.js         # Materia, Topico, Questao, Alternativa, RespostaQuestao — RF-04, RF-06..RF-09
│   ├── conversa.js        # ConversaIA, MensagemIA, instrucoesDoTutor — RF-10, RN-05
│   ├── materiais.js       # ItemDoRepositorio, Pasta, Arquivo, Anotacao, validarUpload — RF-11, RNF-04, RN-04
│   └── index.js
├── servicos/              # padrão Adapter (ver docs/padroes/padroes-de-projeto.md, PP-01)
│   ├── servico-autenticacao.js     # ServicoAutenticacao: interface usada pelas rotas — RF-01..RF-03, RN-03
│   ├── adaptador-supabase-auth.js  # AdaptadorSupabaseAuth: único arquivo que conhece o Supabase Auth
│   ├── repositorios.js             # interfaces de dados: questões, perfis e materiais (DA-07)
│   ├── adaptador-supabase-dados.js # implementação no PostgreSQL e no Storage do Supabase
│   ├── repositorios-memoria.js     # implementação em memória, usada pelos testes
│   ├── servico-ia.js               # ServicoIA: interface do chat com IA — RF-10
│   └── adaptador-gemini.js         # AdaptadorGemini: único arquivo que conhece a API do Gemini (DA-10)
├── banco/                 # esquema.sql, dados-iniciais.sql e exemplo-importacao.json
├── package.json
└── public/                # frontend estático servido pelo Express
    ├── index.html         # página pública
    ├── inicio.html        # RF-04
    ├── perfil.html        # RF-05
    ├── materias.html      # RF-06
    ├── questoes.html      # RF-07
    ├── admin.html         # RF-08
    ├── questao.html       # RF-09
    ├── materiais.html     # RF-11
    ├── chat.html          # RF-10
    ├── js/                # sessao.js (JWT e chamadas à API) e scripts das páginas
    ├── cadastro/          # RF-01
    ├── login/             # RF-02
    ├── recuperar-senha/   # RF-03
    ├── style.css
    └── script.js
```

## Endpoints

| Método e rota | Requisito | Descrição |
|---|---|---|
| `GET /api/status` | — | Verifica se a aplicação está em execução. |
| `POST /api/cadastro` | RF-01, RN-01 | Valida os dados com `Usuario.validarCadastro()` e cria a conta no Supabase (pendente de verificação). |
| `POST /api/login` | RF-02, RN-03 | Autentica; conta não verificada recebe `403` e credenciais inválidas recebem `401` genérico. |
| `POST /api/recuperar-senha` | RF-03 | Envia o link de redefinição de senha por e-mail. |
| `POST /api/salvar-nova-senha` | RF-03 | Valida a nova senha e a grava usando o token do link. |
| `POST /api/sessao/renovar`, `POST /api/logout` | RF-02 | Renova a sessão com o token de renovação; encerra a sessão. |
| `GET /api/inicio` | RF-04 | Progresso geral e por matéria, materiais recentes. **Rota privada.** |
| `GET /api/materias`, `GET /api/questoes`, `GET /api/questoes/:id` | RF-06, RF-07, RF-09 | Matérias, busca com filtros e questão (sem gabarito). **Privadas.** |
| `POST /api/questoes/:id/respostas` | RF-09 | Corrige e grava no histórico. **Privada.** |
| `POST /api/admin/questoes` | RF-08, RN-02 | Importa questões em lote (só ADMIN). **Privada.** |
| `GET`/`PUT /api/perfil`, `POST /api/perfil/senha` | RF-05 | Perfil e troca de senha. **Privadas.** |
| `/api/materiais...` | RF-11, RNF-04 | Pastas, anotações, upload e download de arquivos. **Privadas.** |
| `POST /api/chat` | RF-10, RN-05 | Envia a pergunta (com o histórico e, opcionalmente, a questão ou matéria) ao Gemini e devolve a resposta. **Privada.** |

As rotas privadas exigem o cabeçalho `Authorization: Bearer <token>` e respondem `401` sem ele. Contrato completo em [`docs/arquitetura/arquitetura.md`](../docs/arquitetura/arquitetura.md), seção 4.2.

## Testes

```bash
cd src
npm test
```

Ver [`tests/README.md`](../tests/README.md).

# Arquitetura de software

> **Artefato central da Sprint 6.** A arquitetura descreve a organização global da aplicação, as responsabilidades das partes e suas interações.
>
> **Última atualização:** entrega final — 30/11/2026 (chat com IA, DA-10). Base conceitual: *Engenharia de Software Moderna*, cap. 7 (Valente), e slides do cap. 7 da disciplina. Os diagramas representam o código da branch `sprint-06`; elementos ainda não implementados aparecem como **planejado**, com linha tracejada.

## 1. Visão geral

### 1.1 O que entra nesta arquitetura

O cap. 7 apresenta duas formas complementares de definir arquitetura: (1) o **projeto em alto nível**, com unidades maiores que classes (camadas, pacotes, serviços); e (2) o conjunto das **decisões importantes e difíceis de reverter**. Este documento cobre as duas e registra só o que é relevante para os objetivos do While(estuda).

| "Caro mudar depois" — tratado aqui como arquitetura | "Barato mudar" — fica no código e em `decisoes-de-projeto.md` |
|---|---|
| Linguagem e plataforma do servidor (JavaScript, Node.js + Express) | Nomes de funções e variáveis |
| Onde ficam contas e senhas (Supabase Auth) e onde ficarão questões e materiais (PostgreSQL e Storage do Supabase, DA-07, implementado na entrega final) | Algoritmo de uma validação (ex.: regra de senha em `Usuario`) |
| Monolito ou serviços separados (DA-01) | Texto das mensagens de erro |
| Divisão em camadas e quem pode depender de quem (seção 3.2) | Layout e cores das páginas |
| Formato da comunicação entre navegador e servidor (API HTTP/JSON, seção 4.2) | Organização interna de uma rota |

### 1.2 Estilo arquitetural

**Cliente/servidor em três camadas**, com o servidor implementado como um **monolito organizado internamente no estilo MVC Web**.

| Camada (cap. 7, "três camadas") | No While(estuda) | Onde está |
|---|---|---|
| **Interface com o usuário** — roda no cliente | Páginas HTML/CSS/JS no navegador; enviam requisições e mostram as respostas | [`src/public/`](../../src/public/) |
| **Lógica de negócio** — servidor de aplicação | Processo Node.js: controladoras (rotas), modelo (regras de domínio) e serviços | [`src/rotas/`](../../src/rotas/), [`src/models/`](../../src/models/), [`src/servicos/`](../../src/servicos/), montados em [`src/app.js`](../../src/app.js) |
| **Dados** — à parte | Supabase Auth (contas, hash de senha, sessão, e-mails); questões, respostas, perfis e materiais no PostgreSQL e no Storage do Supabase (DA-07) | Serviço externo, acessado por [`adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js) e [`adaptador-supabase-dados.js`](../../src/servicos/adaptador-supabase-dados.js); esquema em [`src/banco/`](../../src/banco/) |

Na analogia do restaurante usada em aula: o navegador é o cliente no salão, o servidor é a cozinha e o Supabase é a despensa. **O cliente nunca entra na despensa: fala só com o garçom.** No código, isso significa que nenhum arquivo de `src/public/` acessa o Supabase. As páginas só chamam `/api/...`, e essa regra é verificada por teste (seção 3.2).

Dentro do servidor, a organização segue o **MVC na Web**, em que a controladora trata **requisições**, e não cliques:

| Papel MVC | No servidor | Responsabilidade |
|---|---|---|
| Controladora | [`src/rotas/`](../../src/rotas/): `autenticacao.js`, `status.js`, `inicio.js`, `questoes.js`, `perfil.js`, `materiais.js` e o middleware `autenticar.js` | Recebe a requisição, aciona o modelo e os serviços e escolhe o status e a mensagem |
| Modelo | [`src/models/`](../../src/models/) (regras) e [`src/servicos/`](../../src/servicos/) (interfaces e adaptadores de acesso aos dados externos) | Regras de negócio (RN-01 a RN-05) sem nada de tela ou HTTP; por isso é testado sem subir o servidor |
| Visão | Páginas de [`src/public/`](../../src/public/) | Apresentam ao usuário o JSON devolvido pela controladora |

Diferença em relação ao MVC Web clássico (Rails, Django, Spring): aqui a visão **não é montada no servidor**. O servidor devolve JSON, e a página, já carregada no navegador, mostra o resultado com JavaScript. As páginas usam `fetch` assíncrono, como nas SPAs, mas cada tela continua sendo um arquivo HTML separado (DA-02).

### 1.3 Justificativa

- **As quatro vantagens de camadas citadas no cap. 7 aparecem no projeto:**
  - **Divide a complexidade:** cada camada tem um motivo próprio para mudar — layout em `public/`, contrato HTTP em `rotas/`, regra de negócio em `models/`, fornecedor em `servicos/`.
  - **Disciplina as dependências:** quem pode depender de quem está na seção 3.2 e é **verificado automaticamente**.
  - **Troca uma camada:** na Sprint 5, o defeito do cadastro com e-mail repetido foi corrigido só na camada de dados (adaptador), sem tocar em rotas nem telas ([padrões de projeto, 6.1](../padroes/padroes-de-projeto.md)). Trocar as páginas por uma SPA também não exigiria mudar o servidor (seção 4.2).
  - **Reúso:** as rotas de autenticação funcionam em outro app Express, recebendo o serviço por parâmetro (teste em [`tests/arquitetura.test.js`](../../tests/arquitetura.test.js)).
- **Cliente/servidor é o indicado quando** (cap. 7) os dados ficam num lugar só, muitos usuários acessam o mesmo recurso e é preciso controlar o acesso (login e permissões). As três condições valem aqui: o banco de questões é compartilhado, os materiais são de cada usuário (RN-04) e há autenticação (RF-01 a RF-03).
- **Por que monolito, e por que organizado.** No debate Tanenbaum × Torvalds, Ken Thompson resume: o monolítico "é mais fácil de fazer… e de virar bagunça". O grupo fica com o lado "mais fácil de fazer" (um processo, um deploy, ver DA-01) e combate o lado "virar bagunça" com camadas e testes de fronteira (DA-06). Até a Sprint 5, o `server.js` misturava configuração, acesso ao Supabase, rotas e inicialização no mesmo arquivo, o mesmo problema do slide "tudo misturado no clique do botão".

---

## 2. Diagrama de contexto

Mostra a aplicação como uma caixa única, as pessoas que a usam e os sistemas externos com que ela se comunica.

```mermaid
flowchart LR
    E(["Estudante<br/>(usuário comum)"])
    A(["Administrador<br/>(RN-02)"])
    W["<b>While(estuda)</b><br/>aplicação web<br/>Node.js + Express"]
    AUTH["Supabase Auth<br/>contas, hash de senha,<br/>sessão JWT e e-mails"]
    DB[("Supabase PostgreSQL + Storage<br/>questões, respostas,<br/>perfis e materiais (DA-07)")]
    IA["Google Gemini<br/>provedor de IA, RF-10<br/>(DA-10)"]
    MAIL["Caixa de e-mail<br/>do estudante"]

    E -- "navegador, HTTPS" --> W
    A -- "importar questões (RF-08)" --> W
    W -- "HTTPS (SDK supabase-js)" --> AUTH
    AUTH -- "link de confirmação<br/>e de redefinição de senha" --> MAIL
    MAIL -- "estudante abre o link" --> W
    W -- "HTTPS, com o JWT do usuário" --> DB
    W -- "HTTPS, chave só no backend (RN-05)" --> IA
```

**Descrição:**

- **Estudante:** usa a aplicação pelo navegador: cadastro, confirmação de e-mail, login e logout, recuperação de senha (RF-01 a RF-03), tela inicial com progresso (RF-04), perfil (RF-05), matérias e banco de questões com correção (RF-06, RF-07, RF-09) materiais próprios (RF-11) e chat com IA sobre uma questão ou matéria (RF-10).
- **Administrador:** perfil da RN-02 que povoa o banco de questões (RF-08) importando um arquivo JSON em `/admin.html`. O papel `ADMIN` é atribuído direto no banco (seção 8.3) e conferido duas vezes: na rota (`Usuario.podeEditarBancoDeQuestoes()`) e na política de RLS.
- **Supabase Auth (implementado):** guarda as contas, gera o hash das senhas, emite a sessão e envia os e-mails de confirmação e de redefinição. É acessado **somente pelo servidor**.
- **Banco de dados:** questões, respostas, perfis e materiais ficam no PostgreSQL e no Storage do próprio Supabase (DA-07, implementada na entrega final). O servidor acessa com o JWT do usuário, e as políticas de RLS do banco garantem a privacidade (RN-04).
- **Provedor de IA (Google Gemini, implementado em 30/11):** responde às dúvidas do chat (RF-10). É chamado **somente pelo servidor**, com a chave guardada no `.env` (RN-05), por meio de um adaptador (DA-10). Se ele falhar, só o chat fica indisponível (seção 6).

---

## 3. Diagrama de contêineres e componentes

### 3.1 Componentes

Abre a caixa "While(estuda)" do diagrama anterior. Cada componente aponta para um arquivo ou diretório real (seção 10).

```mermaid
flowchart TB
    subgraph CLI["Camada de interface — navegador (cliente)"]
        UI["Visão: páginas estáticas<br/>src/public/<br/>HTML + CSS + JavaScript"]
        SES["js/sessao.js<br/>guarda o JWT e chama a API"]
    end

    subgraph SRV["Camada de lógica de negócio — processo Node.js (servidor)"]
        direction TB
        ENT["server.js<br/>ponto de entrada"]
        APP["app.js<br/>raiz de composição:<br/>estáticos, /api, 404, erros"]
        CFG["config.js<br/>variáveis de ambiente"]

        subgraph CTRL["Controladoras (MVC Web)"]
            MID["rotas/autenticar.js<br/>middleware JWT (T-08)"]
            RST["rotas/status.js"]
            RAU["rotas/autenticacao.js<br/>cadastro, login, sessão,<br/>logout, senha"]
            RDT["rotas/inicio.js, questoes.js,<br/>perfil.js, materiais.js<br/>(rotas privadas)"]
            RCH["rotas/chat.js<br/>chat com IA (RF-10)"]
        end

        subgraph MOD["Modelo"]
            DOM["models/<br/>Usuario, Questao, ConversaIA,<br/>ItemDoRepositorio, validarUpload"]
            IFACE["servicos/servico-autenticacao.js<br/>interface ServicoAutenticacao"]
            IREP["servicos/repositorios.js<br/>RepositorioQuestoes, Perfis, Materiais"]
            ADP["servicos/adaptador-supabase-auth.js"]
            ADD["servicos/adaptador-supabase-dados.js"]
            IIA["servicos/servico-ia.js<br/>interface ServicoIA"]
            ADG["servicos/adaptador-gemini.js"]
        end
    end

    subgraph DADOS["Camada de dados — serviço externo (Supabase)"]
        AUTH["Supabase Auth"]
        PG[("PostgreSQL com RLS<br/>src/banco/esquema.sql")]
        ST[("Storage<br/>bucket materiais")]
    end

    GEM["Google Gemini<br/>(serviço externo de IA)"]

    UI --> SES
    UI -- "HTTP GET (páginas)" --> APP
    SES -- "HTTP JSON + Authorization: Bearer" --> RAU
    SES -- "HTTP JSON + Authorization: Bearer" --> MID
    MID -- "token válido" --> RDT
    MID -- "token válido" --> RCH
    ENT --> APP
    APP --> CFG
    APP -- "monta e injeta" --> RST
    APP -- "monta e injeta" --> RAU
    APP -- "monta e injeta" --> RDT
    APP -- "monta e injeta" --> RCH
    APP -- "cria com a chave do .env" --> ADG
    APP -- "cria" --> ADP
    APP -- "cria por requisição,<br/>com o token do usuário" --> ADD
    RAU -- "valida entrada" --> DOM
    RDT -- "regras" --> DOM
    RAU -- "usa somente a interface" --> IFACE
    MID -- "obterUsuario(token)" --> IFACE
    RDT -- "usa somente as interfaces" --> IREP
    RCH -- "contexto e regras" --> DOM
    RCH -- "contexto da questão" --> IREP
    RCH -- "usa somente a interface" --> IIA
    ADP -. "implementa" .-> IFACE
    ADD -. "implementa" .-> IREP
    ADG -. "implementa" .-> IIA
    ADP -- "HTTPS" --> AUTH
    ADD -- "HTTPS" --> PG
    ADD -- "HTTPS" --> ST
    ADG -- "HTTPS, chave no cabeçalho" --> GEM
```

**Como ler:** as setas sólidas são chamadas reais no código; as setas tracejadas `implementa` são a herança do padrão Adapter (Sprint 5), que na entrega final passou a valer também para os dados e para o provedor de IA. Não existe nenhuma seta da interface (navegador) para os dados (Supabase), nem das controladoras direto para o Supabase. Quem decide qual implementação usar é `app.js`; nos testes, ela é trocada por implementações em memória.

### 3.2 Regras de dependência (verificadas automaticamente)

O cap. 7 define camadas pela regra "a camada *n* só usa a camada *n−1*" e alerta para o anti-padrão oposto, a **grande bola de lama** (*Big Ball of Mud*), em que qualquer módulo fala com qualquer outro. Os slides também observam que a IA acelera esse risco ("a tela acessa o banco direto, lógica duplicada") e recomendam **automatizar testes de arquitetura**, como o ArchUnit. As regras abaixo são verificadas a cada `npm test` por [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js), que lê os `require` de cada arquivo:

| Regra | Por quê | Teste |
|---|---|---|
| O frontend (`public/`) só chama `/api/...`; não acessa o Supabase nem contém chaves | Interface só fala com a lógica (n → n−1); RN-05; RNF-02 | "o frontend nunca fala com o Supabase nem contém chaves" |
| O domínio (`models/`) não importa nenhuma outra camada nem biblioteca externa | O modelo não conhece tela, HTTP nem fornecedor; pode ser testado isoladamente | "domínio (models/) não depende de nenhuma outra camada" |
| Os serviços (`servicos/`) não importam `express` nem as rotas | A camada de baixo não conhece a de cima | "serviços (servicos/) não conhecem HTTP nem as rotas" |
| As rotas não importam o Supabase, os adaptadores, `app.js` nem `config.js` | Controladoras dependem das interfaces (PP-01, DA-07) e recebem o que precisam por parâmetro | "rotas não conhecem o Supabase nem o adaptador" |
| Só `app.js` cria o cliente do Supabase e escolhe o adaptador | Um único ponto de montagem (DA-04) | "só app.js (raiz de composição) cria o cliente do Supabase" |
| Variáveis de ambiente só são lidas em `config.js` | Configuração centralizada (DA-04). **Exceção documentada:** `models/usuario.js` lê `DOMINIOS_INSTITUCIONAIS` (RN-01), mantida porque os testes do domínio dependem dela | "variáveis de ambiente só são lidas em config.js" |

O teste tem um **controle positivo**: ele confirma que o analisador encontra as dependências reais, para não passar por engano. Além disso, foi verificado na Sprint 6 que ele **falha** quando se introduz um atalho. Acrescentar `require('@supabase/supabase-js')` em `rotas/status.js` e um `fetch` direto ao Supabase em `public/script.js` fez 3 testes de regras falharem; ao remover as duas linhas, todos voltaram a passar.

---

## 4. Componentes, responsabilidades e interfaces

### 4.1 Componentes

| Componente | Responsabilidade | Tecnologia | Diretório/arquivo real | Comunicação |
|---|---|---|---|---|
| Frontend (visão) | Telas de início, cadastro, login, recuperação de senha e materiais (esta ainda vazia); envio dos formulários à API | HTML, CSS, JavaScript sem framework | [`src/public/`](../../src/public/) | HTTP/JSON com a API, por `fetch`, na mesma origem |
| Ponto de entrada | Sobe o servidor HTTP na porta configurada | Node.js 20+ | [`src/server.js`](../../src/server.js) | — |
| Raiz de composição | Serve o frontend, registra as rotas, cria o Supabase e o adaptador, trata rotas inexistentes e erros | Express 4 | [`src/app.js`](../../src/app.js) | Chamadas de função entre módulos |
| Configuração | Lê `PORT`, `APP_URL`, `SUPABASE_URL` e `SUPABASE_ANON_KEY` do ambiente | `dotenv` | [`src/config.js`](../../src/config.js), [`src/.env.example`](../../src/.env.example) | — |
| Controladora de status | Informa se a aplicação está no ar e se a autenticação está configurada | Express Router | [`src/rotas/status.js`](../../src/rotas/status.js) | HTTP/JSON |
| Controladora de autenticação | Contrato HTTP do fluxo de conta (seção 4.2) | Express Router | [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js) | HTTP/JSON; chama o domínio e a interface de serviço |
| Interface de autenticação | Operações de conta e motivos de falha no vocabulário do domínio | Classe abstrata JS | [`src/servicos/servico-autenticacao.js`](../../src/servicos/servico-autenticacao.js) | Chamada de método (`async`) |
| Adaptador do Supabase | Traduz a interface para o SDK e os erros do Supabase para motivos do domínio | `@supabase/supabase-js` 2.109 | [`src/servicos/adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js) | HTTPS com o Supabase Auth |
| Domínio (modelo) | Regras de cadastro, senha, permissões, questões, conversa com IA e upload | JavaScript puro | [`src/models/`](../../src/models/) | Chamada de função; sem I/O |
| Testes automatizados | Verificam domínio, rotas, adaptador, comunicação entre camadas e regras de dependência | `node:test` | [`tests/`](../../tests/) | Sobem a aplicação em porta aleatória e injetam serviços falsos |
| Sessão no navegador | Guarda o JWT, envia em toda chamada, renova quando expira, monta o menu e o logout | JavaScript | [`src/public/js/sessao.js`](../../src/public/js/sessao.js) | HTTP com cabeçalho `Authorization` |
| Middleware de autenticação | Exige e valida o JWT antes das rotas privadas (T-08) | Express | [`src/rotas/autenticar.js`](../../src/rotas/autenticar.js) | Chama `ServicoAutenticacao.obterUsuario()` |
| Controladoras privadas | Tela inicial, matérias e questões, perfil, materiais e chat com IA | Express Router | [`src/rotas/inicio.js`](../../src/rotas/inicio.js), [`questoes.js`](../../src/rotas/questoes.js), [`perfil.js`](../../src/rotas/perfil.js), [`materiais.js`](../../src/rotas/materiais.js), [`chat.js`](../../src/rotas/chat.js) | HTTP/JSON; chamam o domínio e as interfaces de repositório |
| Interfaces de repositório | Operações de dados no vocabulário do domínio (DA-07) | Classes abstratas JS | [`src/servicos/repositorios.js`](../../src/servicos/repositorios.js) | Chamada de método (`async`) |
| Adaptador de dados | Implementa as interfaces sobre o PostgreSQL e o Storage do Supabase, com o JWT do usuário | `@supabase/supabase-js` | [`src/servicos/adaptador-supabase-dados.js`](../../src/servicos/adaptador-supabase-dados.js) | HTTPS com o Supabase |
| Repositórios em memória | Mesmas interfaces, para os testes | JavaScript | [`src/servicos/repositorios-memoria.js`](../../src/servicos/repositorios-memoria.js) | — |
| Esquema do banco | Tabelas, índices, RLS, gatilho de perfil e bucket de arquivos; 30 questões iniciais | SQL (PostgreSQL) | [`src/banco/`](../../src/banco/) | Executado uma vez no SQL Editor do Supabase |

### 4.2 Interface entre cliente e servidor (API HTTP)

Todas as rotas recebem e devolvem JSON (exceto o envio e o download de arquivos). O frontend só depende deste contrato. Na reorganização da Sprint 6 ele não mudou; na entrega final ganhou as rotas de sessão e as rotas privadas.

| Rota | Requisito | Corpo enviado | Respostas |
|---|---|---|---|
| `GET /api/status` | — | — | `200 { status: "ok", mensagem, servicos: { autenticacao, ia } }`, cada um `"configurado"` ou `"nao_configurado"` |
| `POST /api/cadastro` | RF-01, RN-01 | `{ nome, email, senha }` | `201` criada · `400` dados inválidos · `409` e-mail já cadastrado · `503` autenticação não configurada |
| `POST /api/login` | RF-02, RN-03 | `{ email, senha }` | `200 { redirecionar: "/inicio.html", sessao: { tokenAcesso, tokenRenovacao, expiraEm } }` · `401` credenciais inválidas (mensagem genérica) · `403` conta não verificada · `503` |
| `POST /api/sessao/renovar` | RF-02 | `{ token_renovacao }` | `200 { sessao }` · `401` · `503` |
| `POST /api/logout` | RF-02 | `{ token_renovacao }` + cabeçalho | `200 { redirecionar }` (sempre; o navegador apaga a sessão) |
| `POST /api/recuperar-senha` | RF-03 | `{ email }` | `200` link enviado · `400` · `503` |
| `POST /api/salvar-nova-senha` | RF-03 | `{ token_acesso, refresh_token, nova_senha }` | `200` · `400` senha fraca · `401` token inválido · `503` |

**Rotas privadas** — exigem `Authorization: Bearer <tokenAcesso>`; sem token ou com token inválido respondem `401`, e com o provedor fora do ar, `503` (DA-09):

| Rota | Requisito | Corpo/parâmetros | Respostas |
|---|---|---|---|
| `GET /api/inicio` | RF-04 | — | `200 { nome, progresso, porMateria, materiaisRecentes, primeiroAcesso }` |
| `GET /api/materias` | RF-06 | — | `200 { materias: [{ id, nome, descricao, topicos, totalQuestoes }] }` |
| `GET /api/questoes` | RF-07 | `?materia&topico&dificuldade&q` | `200 { total, questoes, mensagem? }` (sem gabarito) · `400` dificuldade inválida |
| `GET /api/questoes/:id` | RF-09 | — | `200 { questao }` (sem gabarito) · `404` |
| `POST /api/questoes/:id/respostas` | RF-09 | `{ alternativa_id }` | `201 { correta, alternativaCorretaId, explicacao }` · `400` · `404` |
| `POST /api/admin/questoes` | RF-08, RN-02 | lista de questões (JSON) | `201 { relatorio: { recebidas, incluidas, rejeitadas } }` · `400` nenhuma válida · `403` não é ADMIN |
| `GET /api/perfil` · `PUT /api/perfil` | RF-05 | `{ nome, curso, avatar_url }` | `200 { perfil }` · `400` dados inválidos |
| `POST /api/perfil/senha` | RF-05 | `{ senha_atual, nova_senha }` | `200` · `400` senha atual errada ou nova senha fraca |
| `GET /api/materiais` | RF-11, RN-04 | `?pasta` | `200 { pasta, itens }` · `404` pasta de outro usuário ou inexistente |
| `POST /api/materiais/pastas` · `POST /api/materiais/anotacoes` | RF-11 | `{ nome, conteudo?, pasta_id? }` | `201 { item }` · `400` |
| `GET` · `PUT /api/materiais/anotacoes/:id` | RF-11 | `{ nome, conteudo }` | `200` · `404` |
| `POST /api/materiais/arquivos` | RF-11, RNF-04 | corpo binário; `Content-Type`, `Content-Length`, `X-Nome-Arquivo`; `?pasta` | `201 { item }` · `413` acima de 50 MB (conferido pelo cabeçalho, antes de receber o corpo) · `415` formato não permitido · `411` sem tamanho |
| `GET /api/materiais/arquivos/:id` | RF-11 | — | `200` com o arquivo · `404` |
| `DELETE /api/materiais/:id` | RF-11 | — | `200` (pasta apaga o conteúdo) · `404` |
| `POST /api/chat` | RF-10, RN-05 | `{ mensagem, historico?, questaoId?, materiaId? }` (`historico`: `[{ autor: "USUARIO" \| "IA", texto }]`) | `200 { resposta, contexto: { materia, questaoId, gabaritoLiberado } }` · `400` pergunta ou histórico inválido · `404` questão ou matéria inexistente · `422` resposta bloqueada pelo provedor · `429` mais de 10 perguntas por minuto · `503 { podeReenviar }` IA indisponível, sem cota ou não configurada |
| Qualquer outra `/api/...` | — | — | `404 { sucesso: false, erro }` |
| Erro inesperado em qualquer rota | — | — | `500 { sucesso: false, erro }` genérico; detalhe só no log do servidor |

Respostas de erro seguem sempre o formato `{ sucesso: false, erro: "mensagem em português" }`, que o frontend exibe diretamente. A comunicação é **síncrona** (requisição/resposta): o cliente sempre toma a iniciativa e o servidor responde.

### 4.3 Interface entre controladoras e serviços

As rotas recebem, na montagem, uma função `obterServicoAutenticacao()` que devolve uma implementação de `ServicoAutenticacao` (ou `null`, se não houver configuração). Os métodos e o formato de resultado (`{ sucesso, motivo, detalhe }`) estão em [`padroes-de-projeto.md`](../padroes/padroes-de-projeto.md), seção 3. Essa interface é o que permite trocar a camada de dados, ou usar um serviço falso nos testes, sem mexer nas rotas.

As rotas de dados recebem da mesma forma uma função `obterRepositorios(usuario)`, que devolve `{ questoes, perfis, materiais }` com as interfaces de [`servicos/repositorios.js`](../../src/servicos/repositorios.js). Em produção, `app.js` cria os adaptadores do Supabase com o JWT do usuário da requisição; nos testes, injeta as implementações em memória em `app.locals.repositorios`.

A rota do chat recebe `obterServicoIA()`, que devolve uma implementação de [`ServicoIA`](../../src/servicos/servico-ia.js) com um único método, `responder({ instrucoes, historico })`, e resultado `{ sucesso, texto }` ou `{ sucesso: false, motivo }` (`INDISPONIVEL`, `LIMITE_EXCEDIDO`, `RESPOSTA_BLOQUEADA`, `ERRO_CONFIGURACAO`). Em produção é o `AdaptadorGemini`; nos testes, uma IA falsa em `app.locals.servicoIA`.

---

## 5. Decisões arquiteturais

Registradas no formato de ADR (*Architecture Decision Record*): contexto, alternativas, decisão, consequências e evidência.

### DA-01 — Cliente/servidor em três camadas, com o servidor como um único monolito

- **Contexto:** a aplicação tem quatro áreas funcionais (conta, questões, materiais e chat com IA). Ela é feita por **um único time** de cinco estudantes, com entregas quinzenais e sem infraestrutura de operação.
- **Alternativas consideradas:**
  - **Microsserviços** (um serviço por área, cada um com processo e banco próprios). Avaliação das quatro vantagens apresentadas no cap. 7:
    - *evolução independente*: não se aplica, porque não há times diferentes com ritmos diferentes;
    - *escala fina*: não há indício de que uma área vá ser sobrecarregada isoladamente;
    - *tecnologias diferentes*: o grupo usa uma só stack;
    - *falhas parciais*: o benefício é real, mas a DA-05 obtém parte dele no monolito.
    
    Já as três desvantagens apareceriam todas: chamadas de método virariam requisições de rede (**complexidade**), haveria **latência** entre serviços e operações como "responder questão e atualizar o progresso" exigiriam **transações distribuídas**. Pela **Lei de Conway**, a arquitetura tende a copiar a organização que a constrói; um time único produz naturalmente um sistema único, e microsserviços aparecem em empresas com muitos times.
  - **Duas camadas** (interface e lógica no navegador, com as páginas falando direto com o Supabase): eliminaria o servidor, mas deixaria o cliente "pesado". As regras de negócio poderiam ser contornadas por quem manipulasse o navegador (RN-01, domínio institucional), e a futura chave de IA ficaria exposta (RN-05).
  - **Monolito sem organização interna** (a situação até a Sprint 5): é o caminho para a bola de lama descrita no cap. 7.
- **Decisão:** cliente/servidor em três camadas. O servidor é um único processo Node.js, organizado internamente em controladoras, modelo e serviços, com regras de dependência testadas (seção 3.2). Nesta sprint, `server.js` foi dividido em `config.js`, `app.js`, `rotas/status.js` e `rotas/autenticacao.js`.
- **Requisitos/atributos de qualidade:** manutenibilidade, testabilidade, RNF-03 (chamadas internas são chamadas de função, sem rede), RN-01 e RN-05 (regras e segredos no servidor).
- **Consequências e trade-offs:** um único deploy e um único `npm start`. Em contrapartida, valem os pontos fracos do monolito citados no cap. 7: mudar um módulo exige reimplantar tudo, e, se a área de questões ficar lenta, é preciso replicar o sistema inteiro. Para o volume de uso esperado, os dois são aceitáveis. Os efeitos de uma arquitetura podem levar tempo para aparecer, por isso a decisão será revista se a escala mudar.
- **Evidência no repositório:** [`src/app.js`](../../src/app.js), [`src/rotas/`](../../src/rotas/), [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js), teste "as rotas de autenticação funcionam em outro app Express" em [`tests/arquitetura.test.js`](../../tests/arquitetura.test.js).

### DA-02 — Interface em páginas estáticas servidas pelo mesmo servidor da API

- **Contexto:** as telas atuais são formulários simples, e o grupo não adotou um framework de frontend.
- **Alternativas consideradas:**
  - (a) **SPA com framework** (ex.: React), hospedada separadamente, com atualização automática da tela (*two-way data binding*);
  - (b) **MVC Web com visão montada no servidor** (templates HTML gerados a cada requisição);
  - (c) **páginas estáticas** servidas pelo próprio Express, que buscam dados com `fetch`.
- **Decisão:** (c). O Express serve `src/public/` e a API em `/api`, na **mesma origem**.
- **Requisitos/atributos de qualidade:** RNF-01 (responsividade feita em CSS, sem depender de framework), simplicidade de implantação.
- **Consequências e trade-offs:** sem configuração de CORS, sem segundo deploy e sem etapa de build. A limitação é que telas mais dinâmicas (banco de questões, chat) exigirão mais JavaScript manual. Se isso se tornar um problema, a troca para uma SPA atinge só a camada de interface, porque o contrato da seção 4.2 independe do frontend; é a vantagem de "trocar uma camada".
- **Evidência no repositório:** [`src/app.js#L24`](../../src/app.js#L24); teste "o mesmo servidor entrega as páginas do frontend" em [`tests/arquitetura.test.js`](../../tests/arquitetura.test.js).

### DA-03 — Camada de dados de conta no Supabase Auth, acessada só pelo servidor

- **Contexto:** a RNF-02 exige hash de senha e sessão com JWT, e a RN-03 exige confirmação de e-mail. Implementar isso do zero (hash, tokens, envio de e-mail) seria caro e arriscado para a equipe. É uma decisão do tipo "encanamento": cara de mudar depois.
- **Alternativas consideradas:**
  - (a) autenticação própria com `bcrypt` e `jsonwebtoken`, mais um servidor de e-mail;
  - (b) Supabase Auth chamado direto pelo navegador (duas camadas, ver DA-01);
  - (c) Supabase Auth chamado apenas pelo servidor.
- **Decisão:** (c), implementada desde o [PR #15](https://github.com/pstehling/tp-eng-software/pull/15) e isolada atrás de uma interface na Sprint 5 (padrão Adapter, PP-01). Assim, uma eventual troca de fornecedor fica restrita a um arquivo.
- **Requisitos/atributos de qualidade:** RNF-02 (o Supabase Auth guarda as senhas com hash bcrypt), RN-01 e RN-03 (o servidor valida o domínio do e-mail antes de chamar o Supabase), segurança.
- **Consequências e trade-offs:** a aplicação depende da disponibilidade de um serviço externo em plano gratuito. Isso já causou indisponibilidade real em 26/10/2026, quando o endereço do projeto Supabase deixou de resolver (`ENOTFOUND`) e o cadastro parou até o projeto voltar (risco R-01).
- **Evidência no repositório:** [`src/servicos/`](../../src/servicos/); teste "o frontend nunca fala com o Supabase" em [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js).

### DA-04 — Configuração por variáveis de ambiente e montagem em um único ponto

- **Contexto:** até a Sprint 5, endereços e chaves eram lidos de `process.env` dentro de `server.js`, misturados às rotas. A aplicação precisa rodar igual na máquina de cada integrante, nos testes (sem rede) e, futuramente, publicada.
- **Alternativas consideradas:**
  - (a) valores fixos no código;
  - (b) arquivo de configuração versionado;
  - (c) variáveis de ambiente lidas em um único módulo, com um arquivo de exemplo versionado.
- **Decisão:** (c). [`config.js`](../../src/config.js) é o único lugar que lê o ambiente; [`app.js`](../../src/app.js) é o único que cria serviços externos (raiz de composição). Os testes substituem serviços por `app.locals`, sem tocar no ambiente.
- **Requisitos/atributos de qualidade:** RN-05 (a chave do Gemini, `GEMINI_API_KEY`, segue o mesmo caminho e nunca chega ao navegador — DA-10), segurança, portabilidade entre ambientes.
- **Consequências e trade-offs:** cada ambiente precisa de um `.env` próprio, e um `.env` errado só é percebido em execução. Por isso `/api/status` passou a informar se a autenticação está configurada, sem expor as chaves.
  - **Desvio corrigido na Sprint 8:** `src/.env` foi retirado do versionamento (`T-11`, Issue #27); as chaves antigas seguem no histórico do git e devem ser regeneradas no Supabase.
  - **Exceção documentada:** `models/usuario.js` lê `DOMINIOS_INSTITUCIONAIS` (RN-01) direto do ambiente.
- **Evidência no repositório:** [`src/config.js`](../../src/config.js), [`src/.env.example`](../../src/.env.example), [`src/rotas/status.js`](../../src/rotas/status.js); teste "variáveis de ambiente só são lidas em config.js".

### DA-05 — A falha de uma requisição não derruba o servidor

- **Contexto:** o cap. 7 aponta dois pontos fracos que se aplicam aqui: no cliente/servidor, "servidor caiu? ninguém é atendido"; no monolito, "pegou fogo? fecha tudo". Na Sprint 6, verificou-se que na versão anterior isso acontecia de fato. O Express 4 não repassa exceções de funções `async` ao tratamento de erros, então uma exceção inesperada em um serviço durante o login **encerrava o processo Node.js inteiro** (código de saída 1). Além disso, uma rota `/api` inexistente respondia com a página HTML padrão do Express, que o frontend não sabe interpretar.
- **Alternativas consideradas:**
  - (a) `try/catch` em cada rota;
  - (b) migrar para o Express 5, que trata `async` nativamente;
  - (c) um invólucro `assincrona()` nas rotas e um único tratador de erros em `app.js`.
- **Decisão:** (c). A opção (a) repetiria o mesmo código em todas as rotas; a (b) exigiria trocar uma dependência central perto do fim do semestre.
- **Requisitos/atributos de qualidade:** disponibilidade e segurança (o cliente recebe uma mensagem genérica; o detalhe fica só no log do servidor).
- **Consequências e trade-offs:** toda rota nova precisa usar `assincrona()`. Os erros **esperados** (credenciais inválidas, e-mail repetido etc.) continuam tratados nas próprias rotas; o tratador central cobre só o inesperado. A solução protege contra exceções no código, não contra a queda da máquina; para isso, a saída citada no cap. 7 é ter mais servidores atrás de um balanceador de carga, o que está fora do escopo atual.
- **Evidência no repositório:** [`src/rotas/autenticacao.js#L12`](../../src/rotas/autenticacao.js#L12), [`src/app.js#L93`](../../src/app.js#L93) (404 da API), [`src/app.js#L100`](../../src/app.js#L100) (tratador de erros); testes "erro inesperado no serviço vira 500 genérico e o servidor continua no ar" e "rota inexistente da API responde 404 em JSON" em [`tests/arquitetura.test.js`](../../tests/arquitetura.test.js).

### DA-06 — Regras de arquitetura verificadas por testes automatizados

- **Contexto:** o cap. 7 destaca que, com IA, o código é produzido mais rápido e "a lama cresce mais rápido". Cada pedido resolve um problema local, sem olhar o todo, e os atalhos típicos são "a tela acessa o banco direto" e "lógica duplicada". O grupo usa ferramentas de IA no desenvolvimento, e as fronteiras desta arquitetura, até agora, existiam só no documento.
- **Alternativas consideradas:**
  - (a) confiar na revisão manual dos PRs;
  - (b) adotar uma ferramenta de análise de dependências de terceiros;
  - (c) um teste próprio, com `node:test`, que lê os `require` de cada arquivo e verifica as regras da seção 3.2.
- **Decisão:** (c). Segue a recomendação do checklist do cap. 7 ("automatize: testes de arquitetura, ex.: ArchUnit") sem acrescentar dependências, e roda junto com os demais testes, inclusive no CI.
- **Requisitos/atributos de qualidade:** manutenibilidade; RNF-02 e RN-05 (nenhuma chave ou acesso a dados no frontend).
- **Consequências e trade-offs:** a análise é textual (procura `require(...)` e `fetch(...)`), então não detecta dependências criadas por caminhos dinâmicos. Uma regra nova exige editar o teste. Em troca, uma violação das fronteiras aparece como teste falhando antes do merge.
- **Evidência no repositório:** [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js); verificação de que o teste falha com atalhos introduzidos (seção 3.2).

### DA-07 — Questões, respostas, perfis e materiais no PostgreSQL e no Storage do Supabase

- **Situação:** decidida em 09/11/2026 ([ata](../reunioes/2026-11-09-decisoes-sprint-06.md)) e **implementada na entrega final** (T-09, Issue #25).
- **Contexto:** RF-04 a RF-11 exigem guardar questões, respostas, histórico, perfis e materiais, incluindo arquivos de até 50 MB (RNF-04). Onde os dados ficam é uma decisão "cara de mudar depois" (seção 1.1). As contas já estão no Supabase Auth.
- **Alternativas consideradas:**
  - (a) **PostgreSQL do mesmo projeto Supabase**, com os arquivos no **Supabase Storage**;
  - (b) outro banco gerenciado (ex.: MongoDB Atlas): um segundo fornecedor e uma segunda credencial, e a ligação entre o usuário e os seus materiais (RN-04) ficaria dividida entre dois sistemas;
  - (c) arquivos JSON no próprio servidor: em hospedagem gratuita o disco do servidor é apagado a cada nova implantação (DA-08), e não há controle de acesso concorrente.
- **Decisão:** (a). O acesso é feito **só pelo servidor**, atrás das interfaces de [`servicos/repositorios.js`](../../src/servicos/repositorios.js), como na autenticação (PP-01). O adaptador [`adaptador-supabase-dados.js`](../../src/servicos/adaptador-supabase-dados.js) implementa as interfaces; [`repositorios-memoria.js`](../../src/servicos/repositorios-memoria.js) implementa as mesmas interfaces para os testes. As tabelas, o bucket e as políticas estão em [`src/banco/esquema.sql`](../../src/banco/esquema.sql); as 30 questões iniciais, em [`dados-iniciais.sql`](../../src/banco/dados-iniciais.sql).
- **Detalhe de segurança:** a cada requisição, `app.js` cria um cliente do Supabase **com o JWT do usuário** (e não um cliente compartilhado). Assim o próprio banco aplica as políticas de Row Level Security: cada usuário só lê e altera as próprias respostas, perfil e materiais (RN-04), e só quem tem papel `ADMIN` inclui questões (RN-02). O filtro por dono continua também no código, como segunda barreira.
- **Requisitos/atributos de qualidade:** RNF-03 (o filtro de questões é feito pelo banco, com índices), RNF-04 (o bucket aceita só PDF/PNG/JPG/TXT até 50 MB), RN-02 e RN-04 (RLS).
- **Consequências e trade-offs:** nenhum fornecedor novo e nenhuma credencial nova. Em contrapartida, aumentou a dependência de um único serviço: se o projeto Supabase ficar fora do ar (R-01), param o login **e** as questões. O banco precisa ser preparado uma vez (rodar os dois scripts SQL, seção 8.3); sem isso, as rotas de dados respondem erro 500. As regras de dependência da seção 3.2 continuaram valendo sem nenhuma exceção nova.
- **Evidência no repositório:** [`src/servicos/`](../../src/servicos/), [`src/banco/`](../../src/banco/); testes [`tests/adaptador-dados.test.js`](../../tests/adaptador-dados.test.js) (consultas montadas pelo adaptador) e [`tests/questoes.test.js`](../../tests/questoes.test.js), [`tests/materiais.test.js`](../../tests/materiais.test.js), [`tests/perfil.test.js`](../../tests/perfil.test.js) (rotas com a implementação em memória).

### DA-08 — Publicação no Render (decidida, não publicada)

- **Situação:** decidida em 09/11/2026 ([ata](../reunioes/2026-11-09-decisoes-sprint-06.md)). **Ainda não implementada** (T-10): depende de o grupo criar o serviço na conta dele no Render e cadastrar as variáveis; o código já está pronto para isso (seção 8.3).
- **Contexto:** pela DA-01 e pela DA-02, um único processo Node.js serve as páginas e a API. Publicar exige um serviço que rode `npm start`, ofereça HTTPS e receba as variáveis da seção 8.3, sem custo.
- **Alternativas consideradas:**
  - (a) **Render**: plano gratuito para servidores Node.js e nova implantação a cada push no GitHub;
  - (b) **Railway**: implantação igualmente simples, mas o plano gratuito funciona com créditos limitados;
  - (c) hospedagem só de arquivos estáticos (ex.: GitHub Pages): não serve, porque a aplicação precisa do servidor (DA-01, RN-05).
- **Decisão:** (a). Um único serviço web, com instalação por `npm run instalar` e execução por `npm start` na raiz do repositório.
- **Requisitos/atributos de qualidade:** disponibilidade para a demonstração e o vídeo final; DA-04 (as variáveis são cadastradas no painel do Render, e o `.env` não vai para o servidor).
- **Consequências e trade-offs:** sem custo e sem infraestrutura própria. No plano gratuito, o serviço "dorme" após um período sem acesso, e a primeira requisição seguinte demora bem mais que as outras. Isso afeta a medição do RNF-03 e a demonstração, então a URL deve ser aberta antes de medir ou gravar. Ao publicar, é preciso atualizar `APP_URL` e as URLs de redirecionamento no Supabase (seção 8.1).
- **Evidência no repositório:** [ata de 09/11/2026](../reunioes/2026-11-09-decisoes-sprint-06.md); item T-10 em [`docs/backlog-produto.md`](../backlog-produto.md).

### DA-09 — Sessão por JWT no cabeçalho `Authorization`, guardada no navegador

- **Situação:** implementada na entrega final (T-08, Issue #24).
- **Contexto:** a RNF-02 exige rotas privadas protegidas por JWT. Até a Sprint 8 o login só respondia "pode entrar": a sessão do Supabase não chegava ao navegador e nenhuma rota exigia autenticação (risco R-03).
- **Alternativas consideradas:**
  - (a) **sessão no servidor** (o servidor guarda quem está logado): contraria o servidor sem estado da DA-01 e exigiria um armazenamento de sessões;
  - (b) **JWT em cookie `httpOnly`**: o JavaScript da página não lê o token (protege contra XSS), mas o cookie vai automaticamente em toda requisição, o que exige proteção contra CSRF;
  - (c) **JWT guardado no `localStorage` e enviado no cabeçalho `Authorization: Bearer`**.
- **Decisão:** (c). O login devolve `{ tokenAcesso, tokenRenovacao }`; [`public/js/sessao.js`](../../src/public/js/sessao.js) guarda a sessão e a envia em toda chamada; o middleware [`rotas/autenticar.js`](../../src/rotas/autenticar.js) valida o token no Supabase Auth (`getUser`) antes de qualquer rota privada. Quando o token expira (1 hora), o navegador troca o token de renovação por uma sessão nova (`POST /api/sessao/renovar`); o logout invalida o token de renovação no provedor.
- **Requisitos/atributos de qualidade:** RNF-02 (rotas privadas com 401 sem token), RF-02 (sessão persistente e logout), simplicidade.
- **Consequências e trade-offs:** o servidor continua sem estado e não precisa de proteção CSRF, porque nada é enviado automaticamente. O custo é que um script injetado na página poderia ler o token (XSS, risco R-07). A mitigação adotada é nunca montar HTML com dados do usuário: as páginas criam elementos com `textContent` (função `el()` em `sessao.js`). Uma falha do provedor durante a validação responde `503`, e não "sessão expirada", pela mesma lição do T-06.
- **Evidência no repositório:** [`src/rotas/autenticar.js`](../../src/rotas/autenticar.js), [`src/public/js/sessao.js`](../../src/public/js/sessao.js); [`tests/sessao.test.js`](../../tests/sessao.test.js) (CT-16 a CT-19).

### DA-10 — Chat com IA: Google Gemini atrás de um adaptador, chamada síncrona e conversa guardada no navegador

- **Situação:** implementada em 30/11/2026 (T-15).
- **Contexto:** o RF-10 pede um chat que responda dúvidas "mantendo o contexto da matéria/questão", e a RN-05 exige que a chave do provedor fique no servidor. O provedor externo pode estar lento, sobrecarregado ou sem cota (seção 6, "falha parcial"). O grupo obteve uma chave do Google Gemini no último dia da entrega.
- **Alternativas consideradas:**
  - **Provedor:** Google Gemini (chave obtida pelo grupo), outro provedor pago ou nenhum (manter o RF-10 como não atendido);
  - **Integração:** SDK do provedor ou a API REST com o `fetch` nativo do Node;
  - **Estilo de comunicação:** síncrono (o navegador espera a resposta) ou fila assíncrona (seção 6);
  - **Onde fica a conversa:** em tabelas novas no banco ou no navegador, que reenvia as mensagens anteriores a cada pergunta.
- **Decisão:** Gemini pela API REST, atrás da interface `ServicoIA` (mesmo padrão Adapter da autenticação e dos dados — PP-01). A chamada é **síncrona**, com tempo limite de 25 s por modelo e troca automática para um segundo modelo quando o primeiro responde `503` ou `429` (modelos `gemini-3.5-flash-lite` e `gemini-3.1-flash-lite`, configuráveis em `GEMINI_MODELOS`). A conversa fica **guardada na página**: a cada pergunta, o navegador envia o histórico, o domínio (`ConversaIA`) valida e corta nas 10 últimas mensagens, e a rota acrescenta o contexto buscado no banco (questão, matéria e tópico). O gabarito só entra nas instruções se o estudante já respondeu a questão, pela mesma regra do RF-09. Cada usuário pode enviar até 10 perguntas por minuto.
- **Requisitos/atributos de qualidade:** RF-10, RN-05 (a chave só existe no `.env` e no adaptador; um teste garante que o frontend não contém a chave nem o endereço do provedor), disponibilidade (falha da IA não derruba o resto), custo (limite de histórico e de perguntas preserva a cota).
- **Consequências e trade-offs:** sem biblioteca nova e sem tabelas novas, nada muda no banco. A fila assíncrona ficou de fora: com os modelos *lite*, a resposta leva poucos segundos, e o estudante espera por ela de qualquer jeito. O custo da conversa no navegador é que ela não é salva entre visitas, e o histórico enviado vem do cliente (isso só afeta a conversa do próprio usuário, e o domínio limita tamanho e quantidade). Trocar de provedor exige só um novo adaptador de `ServicoIA`.
- **Evidência no repositório:** [`src/servicos/servico-ia.js`](../../src/servicos/servico-ia.js), [`src/servicos/adaptador-gemini.js`](../../src/servicos/adaptador-gemini.js), [`src/rotas/chat.js`](../../src/rotas/chat.js), [`src/models/conversa.js`](../../src/models/conversa.js); [`tests/chat.test.js`](../../tests/chat.test.js), [`tests/adaptador-ia.test.js`](../../tests/adaptador-ia.test.js) (CT-32 a CT-35); teste com o Gemini real em [`docs/evidencias/entrega-final-chat-ia.txt`](../evidencias/entrega-final-chat-ia.txt).

---

## 6. Outros estilos do cap. 7 avaliados e não adotados

| Estilo | Quando o cap. 7 indica | Situação no While(estuda) |
|---|---|---|
| **Microsserviços** | Muitos times, partes que precisam escalar ou ser implantadas de forma independente | Não adotado (DA-01) |
| **Fila de mensagens** (assíncrona, um consumidor) | Produtor que não precisa esperar o consumidor; desacoplamento no tempo | Reavaliado no RF-10 e não adotado (DA-10): com os modelos *lite*, a resposta leva poucos segundos e o estudante espera por ela na tela; uma fila exigiria um consumidor e um meio de avisar o navegador, sem ganho para o usuário |
| **Publish/Subscribe** (evento para vários assinantes) | Vários sistemas reagindo ao mesmo fato | Hoje nenhum evento tem mais de um interessado. Candidato futuro: "questão respondida" atualizar histórico e progresso (RF-04, RF-09) |
| **Pipes e filtros** | Cadeia de transformações de dados | Não há processamento em etapas |
| **Peer-to-peer** | Todos os nós são cliente e servidor | Não se aplica: dados centralizados e controle de acesso exigem servidor |

Para o chat com IA (RF-10), os slides indicam ainda o tratamento de **falha parcial** (provedor do modelo fora do ar). Na implementação (DA-10), a falha do provedor afeta só o chat: o adaptador tem tempo limite e tenta um segundo modelo; se nenhum responder, a rota devolve `503` com uma mensagem amigável e a página oferece "Reenviar pergunta" (US-09, critério 2). O CT-35 verifica que, com a IA fora do ar, as outras rotas continuam respondendo.

---

## 7. Requisitos não funcionais e decisões arquiteturais

| RNF | O que exige | Decisão que responde | Situação atual | Como será verificado |
|---|---|---|---|---|
| **RNF-01** — Usabilidade/acessibilidade | Layout de 360 px a 1920 px, contraste e navegação por teclado | DA-02: interface em HTML/CSS, sem dependência de framework | **Parcial:** [`style.css`](../../src/public/style.css) tem layout fluido com ajuste abaixo de 600 px, foco visível e rótulos em todos os campos, mas não houve auditoria Lighthouse | Lighthouse e DevTools (não executados) |
| **RNF-02** — Segurança | Senhas com hash e rotas privadas protegidas por JWT | DA-01 e DA-03: regras e dados só no servidor; Supabase Auth (hash bcrypt, JWT); DA-04: segredos fora do código; DA-06: frontend sem chaves (testado) | **Atendido:** hash pelo Supabase Auth; todas as rotas de dados exigem JWT (DA-09, T-08); RLS no banco (DA-07); chave do Gemini só no servidor (DA-10, RN-05) | `tests/sessao.test.js` (CT-16): sem token → 401 |
| **RNF-03** — Desempenho | Listagem e filtro de questões em até 2,0 s | DA-01: chamadas internas sem rede; DA-07: filtro feito pelo banco, com índices | **Parcial:** a listagem existe e o filtro é feito no banco, mas não houve teste de carga com o Supabase real | Teste de tempo de resposta da API (não executado) |
| **RNF-04** — Armazenamento | Upload PDF/PNG/JPG/TXT até 50 MB | Regra no modelo ([`validarUpload`](../../src/models/materiais.js)); a rota de upload será uma nova controladora em `rotas/` | **Atendido:** a rota confere formato e tamanho pelo cabeçalho antes de receber o arquivo, de novo após receber, e o bucket tem o mesmo limite | `tests/materiais.test.js` (CT-29): 413 e 415 |

---

## 8. Implantação e execução

### 8.1 Visão de implantação atual

```mermaid
flowchart LR
    subgraph PC["Computador do integrante (ambiente local)"]
        BR["Navegador<br/>http://localhost:3000"]
        NODE["Node.js 20+<br/>processo: node src/server.js<br/>porta 3000"]
        ENV[/"src/.env<br/>PORT, APP_URL,<br/>SUPABASE_URL, SUPABASE_ANON_KEY"/]
    end
    subgraph NUVEM["Nuvem do Supabase"]
        SB["Projeto Supabase<br/>Auth + e-mails<br/>PostgreSQL + Storage"]
    end
    subgraph GH["GitHub"]
        CI["GitHub Actions<br/>.github/workflows/ci.yml<br/>npm test em push/PR na main"]
    end

    BR -- "HTTP" --> NODE
    ENV -. "lido na inicialização" .-> NODE
    NODE -- "HTTPS" --> SB
```

A aplicação ainda **não está publicada**: hoje ela roda na máquina de cada integrante, todos usando o mesmo projeto Supabase. A hospedagem escolhida é o Render (DA-08), e a publicação é o item T-10. Como o servidor é um único processo e serve também as páginas, a publicação exige **um único serviço** que rode `npm start` e receba as variáveis da seção 8.3. Ao publicar, é preciso:

- cadastrar o endereço público no Supabase (*Authentication > URL Configuration*);
- informá-lo em `APP_URL`, senão os links enviados por e-mail apontam para `localhost`.

### 8.2 Ambientes

| Ambiente | Endereço ou comando | Finalidade |
|---|---|---|
| Local | `npm run instalar` e depois `npm start` (na raiz do repositório) → http://localhost:3000 | Desenvolvimento e demonstração |
| Testes automatizados | `npm test` (na raiz ou em `src/`) | Comportamento e regras de arquitetura, sem rede e sem `.env` |
| Integração contínua | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | Roda os testes a cada push ou PR na `main` |
| Publicado | **Ainda não existe** — será no Render (DA-08, T-10) | Demonstração para o professor e para o vídeo final |

### 8.3 Instruções de execução

Pré-requisito: Node.js 20 ou superior.

```bash
# na raiz do repositório
npm run instalar          # instala as dependências de src/
cp src/.env.example src/.env
# edite src/.env e preencha SUPABASE_URL e SUPABASE_ANON_KEY (Supabase > Settings > API)
# e GEMINI_API_KEY (chave do Google Gemini, para o chat com IA)
# no painel do Supabase > SQL Editor, rode src/banco/esquema.sql e depois src/banco/dados-iniciais.sql
npm start                 # http://localhost:3000
npm test                  # testes automatizados
```

Os mesmos comandos continuam funcionando de dentro de `src/` (`npm install`, `npm start`, `npm test`). O [`package.json`](../../package.json) da raiz foi criado nesta sprint porque executar `npm start` na raiz resultava em erro `ENOENT` (o projeto Node.js fica em `src/`).

| Variável | Obrigatória | Uso |
|---|---|---|
| `PORT` | Não (padrão 3000) | Porta HTTP do servidor |
| `APP_URL` | Não (padrão `http://localhost:PORT`) | Endereço público usado nos links de confirmação e de redefinição de senha |
| `SUPABASE_URL` | Sim, para cadastro e login | Endereço do projeto Supabase |
| `SUPABASE_ANON_KEY` | Sim, para cadastro e login | Chave pública (anon) do projeto Supabase |
| `DOMINIOS_INSTITUCIONAIS` | Não | Lista de domínios aceitos no cadastro (RN-01) |
| `GEMINI_API_KEY` | Sim, para o chat com IA | Chave da API do Google Gemini (RF-10, RN-05); sem ela, só o chat responde `503` |
| `GEMINI_MODELOS` | Não (padrão `gemini-3.5-flash-lite,gemini-3.1-flash-lite`) | Modelos do Gemini tentados em ordem (DA-10) |

**Preparar o banco (uma vez por projeto Supabase):** no *SQL Editor*, rodar [`src/banco/esquema.sql`](../../src/banco/esquema.sql) (tabelas, políticas de RLS, gatilho de perfil e bucket `materiais`) e depois [`src/banco/dados-iniciais.sql`](../../src/banco/dados-iniciais.sql) (5 matérias, 10 tópicos e 30 questões). Para tornar um usuário administrador (RF-08), rodar o `update` comentado no fim do `esquema.sql`.

**Verificação rápida:** `GET http://localhost:3000/api/status` deve responder `"status": "ok"`, `"autenticacao": "configurado"` e `"ia": "configurado"`. Se aparecer `"nao_configurado"`, o `.env` não foi encontrado ou está incompleto.

---

## 9. Riscos arquiteturais

| ID | Risco | Probabilidade | Impacto | Mitigação | Item do backlog |
|---|---|---|---|---|---|
| R-01 | Indisponibilidade ou pausa do projeto Supabase (plano gratuito); já ocorreu em 26/10/2026 | Média | Alta: cadastro, login e recuperação param | Adaptador isola o fornecedor (DA-03); `/api/status` ajuda a diagnosticar; diferenciar falha de rede de credencial inválida (T-06) | T-06 |
| R-02 | Chaves reais do Supabase versionadas em `src/.env` desde o commit `aeaabd1` | Já ocorrido | Alta: qualquer pessoa com acesso ao repositório usa o projeto | Tirar o arquivo do versionamento e gerar chaves novas no painel do Supabase | T-11 |
| R-03 | Rotas privadas sem proteção (RNF-02 não atendido) | **Tratado** | — | Middleware `rotas/autenticar.js` valida o JWT antes de toda rota privada (DA-09); RLS no banco (DA-07) | T-08 (concluído) |
| R-04 | Persistência de questões e materiais indefinida (decisão "cara de mudar depois") | **Tratado** | — | Implementada no Supabase atrás das interfaces de `servicos/repositorios.js` (DA-07) | T-09 (concluído) |
| R-05 | Aplicação não publicada até a entrega final | Média | Média: a demonstração dependeria de uma máquina local | Hospedagem escolhida (Render, DA-08); publicar antes da entrega final | T-10 |
| R-06 | Erosão da arquitetura (bola de lama), acelerada pelo uso de IA | Média | Alta a longo prazo | Regras de dependência testadas a cada `npm test` (DA-06); revisar dependências nos PRs, e não só "se funciona" | — |
| R-07 | Token de sessão no `localStorage` lido por script injetado (XSS) | Baixa | Alta: a sessão do usuário seria usada por terceiros | Páginas nunca montam HTML com dados do usuário (função `el()` com `textContent`); token de acesso expira em 1 hora (DA-09) | — |
| R-08 | Banco não preparado (scripts SQL não executados no projeto Supabase) | Média | Alta: rotas de dados respondem 500 | Passo obrigatório documentado na seção 8.3 e no `README.md`; scripts podem ser executados de novo sem erro | — |
| R-09 | Provedor de IA sobrecarregado, sem cota ou fora do ar (Google Gemini) | Média (modelos maiores responderam `503` no teste) | Média: só o chat fica indisponível | Modelos *lite*, tempo limite e segundo modelo de reserva no adaptador; `503` com "Reenviar pergunta" na página; limite de 10 perguntas por minuto por usuário (DA-10, CT-35) | T-15 (concluído) |

---

## 10. Correspondência arquitetura × código

| Elemento do diagrama | Evidência no código/configuração |
|---|---|
| Interface (páginas estáticas) | [`src/public/`](../../src/public/) — páginas públicas (`index.html`, `login/`, `cadastro/`, `recuperar-senha/`) e privadas (`inicio.html`, `materias.html`, `questoes.html`, `questao.html`, `materiais.html`, `perfil.html`, `admin.html`, `chat.html`); scripts em [`js/`](../../src/public/js/) |
| Sessão no navegador | [`src/public/js/sessao.js`](../../src/public/js/sessao.js) |
| `server.js` (entrada) | [`src/server.js`](../../src/server.js) |
| `app.js` (raiz de composição) | [`src/app.js`](../../src/app.js) — estáticos (L26), cliente compartilhado (L48), cliente por usuário (L58), escolha do serviço de autenticação (L68), escolha dos repositórios (L77), escolha do serviço de IA (L87), middleware JWT (L96), rotas (L99–105), 404 (L108), erros (L115) |
| `config.js` | [`src/config.js`](../../src/config.js), [`src/.env.example`](../../src/.env.example) |
| Controladora de status | [`src/rotas/status.js`](../../src/rotas/status.js) |
| Controladora de autenticação | [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js) — cadastro (L25), login (L59), renovar sessão (L96), logout (L118), recuperação (L131), nova senha (L154) |
| Middleware JWT | [`src/rotas/autenticar.js`](../../src/rotas/autenticar.js) |
| Controladoras privadas | [`inicio.js`](../../src/rotas/inicio.js), [`questoes.js`](../../src/rotas/questoes.js), [`perfil.js`](../../src/rotas/perfil.js), [`materiais.js`](../../src/rotas/materiais.js), [`chat.js`](../../src/rotas/chat.js) |
| Interfaces de repositório e implementação em memória | [`src/servicos/repositorios.js`](../../src/servicos/repositorios.js), [`src/servicos/repositorios-memoria.js`](../../src/servicos/repositorios-memoria.js) |
| Adaptador de dados | [`src/servicos/adaptador-supabase-dados.js`](../../src/servicos/adaptador-supabase-dados.js) |
| Interface `ServicoAutenticacao` | [`src/servicos/servico-autenticacao.js`](../../src/servicos/servico-autenticacao.js) |
| `AdaptadorSupabaseAuth` | [`src/servicos/adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js) |
| Interface `ServicoIA` e `AdaptadorGemini` | [`src/servicos/servico-ia.js`](../../src/servicos/servico-ia.js), [`src/servicos/adaptador-gemini.js`](../../src/servicos/adaptador-gemini.js) |
| Provedor de IA | Google Gemini, API REST pelo `fetch` nativo; chave em `GEMINI_API_KEY` (`src/.env`) |
| Modelo (domínio) | [`src/models/`](../../src/models/) |
| Camada de dados (Supabase Auth, PostgreSQL e Storage) | dependência `@supabase/supabase-js` em [`src/package.json`](../../src/package.json); configuração em `src/.env`; esquema em [`src/banco/esquema.sql`](../../src/banco/esquema.sql) e dados em [`src/banco/dados-iniciais.sql`](../../src/banco/dados-iniciais.sql) |
| Regras de dependência | [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js) |
| Comunicação entre as partes | [`tests/arquitetura.test.js`](../../tests/arquitetura.test.js) |
| Execução a partir da raiz | [`package.json`](../../package.json) |
| Integração contínua | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) |

---

## 11. Antes e depois da reorganização (Sprint 6)

| Aspecto | Antes (`53f0ae0`, fim da Sprint 5) | Depois (`sprint-06`) |
|---|---|---|
| Organização do servidor | [`src/server.js`](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js) com 178 linhas: leitura do `.env`, criação do Supabase, 4 rotas, status e inicialização | `server.js` só inicia; `app.js` monta; `config.js` configura; `rotas/` são as controladoras |
| Fronteiras entre camadas | Só no texto da documentação | Verificadas a cada `npm test` (7 testes de regras) |
| Onde as rotas obtêm o serviço | Funções globais de `server.js` | Recebido por parâmetro na montagem (`criarRotasAutenticacao({ obterServicoAutenticacao, urlAplicacao })`) |
| Exceção inesperada em um serviço | Processo encerrado; aplicação fora do ar para todos | Resposta `500` genérica; servidor continua atendendo |
| Rota `/api` inexistente | Página HTML padrão do Express | `404` em JSON |
| Diagnóstico da configuração | Só tentando cadastrar ou entrar | `GET /api/status` informa se a autenticação está configurada |
| Executar a partir da raiz | `npm start` falhava com `ENOENT` | `npm start`, `npm test` e `npm run instalar` funcionam |
| Contrato HTTP com o frontend | — | **Inalterado**; nenhum arquivo de `src/public/` foi modificado |
| Testes | 45 aprovados ([saída](../evidencias/sprint-06-testes-antes.txt)) | 58 aprovados: os 45 anteriores **sem alteração**, 6 de comunicação e 7 de regras de arquitetura ([saída](../evidencias/sprint-06-testes-depois.txt)) |

---

## 12. Evolução na entrega final (24/11 a 30/11/2026)

A arquitetura das seções anteriores não mudou de estilo: as funcionalidades que faltavam entraram como **novas controladoras e novos adaptadores nas mesmas camadas**, e os testes de regras de dependência (DA-06) continuaram passando sem nenhuma exceção nova (eram 7; o chat acrescentou o oitavo, sobre o adaptador de IA).

| Aspecto | Sprint 8 (tag `sprint-08`) | Entrega final |
|---|---|---|
| Rotas privadas | Nenhuma; `materiais.html` era pública e vazia | Todas as rotas de dados exigem JWT (DA-09, T-08) |
| Sessão | O login só respondia "pode entrar"; não havia logout | Login devolve a sessão; renovação automática e logout (RF-02) |
| Persistência | Só contas no Supabase Auth | Questões, respostas, perfis e materiais no PostgreSQL/Storage com RLS (DA-07, T-09) |
| Padrão Adapter | Só para autenticação | Também para os dados (`repositorios.js`, `adaptador-supabase-dados.js`, `repositorios-memoria.js`) e para a IA (`servico-ia.js`, `adaptador-gemini.js`) |
| Funcionalidades | RF-01 a RF-03 | RF-01 a RF-11, incluindo o chat com IA (RF-10, DA-10) |
| Testes | 60 aprovados ([saída](../evidencias/sprint-08-testes-final.txt)) | 132 aprovados ([saída](../evidencias/entrega-final-testes.txt)) |
| Serviços externos | Supabase | Supabase e Google Gemini (DA-10) |

# Decisões de projeto

> **Artefato central da Sprint 4.** Registre decisões locais de organização do código, responsabilidades, interfaces, modularidade, coesão e acoplamento. Não confunda esta etapa com a arquitetura global da Sprint 6.

## 1. Decomposição da solução

| Módulo/componente local | Responsabilidade | Dependências permitidas | Requisitos relacionados |
|---|---|---|---|
| `src/models/` — `Usuario`, `Questao`, `Materia`, `ConversaIA`, `ItemDoRepositorio`, `validarUpload` (Sprint 3) | Regras de negócio e validação de entrada (DP-01, DP-02, DP-03) | Nenhuma: não importa outras camadas nem bibliotecas (verificado por teste) | `RF-01` a `RF-11`, `RN-01` a `RN-05` |
| `src/public/` — páginas e `js/sessao.js` (Sprints 1 a 3 e entrega final) | Telas; guardar a sessão e chamar a API | Apenas `/api/...` por `fetch` | `RF-01` a `RF-09`, `RF-11`, `RNF-01` |
| `src/servicos/` — `ServicoAutenticacao` e `AdaptadorSupabaseAuth` (Sprint 5) | Operações de conta (cadastrar, entrar, recuperar e redefinir senha) e tradução dos erros do provedor para motivos do domínio | O adaptador depende de `@supabase/supabase-js`; as rotas (em `src/rotas/autenticacao.js` desde a Sprint 6) dependem só da interface `ServicoAutenticacao` | `RF-01`, `RF-02`, `RF-03`, `RN-03` |
| `src/rotas/` — `status.js` e `autenticacao.js` (Sprint 6) | Contrato HTTP da API: validar a entrada com o domínio, chamar serviços e escolher status e mensagem | `src/models/` e a interface de `src/servicos/`; recebem o serviço por parâmetro, sem conhecer o Supabase | `RF-01`, `RF-02`, `RF-03`, `RN-01`, `RN-03` |
| `src/app.js` (Sprint 6) | Montagem da aplicação: frontend estático, criação do Supabase e do adaptador, registro das rotas, 404 e tratamento de erros | Todas as camadas (é o único módulo autorizado a conhecer todas) | — |
| `src/config.js` (Sprint 6) | Leitura das variáveis de ambiente da aplicação | `dotenv` | `RN-05`, `RNF-02` |
| `src/server.js` (Sprint 6) | Apenas iniciar o servidor HTTP | `app.js`, `config.js` | — |
| `src/rotas/autenticar.js` (entrega final) | Exigir e validar o JWT antes das rotas privadas | Interface `ServicoAutenticacao` | `RNF-02` |
| `src/rotas/inicio.js`, `questoes.js`, `perfil.js`, `materiais.js` (entrega final) | Contrato HTTP das funcionalidades de estudo | `src/models/` e as interfaces de `src/servicos/repositorios.js`, recebidas por parâmetro | `RF-04` a `RF-09`, `RF-11` |
| `src/servicos/repositorios.js`, `repositorios-memoria.js`, `adaptador-supabase-dados.js` (entrega final) | Interfaces de acesso a dados e suas implementações (memória para testes, Supabase em produção) | `src/models/`; só o adaptador usa o cliente do Supabase, que recebe de `app.js` | `RF-04` a `RF-11`, `RN-04` |

> As linhas marcadas "Sprint 6" resultam da reorganização arquitetural descrita em [`docs/arquitetura/arquitetura.md`](../arquitetura/arquitetura.md) (DA-01, DA-04 e DA-05). As decisões globais ficam naquele documento; aqui fica apenas a decomposição local.

## 2. Registro de decisões

> **Registro feito na consolidação final (29/11/2026).** O arquivo da Sprint 4 foi entregue sem as decisões preenchidas (tag `sprint-04`, commit `8e34340`, que só acrescentou o protótipo). As decisões DP-01 a DP-03 abaixo foram tomadas na Sprint 3, quando os modelos de domínio foram implementados (commit [`6759133`](https://github.com/pstehling/tp-eng-software/commit/6759133)), e seguem válidas no código atual. Elas são registradas aqui para que o documento descreva a solução de fato implementada.

### DP-01 — Regras de negócio em classes de domínio puras, sem acesso a rede, banco ou HTTP

- **Contexto/problema:** a primeira versão do backend ([`server.js` em `aeaabd1`](https://github.com/pstehling/tp-eng-software/blob/aeaabd1/src/server.js)) não tinha nenhuma regra própria: as rotas repassavam os dados ao Supabase. Regras como domínio institucional (RN-01), senha forte, permissões (RN-02) e privacidade de materiais (RN-04) não tinham lugar no código, e testá-las exigiria subir servidor e rede.
- **Alternativas consideradas:** (a) escrever as regras dentro de cada rota; (b) guardar as regras no banco (restrições e funções SQL); (c) classes e funções de domínio em `src/models/`, sem dependências externas, usadas pelas rotas.
- **Decisão:** (c). `Usuario`, `Questao`, `Materia`, `ConversaIA`, `ItemDoRepositorio` e `validarUpload` concentram as regras, seguindo o diagrama de classes (`docs/modelagem/modelagem.md`).
- **Justificativa:** alta coesão (cada classe cuida de um conceito do domínio) e baixo acoplamento (o domínio não conhece Express nem Supabase, o que é verificado por teste desde a Sprint 6, DA-06). As regras ficam testáveis em milissegundos, sem I/O.
- **Consequências positivas:** as mesmas regras servem ao cadastro, à importação de questões e ao upload; 24 testes de domínio em `tests/models.test.js` e mais 4 em `tests/models-validacoes.test.js` (entrega final); quando as rotas de questões e materiais foram criadas na entrega final, as regras já existiam.
- **Trade-offs/riscos:** é preciso converter dados do banco em objetos do domínio (feito nos adaptadores, DA-07); a regra de domínios institucionais lê uma variável de ambiente, exceção documentada na DA-04.
- **Código afetado:** [`src/models/`](../../src/models/), [`tests/models.test.js`](../../tests/models.test.js)
- **Issue/PR/commit:** tarefa T-02 (sem Issue; ver `docs/backlog-produto.md`) / [PR #20](https://github.com/pstehling/tp-eng-software/pull/20) / [`6759133`](https://github.com/pstehling/tp-eng-software/commit/6759133)

### DP-02 — Validar a entrada no domínio antes de chamar qualquer serviço externo

- **Contexto/problema:** sem validação própria, um e-mail fora da UFLA criava conta no Supabase (violando a RN-01), e a mensagem de erro de senha fraca vinha em inglês, no formato do fornecedor.
- **Alternativas consideradas:** (a) validar só no navegador (HTML `required`, `minlength`); (b) deixar o Supabase validar e traduzir os erros; (c) validar no servidor com funções do domínio (`Usuario.validarCadastro`, `validarSenha`) e só então chamar o serviço.
- **Decisão:** (c), mantendo a validação do navegador apenas como conforto. O mesmo princípio foi aplicado depois a `Questao.validar` (importação, RF-08), `validarUpload` (RNF-04), `Usuario.validarPerfil` e `validarNomeItem` (entrega final).
- **Justificativa:** responsabilidade única (as rotas só tratam HTTP, o domínio decide o que é válido) e segurança (a validação do navegador pode ser contornada).
- **Consequências positivas:** e-mail não institucional é recusado com `400` sem nenhuma chamada ao Supabase (CT-01); mensagens em português e iguais em todas as telas; upload acima de 50 MB recusado antes de o arquivo ser transferido (CT-29).
- **Trade-offs/riscos:** a regra de senha existe no domínio e também no Supabase (configuração do projeto); se as duas divergirem, a mais restritiva vale.
- **Código afetado:** [`src/models/usuario.js`](../../src/models/usuario.js), [`src/models/materiais.js`](../../src/models/materiais.js), [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js), [`src/rotas/materiais.js`](../../src/rotas/materiais.js)
- **Issue/PR/commit:** T-03 (sem Issue) / [PR #20](https://github.com/pstehling/tp-eng-software/pull/20) / [`6759133`](https://github.com/pstehling/tp-eng-software/commit/6759133)

### DP-03 — A correção de uma questão é responsabilidade da própria `Questao`

- **Contexto/problema:** responder uma questão envolve conferir a alternativa, montar o registro da resposta e, depois, calcular o progresso do estudante (RF-04, RF-09). Era preciso decidir quem sabe o gabarito.
- **Alternativas consideradas:** (a) a rota compara a alternativa enviada com o gabarito; (b) um serviço "CorretorDeQuestoes" separado; (c) a própria `Questao`, que conhece suas alternativas e o gabarito, oferece `corrigir()` e devolve uma `RespostaQuestao`; o progresso é calculado por uma função pura, `calcularProgresso()`.
- **Decisão:** (c), seguindo o princípio do especialista na informação: quem tem os dados faz a operação.
- **Justificativa:** o gabarito não sai da classe para ser comparado em vários lugares (ocultamento de informação); a rota de resposta só orquestra (obtém, corrige, grava). A API envia a questão ao navegador sem o gabarito (`questaoParaEstudante`) e só o revela depois da resposta.
- **Consequências positivas:** a mesma correção serve a qualquer interface; testada sem servidor (CT-15) e pela rota (CT-22).
- **Trade-offs/riscos:** a `Questao` acumula responsabilidades (validar, corrigir, filtrar); se crescer (por exemplo, questões discursivas), a correção pode virar uma estratégia separada.
- **Código afetado:** [`src/models/questao.js`](../../src/models/questao.js), [`src/rotas/questoes.js`](../../src/rotas/questoes.js)
- **Issue/PR/commit:** [`6759133`](https://github.com/pstehling/tp-eng-software/commit/6759133) (domínio); rota na entrega final (T-13)

### DP-AUT — Isolar o provedor de autenticação atrás de uma interface do projeto (Sprint 5)

> O identificador "DP-AUT" foi mantido (em vez de renumerar para DP-04) porque já é citado no backlog, na rastreabilidade e nos arquivos das Sprints 5 e 6. Na entrega final, a mesma ideia foi estendida aos dados (DA-07 em `docs/arquitetura/arquitetura.md`).

- **Contexto/problema:** as 4 rotas de autenticação de `src/server.js` chamavam diretamente o SDK do Supabase e decidiam o status HTTP comparando o **texto em inglês** das mensagens de erro (`/already registered/i`, `'Email not confirmed'`). A RN-03 (conta não verificada → 403) dependia de uma frase do fornecedor, e os testes precisavam imitar o SDK. Detalhes em [`docs/padroes/padroes-de-projeto.md`](../padroes/padroes-de-projeto.md), seção 1.
- **Alternativas consideradas:** (a) manter as chamadas nas rotas e só trocar `error.message` por `error.code`; (b) funções utilitárias de tradução de erro; (c) Facade; (d) interface do domínio + adaptador (padrão Adapter).
- **Decisão:** (d) — interface `ServicoAutenticacao` com motivos de falha do domínio (`MOTIVOS_FALHA_AUTENTICACAO`) e um adaptador `AdaptadorSupabaseAuth`, que é o único arquivo do backend a conhecer o Supabase. As rotas obtêm o serviço por `obterServicoAutenticacao()`, que aceita injeção em `app.locals.servicoAutenticacao`.
- **Justificativa:** reduz o acoplamento das rotas a detalhes instáveis do fornecedor (Cap. 5, acoplamento ruim/evolutivo); aplica a inversão de dependências ("prefira interfaces a classes") e o ocultamento de informação; dá às rotas uma única responsabilidade (contrato HTTP); torna as rotas testáveis sem o Supabase.
- **Consequências positivas:** erros identificados por `error.code`, estável; mudança de fornecedor restrita a um arquivo; contrato HTTP com o frontend inalterado; 33 testes anteriores continuam passando e 12 novos cobrem o adaptador e as rotas com outra implementação.
- **Trade-offs/riscos:** dois arquivos e uma indireção a mais; a interface é só verificada em tempo de execução (JavaScript); a interface foi desenhada a partir dos fluxos do Supabase; falha de rede no login ainda responde 401 (comportamento anterior mantido).
- **Código afetado:** [`src/servicos/servico-autenticacao.js`](../../src/servicos/servico-autenticacao.js), [`src/servicos/adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js), [`src/server.js`](../../src/server.js), [`tests/adaptador-autenticacao.test.js`](../../tests/adaptador-autenticacao.test.js)
- **Issue/PR/commit:** [#21](https://github.com/pstehling/tp-eng-software/issues/21) (T-05) / [PR #29](https://github.com/pstehling/tp-eng-software/pull/29) (`sprint-5v1` → `main`) / [`83d132c`](https://github.com/pstehling/tp-eng-software/commit/83d132c), [`53f0ae0`](https://github.com/pstehling/tp-eng-software/commit/53f0ae0)

## 3. Antes e depois

Quando houver refatoração, mostre evidência concreta:

| Aspecto | Antes | Depois | Benefício observado |
|---|---|---|---|
| Validação do cadastro (DP-02) | Nenhuma regra própria: qualquer e-mail ia direto ao Supabase — [`server.js` em `aeaabd1`, L21–26](https://github.com/pstehling/tp-eng-software/blob/aeaabd1/src/server.js#L21-L26) | `Usuario.validarCadastro()` antes de chamar o serviço — [`rotas/autenticacao.js`](../../src/rotas/autenticacao.js) | RN-01 cumprida; erro `400` em português sem chamada externa (CT-01) |
| Conhecimento do SDK do Supabase (DP-AUT) | 4 rotas com 5 chamadas `supabase.auth.*` — [`server.js` em `8e34340`](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L59) | Só em [`adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js) | Ponto único de mudança; rotas tratam só HTTP |
| Detecção de "conta não verificada" (RN-03) | `error.message === 'Email not confirmed'` — [linha 94](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L94) | `error.code === 'email_not_confirmed'` no adaptador | Regra não quebra se o fornecedor mudar a frase (coberto por teste) |
| Testes das rotas | Precisavam imitar o SDK e suas mensagens | Podem injetar qualquer implementação de `ServicoAutenticacao` | Rotas testáveis sem Supabase |
| Organização do backend (Sprint 6) | [`server.js` com 178 linhas](https://github.com/pstehling/tp-eng-software/blob/53f0ae0/src/server.js) acumulando configuração, criação do Supabase, rotas e inicialização | `config.js`, `app.js`, `rotas/status.js`, `rotas/autenticacao.js` e `server.js` só para iniciar | Cada módulo com um motivo para mudar; rotas reutilizáveis em outro app (teste em `tests/arquitetura.test.js`) |

## 4. Verificação dos princípios

- [x] Cada módulo possui responsabilidade identificável (tabela da seção 1).
- [x] Dependências desnecessárias foram reduzidas (DP-01, DP-AUT; regras verificadas por `tests/regras-arquitetura.test.js`).
- [x] Nomes representam o domínio e o comportamento (classes e funções em português do domínio: `Questao.corrigir`, `validarUpload`, `calcularProgresso`).
- [x] A decisão aparece no código, não apenas neste documento (links em "Código afetado").
- [ ] O grupo consegue explicar alternativas e consequências — **a confirmar pelo grupo** antes do vídeo final.

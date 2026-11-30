# Product Backlog

> O backlog operacional deve ser mantido no **GitHub Project**, por meio de Issues. Este documento explica a convenção adotada e apresenta uma visão rastreável dos itens.
>
> **Última atualização:** entrega final — 29/11/2026.

## 1. Link do GitHub Project

[`https://github.com/users/pstehling/projects/2`](https://github.com/users/pstehling/projects/2)

As 10 issues iniciais foram criadas no repositório [`github.com/pstehling/tp-eng-software`](https://github.com/pstehling/tp-eng-software) (Issue 01 a Issue 10 = `#1` a `#10`). **Pendência restante:** confirmar que todas as 10 issues foram efetivamente adicionadas ao quadro do Project acima (criar a issue no repositório não a adiciona automaticamente ao Project).

## 2. Campos obrigatórios no Project

Cada item deve possuir, no mínimo:

- título claro;
- tipo (`user-story`, `task`, `bug`, `documentation`, `test` etc.);
- prioridade;
- responsável;
- sprint;
- status;
- critério de aceitação ou conclusão;
- requisito relacionado, quando aplicável.

Os estados utilizados no quadro são: **A fazer**, **Em andamento**, **Em revisão** e **Concluído** (conforme exigido no regulamento do trabalho, seção 6.2).

## 3. Estratégia de priorização

A priorização adotada pelo grupo combina três critérios, nesta ordem:

1. **Valor para o usuário**  funcionalidades que resolvem diretamente a dor central do problema (dispersão de material e falta de banco de questões organizado) recebem prioridade **Alta**: cadastro/login (RF-01 a RF-03), listagem e banco de questões (RF-06 a RF-09) e organização de materiais (RF-11).
2. **Dependência técnica**  itens que bloqueiam outros entram antes na sequência: autenticação (RF-02/RF-03) precisa existir antes de perfil (RF-05) e antes de qualquer tela que exija usuário logado (RF-04, RF-06 em diante); o povoamento do banco de questões (RF-08) precisa vir antes da resolução de questões (RF-09) ter conteúdo para exibir.
3. **Risco e complexidade**  funcionalidades que dependem de serviços externos ou de maior incerteza técnica (chat com IA RF-10) recebem prioridade **Média** e ficam posicionadas depois do núcleo de estudo (questões e materiais), para não travar o cronograma caso a integração externa apresente problemas.

Essa ordem é a mesma refletida na coluna "Prioridade" de `docs/requisitos/requisitos.md` e na divisão por sprint das issues do grupo (Sprint 1: autenticação; Sprint 2: núcleo de navegação e banco de questões; Sprint 3: questão, IA e materiais).

## 4. Visão resumida do backlog

| ID | Link da Issue | Tipo | Descrição curta | Prioridade | Requisito | Sprint | Responsáveis previstos | Estado final |
|---|---|---|---|---|---|---|---|---|
| `T-01` | — | Tarefa técnica | Estruturar esqueleto executável da aplicação (Node.js/Express, endpoint `/api/status`, páginas estáticas iniciais) | Alta | — | 1 | Grupo | **Concluído** (verificado localmente em 14/09/2026 — ver seção 4 de `docs/sprints/sprint-01.md`) |
| `US-01` | [`#1`](https://github.com/pstehling/tp-eng-software/issues/1) | História | Tela de Login | Alta | RF-02, RNF-02 | 1 | @gabrielrooocha, @joaovitormv | **Implementado** ([PR #15](https://github.com/pstehling/tp-eng-software/pull/15); regras de domínio e testes na Sprint 3) |
| `US-02` | [`#2`](https://github.com/pstehling/tp-eng-software/issues/2) | História | Tela de Autenticação (cadastro e verificação de conta) | Alta | RF-01, RF-03, RNF-02 | 1 | @joaovitormv, @IsadoraRB-dge | **Implementado** ([PR #15](https://github.com/pstehling/tp-eng-software/pull/15); regras de domínio e testes na Sprint 3) |
| `US-03` | [`#3`](https://github.com/pstehling/tp-eng-software/issues/3) | História | Tela Inicial do Usuário | Alta | RF-04, RNF-01, RNF-03 | 2 | @gabrielrooocha, @pstehling | **Implementado** na entrega final (`/inicio.html`, `GET /api/inicio`; CT-23) |
| `US-04` | [`#4`](https://github.com/pstehling/tp-eng-software/issues/4) | História | Tela de Perfil | Média | RF-05, RNF-02 | 2 | @IsadoraRB-dge, @gabrielrooocha | **Implementado** na entrega final (`/perfil.html`; CT-26, CT-27) |
| `US-05` | [`#5`](https://github.com/pstehling/tp-eng-software/issues/5) | História | Tela de Matéria | Alta | RF-06, RNF-03 | 2 | @gabrielcarvalho28, @pstehling | **Implementado** na entrega final (`/materias.html`; CT-20) |
| `US-06` | [`#6`](https://github.com/pstehling/tp-eng-software/issues/6) | História | Tela de Banco de Questões | Alta | RF-07, RNF-03 | 2 | @IsadoraRB-dge, @gabrielrooocha | **Implementado** na entrega final (`/questoes.html`; CT-21) |
| `US-07` | [`#7`](https://github.com/pstehling/tp-eng-software/issues/7) | História | Povoar Banco de Questões | Alta | RF-08, RNF-02 | 2 | @pstehling, @gabrielcarvalho28 | **Implementado parcialmente** na entrega final (importação JSON em `/admin.html`; CSV não; CT-24, CT-25) |
| `US-08` | [`#8`](https://github.com/pstehling/tp-eng-software/issues/8) | História | Tela de Questão (correção e explicação) | Alta | RF-09, RF-10, RNF-01 | 3 | @joaovitormv, @gabrielrooocha | **Implementado** na entrega final (correção, gabarito e histórico, CT-22; botões "Pedir uma dica à IA" e "Tirar dúvida com a IA", que abrem o chat com a questão como contexto, T-15) |
| `US-09` | [`#9`](https://github.com/pstehling/tp-eng-software/issues/9) | História | Tela de Conversa com a IA | Média | RF-10, RNF-03 | 3 | @IsadoraRB-dge, @joaovitormv | **Implementado** na entrega final (T-15): chat com o Google Gemini, contexto da questão ou da matéria, alerta amigável e botão de reenviar quando a IA falha (CT-32 a CT-35) |
| `US-10` | [`#10`](https://github.com/pstehling/tp-eng-software/issues/10) | História | Organização de Materiais Próprios | Alta | RF-11, RNF-01, RNF-04 | 3 | @pstehling, @gabrielcarvalho28 | **Implementado** na entrega final (`/materiais.html`; CT-28 a CT-30) |
| `T-02` | — | Tarefa técnica | Implementar os modelos de domínio do diagrama de classes (`src/models/`) com testes automatizados | Alta | RF-01 a RF-11, RN-01 a RN-05 | 3 | Grupo | **Concluído** (33 testes aprovados — ver `docs/sprints/sprint-03.md`) |
| `T-03` | — | Tarefa técnica | Integrar `Usuario` ao fluxo de cadastro/login e corrigir dependências e rotas do fluxo de autenticação | Alta | RF-01, RF-02, RF-03, RN-01 | 3 | Grupo | **Concluído** |
| `T-04` | — | Documentação | Versionar arquivos-fonte (`.mmd`) e imagens (`.png`) dos diagramas em `docs/modelagem/imagens/` | Média | — | 3 | Grupo | **Concluído** |
| `T-05` | [`#21`](https://github.com/pstehling/tp-eng-software/issues/21) | Tarefa técnica | Aplicar o padrão Adapter à autenticação: isolar o Supabase Auth atrás de `ServicoAutenticacao`, identificar erros por código e validar com testes (PP-01, DP-AUT) | Alta | RF-01, RF-02, RF-03, RN-03 | 5 | @pstehling | **Concluído** (45 testes aprovados — ver `docs/padroes/padroes-de-projeto.md`) |
| `T-06` | [`#22`](https://github.com/pstehling/tp-eng-software/issues/22) | Débito técnico | Diferenciar falha de comunicação com o provedor de "credenciais inválidas" no login (hoje ambas respondem `401`); a mudança fica restrita a `AdaptadorSupabaseAuth` | Média | RF-02 | 7 | @gabrielrooocha | **Concluído** (corrigido e validado no CT-06 na Sprint 7 — ver `docs/testes/plano-de-testes.md`) |
| `T-07` | [`#23`](https://github.com/pstehling/tp-eng-software/issues/23) | Tarefa técnica | Documentar a arquitetura (`docs/arquitetura/arquitetura.md`) e reorganizar o backend em camadas: `config.js`, `app.js`, `rotas/` e `server.js` só para iniciar; tratamento centralizado de erros; testes automatizados das regras de dependência entre camadas; execução a partir da raiz | Alta | RNF-01 a RNF-04 | 6 | @pstehling | **Concluído** (58 testes aprovados — ver `docs/arquitetura/arquitetura.md`, seção 11) |
| `T-08` | [`#24`](https://github.com/pstehling/tp-eng-software/issues/24) | Débito técnico (arquitetural) | Proteger rotas privadas com o JWT do Supabase (RNF-02): o login deve devolver a sessão, o frontend deve enviá-la e um middleware em `src/rotas/` deve responder `401` sem token válido | Alta | RNF-02, RF-02, RN-04 | Entrega final | @pstehling | **Concluído** na entrega final (middleware `src/rotas/autenticar.js`, sessão e logout; CT-16 a CT-19) |
| `T-09` | [`#25`](https://github.com/pstehling/tp-eng-software/issues/25) | Débito técnico (arquitetural) | Implementar a persistência de questões, respostas e materiais no PostgreSQL e no Storage do Supabase (DA-07), atrás de uma interface em `src/servicos/` | Alta | RF-04 a RF-11 | Entrega final | @pstehling | **Concluído** na entrega final (`src/servicos/adaptador-supabase-dados.js`, `src/banco/esquema.sql`; CT-31) — falta rodar os scripts SQL no projeto Supabase do grupo |
| `T-10` | [`#26`](https://github.com/pstehling/tp-eng-software/issues/26) | Tarefa técnica | Publicar a aplicação no Render (DA-08), configurar `APP_URL` e as URLs de redirecionamento no Supabase | Média | — | 8 | Grupo | **Não concluído**: depende de criar o serviço na conta do grupo no Render (o código já está pronto; ver `docs/arquitetura/arquitetura.md`, seção 8) |
| `T-11` | [`#27`](https://github.com/pstehling/tp-eng-software/issues/27) | Débito técnico (segurança) | Retirar `src/.env` do versionamento e gerar novas chaves no Supabase (as atuais estão no histórico do git desde o commit `aeaabd1`) | Alta | RNF-02 | 8 | `@IsadoraRB-dge` | **Concluído na Sprint 8** (`git rm --cached src/.env`); geração de novas chaves no Supabase pendente |
| `T-12` | [`#30`](https://github.com/pstehling/tp-eng-software/issues/30) | Tarefa técnica / Documentação | Planejar e executar a estratégia de testes da aplicação: plano de testes (`docs/testes/plano-de-testes.md`), 15 casos de teste formais (CT-01 a CT-15), 60 testes automatizados e evidências de execução | Alta | RF-01 a RF-11, RNF-01 a RNF-04 | 7 | @gabrielrooocha | **Concluído** (60 testes aprovados — ver `docs/testes/evidencias-testes.md`) |
| `T-13` | Issue a criar | Tarefa técnica | Entrega final: telas e rotas de tela inicial, perfil, matérias, banco de questões, resolução, importação JSON e materiais, com testes CT-20 a CT-31 | Alta | RF-04 a RF-09, RF-11, RNF-04 | Entrega final | @pstehling | **Concluído** (106 testes aprovados ao fim do T-13 — ver `docs/evidencias/entrega-final-testes.txt`) |
| `T-15` | Issue a criar | Tarefa técnica | Entrega final: chat com IA (RF-10) — interface `ServicoIA`, adaptador do Google Gemini com troca de modelo, rota `POST /api/chat`, página `chat.html` e testes CT-32 a CT-35 | Média | RF-10, RN-05, RNF-02 | Entrega final | @pstehling | **Concluído** (132 testes aprovados; teste manual com o Gemini real em `docs/evidencias/entrega-final-chat-ia.txt`) |
| `T-14` | Issue a criar | Documentação | Entrega final: slides em `slides/`, vídeo no YouTube (7 a 10 min) e tag `versao-final` | Alta | — | Entrega final | Grupo | **Em andamento**: roteiro e slides prontos; gravação, link do vídeo e tag dependem do grupo |

Isso totaliza **25 itens** (15 tarefas técnicas/documentação/débito + 10 histórias). Os itens T-02 a T-04 surgiram durante a modelagem da Sprint 3; T-05 e T-06, na Sprint 5; T-07 a T-11, na análise arquitetural da Sprint 6; T-12, na estratégia de testes da Sprint 7; T-13 a T-15, na entrega final.

### 4.1 Itens priorizados para a etapa corrente (entrega final, 24/11 a 30/11/2026)

| Item | Motivo da prioridade | Situação |
|---|---|---|
| `T-08` — proteger rotas privadas com JWT | RNF-02 não atendido; precisava existir antes de guardar dados pessoais (R-03) | Concluído |
| `T-09` — persistência de questões, perfis e materiais | Bloqueava RF-04 a RF-11 (R-04) | Concluído no código; scripts SQL a rodar no Supabase do grupo |
| `T-13` — telas e rotas das funcionalidades de estudo | Sem elas a demonstração final mostraria só o fluxo de conta | Concluído |
| `T-15` — chat com IA (RF-10) | Único requisito funcional ainda não atendido; o grupo conseguiu uma chave do Google Gemini no último dia | Concluído |
| `T-14` — slides, vídeo e tag `versao-final` | Itens obrigatórios da entrega final | Em andamento (depende do grupo) |
| `T-10` — publicação no Render | Desejável para a demonstração, mas não obrigatória (a aplicação roda localmente) | Não concluído |

Prioridades de T-06 e T-08 a T-11 definidas pelo Scrum Master em 09/11/2026 ([ata](reunioes/2026-11-09-decisoes-sprint-06.md)). Na Sprint 7, o foco foi a formalização da estratégia de testes e a resolução do defeito de rede T-06. Na Sprint 8 foi concluído o T-11, e T-08 e T-09 ficaram para a entrega final, onde foram concluídos.

## 5. Definition of Ready

Um item está pronto para entrar em uma sprint quando:

- [x] possui descrição compreensível;
- [x] tem valor ou objetivo identificável;
- [x] possui critério de aceitação/conclusão;
- [x] dependências principais foram registradas;
- [x] foi estimado de acordo com a convenção do grupo.

## 6. Definition of Done

Um item está concluído quando:

- [ ] atende aos critérios de aceitação;
- [ ] foi revisado por outro integrante (Pull Request);
- [ ] está integrado à branch `main`;
- [ ] possui testes/evidências quando aplicável;
- [ ] atualizou a documentação afetada;
- [ ] está relacionado ao arquivo da sprint correspondente.

## 7. Histórico de refinamento

| Sprint | Itens criados/divididos/removidos | Motivo | Evidência |
|---|---|---|---|
| Sprint 1 | Backlog inicial estruturado com 1 tarefa técnica (T-01) e as 10 histórias de usuário (US-01 a US-10), mapeadas a partir dos requisitos funcionais levantados. | Consolidar o levantamento de requisitos do grupo em itens rastreáveis e priorizados, conforme exigido pelo regulamento (mínimo de dez itens). | |
| Sprint 2 | Nenhum item novo criado; backlog revisado para confirmar consistência entre requisitos (RF/RNF) e histórias já previstas. As 10 issues iniciais (US-01 a US-10) foram criadas no GitHub como `#1` a `#10`. | Os requisitos funcionais e não funcionais foram detalhados e formalizados em `docs/requisitos/requisitos.md` nesta sprint, sem alterar o escopo das histórias já previstas na Sprint 1; as issues foram migradas do material de apoio para o GitHub para tornar o backlog rastreável. | `docs/requisitos/requisitos.md`, [issues #1–#10](https://github.com/pstehling/tp-eng-software/issues) |
| Sprint 3 | Criadas as tarefas T-02 a T-04; US-01 e US-02 passaram a "Implementado". | A modelagem mostrou que a documentação citava `src/models/` e `tests/models.test.js`, que ainda não existiam, e que o fluxo de autenticação precisava de ajustes (dependências ausentes no `package.json`, rota de recuperação de senha divergente entre frontend e backend). | `docs/modelagem/modelagem.md`, [PR #15](https://github.com/pstehling/tp-eng-software/pull/15) |
| Sprint 5 | Criadas a tarefa T-05 (concluída) e o débito técnico T-06. | A análise de padrões encontrou as rotas de autenticação acopladas ao SDK do Supabase e dependentes do texto das mensagens de erro (T-05). Ao aplicar o Adapter, verificou-se que uma falha de rede no login é respondida como credenciais inválidas; o comportamento foi mantido para não alterar o contrato nesta sprint e registrado como T-06. | `docs/padroes/padroes-de-projeto.md`, `docs/projeto/decisoes-de-projeto.md` (DP-AUT) |
| Sprint 6 | Criadas a tarefa T-07 (concluída) e os débitos T-08 a T-11. | A documentação da arquitetura confrontou os RNF com o código: a proteção de rotas por JWT (RNF-02) não existe (T-08), a persistência de questões e materiais não está definida (T-09), a aplicação não está publicada (T-10) e as chaves do Supabase estão versionadas (T-11). Em 09/11/2026, os itens foram priorizados (segurança primeiro) e as tecnologias de T-09 e T-10 foram escolhidas. | `docs/arquitetura/arquitetura.md` (seções 5, 7 e 9), [ata de 09/11/2026](reunioes/2026-11-09-decisoes-sprint-06.md) |
| Sprint 7 | Criada a tarefa T-12 (concluída) e concluído o débito/defeito T-06. | A estratégia de testes exigiu formalização do plano de testes, mapeamento dos casos CT-01 a CT-15 e primeiras execuções verificáveis. Durante os testes de tolerância a falhas do fluxo de autenticação, o defeito T-06 foi reproduzido, corrigido no adaptador e na rota de login, e retestado com sucesso. | `docs/testes/plano-de-testes.md`, `docs/testes/evidencias-testes.md`, [Issue #22](https://github.com/pstehling/tp-eng-software/issues/22), [Issue #30](https://github.com/pstehling/tp-eng-software/issues/30) |
| Sprint 8 | Concluído o débito T-11 (remoção do `.env`); T-08, T-09 e T-10 mantidos como pendências da versão final. | A validação final priorizou confrontar requisitos com resultados de teste e tratar o defeito de segurança de maior risco (R-02). | `docs/testes/evidencias-testes.md` (seção 7), `docs/sprints/sprint-08.md`, [Issue #27](https://github.com/pstehling/tp-eng-software/issues/27) |
| Entrega final | Concluídos T-08 e T-09; criados T-13 (concluído) e T-14 (em andamento); US-03 a US-10 implementadas; criado e concluído T-15 (chat com IA, US-09). | Fechar o produto para a demonstração final: as histórias de maior prioridade dependiam de sessão (T-08) e de persistência (T-09). O chat com IA, de prioridade Média, entrou por último, quando o grupo conseguiu uma chave do Google Gemini. | `docs/arquitetura/arquitetura.md` (DA-07, DA-09, seção 12), `docs/testes/evidencias-testes.md` (seção 8), `docs/sprints/sprint-08.md` |

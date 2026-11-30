# Evidências e resultados dos testes

> **Acompanhamento de testes das Sprints 7, 8 e da entrega final.** Consolida o planejamento executado, o histórico das execuções, o tratamento dos defeitos identificados e a situação final dos requisitos (seção 8.4).

---

## 1. Resumo executivo (Sprint 7)

| Total planejado | Executado | Aprovado | Reprovado | Não executado |
|---:|---:|---:|---:|---:|
| 15 | 15 | 15 | 0 *(1 corrigido)* | 0 |

- **Bateria automatizada:** 60 testes automatizados em 13 suítes, 100% aprovados (`pass: 60, fail: 0`).
- **Defeitos tratados:** 1 defeito identificado e corrigido no ciclo (Issue [#22](https://github.com/pstehling/tp-eng-software/issues/22) — `T-06`).

---

## 2. Resultados por caso de teste

| Caso | Requisito / Risco | Resultado | Data / Tag | Evidência | Observação |
|---|---|:---:|---|---|---|
| `CT-01` | `RF-01`, `RN-01` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | E-mails fora do domínio institucional são barrados com 400 antes do provedor. |
| `CT-02` | `RF-01`, `RF-03` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Cadastro válido cria usuário em `PENDENTE_VERIFICACAO` e devolve 201. |
| `CT-03` | `RF-01`, `US-02` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | E-mail duplicado responde 409 tanto com erro de API quanto com usuário fictício. |
| `CT-04` | `RF-02`, `RN-03` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Conta pendente de confirmação recebe 403 e aviso para checar caixa de entrada. |
| `CT-05` | `RF-02`, `US-01` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Credenciais incorretas respondem 401 com mensagem genérica (segurança). |
| `CT-06` | `RF-02`, `R-01` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Falha no provedor externo devolve 503 claro; defeito T-06 corrigido e retestado. |
| `CT-07` | `RF-02`, `US-01` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Login com credenciais válidas responde 200 e rota de redirecionamento. |
| `CT-08` | `RF-03`, `US-02` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Solicitação de recuperação repassa URL de redirecionamento correta. |
| `CT-09` | `RF-03` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Token inválido/expirado devolve 401 sem disparar atualização de senha. |
| `CT-10` | `RF-01`, `RF-03` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Senha fora da regra (mínimo 8 caracteres e dígito) é rejeitada na rota com 400. |
| `CT-11` | `DA-04`, `RNF-02` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Endpoint `/api/status` responde 200 e informa estado de configuração sem expor segredos. |
| `CT-12` | `DA-01`, `DA-06` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Regras de dependência em camadas verificadas (domínio independente, serviços sem HTTP). |
| `CT-13` | `DA-04`, `RN-05` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Frontend em `src/public/` totalmente desacoplado do SDK do Supabase e sem chaves embutidas. |
| `CT-14` | `DA-05` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | Rota 404 estruturada em JSON; erro 500 não derruba a execução do servidor. |
| `CT-15` | `RF-07` a `RF-11` | **Aprovado** | 16/11/2026 (`sprint-07`) | [`sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt) | 21 asserções de domínio (Questao, Materiais, ConversaIA) aprovadas sem I/O. |

---

## 3. Defeitos encontrados e tratados

| Issue | Severidade | Caso que revelou | Situação | Correção | Reteste |
|---|:---:|:---:|:---:|---|:---:|
| [#22](https://github.com/pstehling/tp-eng-software/issues/22) (`T-06`) | **Média** | `CT-06` | **Corrigido** | `AdaptadorSupabaseAuth` passou a identificar `credenciaisInvalidas()` de forma explícita e devolver `ERRO_SERVICO` para quedas de rede/provedor; rota `/api/login` passou a responder `503`. | **Aprovado** (coberto por 2 novos testes). Falha antes da correção: [`sprint-07-testes-defeito-ct06.txt`](../evidencias/sprint-07-testes-defeito-ct06.txt); commit [`f505890`](https://github.com/pstehling/tp-eng-software/commit/f505890). |
---

## 4. Requisitos × resultado verificado

| Requisito | Situação na Sprint 7 | Casos / Evidências | Justificativa ou limitação |
|---|:---:|---|---|
| `RF-01` | **Atendido** | `CT-01`, `CT-02`, `CT-03`, `CT-10` | Cadastro, rejeição de e-mail não institucional e validação de duplicidade validados ponta a ponta. |
| `RF-02` | **Atendido (parcial)** | `CT-04`, `CT-05`, `CT-06`, `CT-07` | Login com sucesso, bloqueio por e-mail pendente, credenciais inválidas e resiliência a quedas validados. Logout ainda pendente. |
| `RF-03` | **Atendido** | `CT-02`, `CT-08`, `CT-09`, `CT-10` | Envio de confirmação, solicitação de redefinição e validação de token cobertos. |
| `RF-04` a `RF-11` | **Modelado (regras aprovadas)** | `CT-15` | Entidades de domínio testadas; telas e rotas de persistência aguardam Sprints subsequentes. |
| `RNF-01` | **Pendente de auditoria** | — | Interface servida estaticamente; auditoria Lighthouse alocada para Sprint 8. |
| `RNF-02` | **Atendido (parcial)** | `CT-10`, `CT-11`, `CT-13` | Hash gerenciado pelo Supabase Auth; variáveis isoladas; proteção de rotas privadas por JWT pendente (`T-08`). |
| `RNF-03` | **Verificado preliminarmente** | `CT-11` | Suíte completa roda em menos de 2 segundos localmente. Testes de carga previstos para Sprint 8. |
| `RNF-04` | **Atendido no domínio** | `CT-15` | Regras de tipo de arquivo e limite de 50 MB validadas em `tests/models.test.js`. |

---

## 5. Evidências da execução

Os logs completos de execução estão versionados em:
- [`docs/evidencias/sprint-07-testes-antes.txt`](../evidencias/sprint-07-testes-antes.txt): execução inicial dos 58 testes antes da correção de T-06.
- [`docs/evidencias/sprint-07-testes-depois.txt`](../evidencias/sprint-07-testes-depois.txt): execução dos 60 testes aprovados, incluindo a validação de tolerância a falhas do caso CT-06.

---

## 6. Limitações conhecidas e trabalho futuro (Sprint 8)

1. **Persistência de Questões e Materiais (`T-09`):** A Sprint 8 consolidará a estratégia de banco de dados ou mock persistente.
2. **Proteção de Rotas com JWT (`T-08`):** Middleware de validação de token de sessão para rotas privadas.
3. **Auditoria de Acessibilidade (`RNF-01`):** Execução automatizada de relatórios Lighthouse sobre as páginas `src/public/`.
4. **Testes de Desempenho e Carga (`RNF-03`):** Medição formal de tempos de resposta da API sob concorrência.

---

## 7. Consolidação final (Sprint 8)

Execução final em 23/11/2026, na branch `main` (tag `sprint-08`). Saída completa em [`docs/evidencias/sprint-08-testes-final.txt`](../evidencias/sprint-08-testes-final.txt).

> Seção reformatada na entrega final (tabelas e títulos tinham perdido a marcação Markdown no commit `fa1b9e5`); o conteúdo é o mesmo registrado na Sprint 8.

### 7.1 Resultados quantificados

| Item | Planejado | Executado | Aprovado | Reprovado | Não executado |
|---|---:|---:|---:|---:|---:|
| Casos de teste formais (CT-01 a CT-15) | 15 | 15 | 15 | 0 | 0 |
| Testes automatizados (13 suítes) | 60 | 60 | 60 | 0 | 0 |
| Verificações não funcionais previstas para a Sprint 8 | 2 | 0 | 0 | 0 | 2 |

As 2 verificações não executadas são a auditoria de acessibilidade do RNF-01 (Lighthouse) e o teste de carga do RNF-03. Nenhuma das duas tem ferramenta configurada no projeto, por isso não houve execução e elas não entram como aprovadas.

### 7.2 Situação dos requisitos na Sprint 8

| Requisito | Situação na Sprint 8 | Casos / evidência | Justificativa |
|---|:---:|---|---|
| `RF-01` | Atendido | CT-01, CT-02, CT-03, CT-10 | Cadastro com e-mail institucional, bloqueio de duplicidade e validação de senha aprovados. |
| `RF-02` | Parcial | CT-04 a CT-07 | Login, bloqueio de conta pendente e falha do provedor (503) aprovados; o logout não foi implementado. |
| `RF-03` | Atendido | CT-02, CT-08, CT-09, CT-10 | Confirmação de conta, pedido de redefinição e validação de token aprovados. |
| `RF-04`, `RF-07` a `RF-11` | Parcial | CT-15 | Regras de domínio implementadas e testadas; não há telas nem persistência (T-09 pendente). |
| `RF-05`, `RF-06` | Não atendido | — | Só modelados no diagrama de classes; sem código de tela, rota ou teste específico. |
| `RNF-01` | Não verificado | — | Auditoria de acessibilidade não executada. |
| `RNF-02` | Parcial | CT-10, CT-11, CT-13 | Senhas no Supabase Auth, segredos fora do frontend e `.env` fora do versionamento (T-11); rotas privadas ainda sem JWT (T-08). |
| `RNF-03` | Parcial | CT-11 | Suíte completa roda em cerca de 1 s; sem teste de carga. |
| `RNF-04` | Parcial | CT-15 | Tipo e limite de 50 MB validados no domínio; upload real não implementado. |

Resumo dos 15 requisitos (11 RF + 4 RNF) na Sprint 8: 2 atendidos (RF-01, RF-03), 10 parciais (RF-02, RF-04, RF-07 a RF-11, RNF-02 a RNF-04), 2 não atendidos (RF-05, RF-06) e 1 não verificado (RNF-01).

### 7.3 Defeitos, correções e retestes

| Issue | Defeito | Correção | Reteste | Evidência |
|---|---|---|---|---|
| [#22](https://github.com/pstehling/tp-eng-software/issues/22) (T-06) | Falha de rede no login era respondida como credencial inválida (401) | Commit [`f505890`](https://github.com/pstehling/tp-eng-software/commit/f505890): adaptador devolve `ERRO_SERVICO` e a rota responde 503 | CT-06 aprovado | [falha](../evidencias/sprint-07-testes-defeito-ct06.txt) · [correção](../evidencias/sprint-07-testes-depois.txt) · [final](../evidencias/sprint-08-testes-final.txt) |
| [#27](https://github.com/pstehling/tp-eng-software/issues/27) (T-11) | `src/.env` com chaves reais versionado desde o commit `aeaabd1` | Sprint 8: `git rm --cached src/.env` (o `.gitignore` já cobria o arquivo), commit [`fa1b9e5`](https://github.com/pstehling/tp-eng-software/commit/fa1b9e5) | `git ls-files src/.env` sem saída; suíte segue 60/60 | [final](../evidencias/sprint-08-testes-final.txt) |

Observação sobre o T-11: as chaves antigas continuam no histórico do git. A correção só fica completa quando novas chaves forem geradas no painel do Supabase.

### 7.4 Limitações registradas na Sprint 8

- Logout não implementado (RF-02).
- Telas e persistência de questões, progresso, perfil, IA e materiais não implementadas (RF-04 a RF-11, T-09).
- Rotas privadas sem verificação de JWT (T-08).
- Aplicação não publicada, só executável localmente (T-10).
- Auditoria de acessibilidade e teste de carga não executados (RNF-01, RNF-03).
- Chaves do Supabase ainda não regeneradas após a remoção do `.env` (T-11).

---

## 8. Entrega final (29/11/2026)

Execução em 29/11/2026, Node.js v24.11.0, com as alterações da entrega final (T-08, T-09, T-13). Saída completa em [`docs/evidencias/entrega-final-testes.txt`](../evidencias/entrega-final-testes.txt) (o arquivo foi gravado de novo em 30/11, já com os testes do chat, seção 9: a execução de 29/11 está no histórico do git). Os casos estão especificados em [`plano-de-testes.md`](plano-de-testes.md), seção 8.

### 8.1 Resultados quantificados

| Item | Planejado | Executado | Aprovado | Reprovado | Não executado |
|---|---:|---:|---:|---:|---:|
| Casos de teste formais (CT-01 a CT-31) | 31 | 31 | 31 | 0 | 0 |
| Testes automatizados (12 arquivos) | 106 | 106 | 106 | 0 | 0 |
| Verificações não funcionais (Lighthouse do RNF-01, carga do RNF-03) | 2 | 0 | 0 | 0 | 2 |
| Verificação manual do fluxo novo com o Supabase real (tabelas da DA-07) | 1 | 0 | 0 | 0 | 1 |

A verificação manual com o banco real não foi executada porque depende de o grupo rodar `src/banco/esquema.sql` e `dados-iniciais.sql` no projeto Supabase. Até lá, o adaptador de dados está verificado só pelo CT-31, com um cliente falso.

### 8.2 Resultados por caso (CT-16 a CT-31)

| Caso | Requisito / Risco | Resultado | Arquivo de teste |
|---|---|:---:|---|
| `CT-16` | `RNF-02`, `T-08` | **Aprovado** | [`tests/sessao.test.js`](../../tests/sessao.test.js) |
| `CT-17` | `RNF-02`, `R-01` | **Aprovado** | [`tests/sessao.test.js`](../../tests/sessao.test.js) |
| `CT-18` | `RF-02`, `US-01` | **Aprovado** | [`tests/sessao.test.js`](../../tests/sessao.test.js) |
| `CT-19` | `RF-02` | **Aprovado** | [`tests/sessao.test.js`](../../tests/sessao.test.js) |
| `CT-20` | `RF-06` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-21` | `RF-07`, `US-06` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-22` | `RF-09`, `US-08` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-23` | `RF-04`, `US-03` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-24` | `RF-08`, `RN-02` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-25` | `RF-08`, `US-07` | **Aprovado** | [`tests/questoes.test.js`](../../tests/questoes.test.js) |
| `CT-26` | `RF-05`, `US-04`, `RN-02` | **Aprovado** | [`tests/perfil.test.js`](../../tests/perfil.test.js) |
| `CT-27` | `RF-05`, `US-04` | **Aprovado** | [`tests/perfil.test.js`](../../tests/perfil.test.js) |
| `CT-28` | `RF-11`, `US-10` | **Aprovado** | [`tests/materiais.test.js`](../../tests/materiais.test.js) |
| `CT-29` | `RF-11`, `RNF-04` | **Aprovado** | [`tests/materiais.test.js`](../../tests/materiais.test.js) |
| `CT-30` | `RN-04` | **Aprovado** | [`tests/materiais.test.js`](../../tests/materiais.test.js) |
| `CT-31` | `DA-07`, `RNF-03`, `RN-04` | **Aprovado** | [`tests/adaptador-dados.test.js`](../../tests/adaptador-dados.test.js) |

Os casos CT-01 a CT-15 continuaram aprovados. Um deles teve a expectativa atualizada de propósito: o login agora redireciona para `/inicio.html` (tela inicial, como pede o critério 1 da US-01), e não para `/materiais.html` ([`tests/adaptador-autenticacao.test.js`](../../tests/adaptador-autenticacao.test.js)).

### 8.3 Defeitos e instabilidades encontrados no ciclo

| Problema | Causa | Tratamento | Reteste |
|---|---|---|---|
| Falhas intermitentes `ECONNRESET` em testes antigos de login (`tests/auth.test.js`, `tests/arquitetura.test.js`) ao rodar os 12 arquivos em paralelo | Numa máquina lenta, o servidor de teste fechava uma conexão ociosa no instante em que o `fetch` a reaproveitava | Arquivos de teste passaram a rodar em sequência (`--test-concurrency=1`); o apoio dos testes novos aumenta o tempo de espera das conexões | 106/106 em três execuções seguidas |
| Atributo `hidden` não escondia formulários | A regra `form { display: flex }` do CSS tinha prioridade sobre o `hidden` | Regra `[hidden] { display: none !important }` em `style.css` | Conferido por leitura; páginas não foram abertas em navegador nesta verificação |
| Id de material que não é UUID (ex.: `?pasta=abc`) respondia `500` | O id ia direto para a consulta, e a coluna do banco é do tipo `uuid` (encontrado em revisão de código; no repositório em memória o caso não aparecia) | `rotas/materiais.js` recusa ids fora do formato com `404` | Novo teste em CT-30, aprovado |
| Nome de arquivo com codificação malformada no cabeçalho `X-Nome-Arquivo` respondia `500` | `decodeURIComponent` lançava exceção | O nome inválido passa a ser tratado como ausente (`400`) | Novo teste em CT-30, aprovado |

Os dois últimos foram encontrados na revisão do código novo, antes de qualquer uso real; nenhum defeito funcional apareceu na execução automatizada das rotas novas.

### 8.4 Situação final dos requisitos

| Requisito | Situação final | Casos / evidência | Justificativa |
|---|:---:|---|---|
| `RF-01` | Atendido | CT-01, CT-02, CT-03, CT-10 | Sem mudança desde a Sprint 8. |
| `RF-02` | Atendido | CT-04 a CT-07, CT-18, CT-19 | Login, sessão renovada e logout. |
| `RF-03` | Atendido | CT-02, CT-08, CT-09, CT-10 | Sem mudança desde a Sprint 8. |
| `RF-04` | Atendido | CT-23 | Saudação, progresso geral e por matéria, atalhos, materiais recentes e guia de primeiros passos. |
| `RF-05` | Atendido | CT-26, CT-27 | Nome, curso, avatar por endereço e troca de senha; não há envio de arquivo de avatar. |
| `RF-06` | Atendido | CT-20 | Matérias com tópicos e contagem de questões. |
| `RF-07` | Atendido | CT-21, CT-31 | Filtros combinados por matéria, tópico, dificuldade e palavra-chave. |
| `RF-08` | Parcial | CT-24, CT-25 | Importação em lote por JSON com relatório e restrição a ADMIN; CSV e cadastro manual pela tela não implementados. |
| `RF-09` | Atendido | CT-22 | Correção na hora, gabarito, explicação e histórico. |
| `RF-10` | Atendido | CT-15, CT-32 a CT-35; teste manual com o Gemini real | Chat com contexto da questão ou da matéria, implementado em 30/11 (seção 9). A conversa não é salva entre visitas. |
| `RF-11` | Atendido | CT-28 a CT-30 | Pastas, upload de PDF/PNG/JPG/TXT e anotações, com privacidade por usuário. |
| `RNF-01` | Parcial / não verificado | — | Layout responsivo, foco visível e rótulos implementados; auditoria Lighthouse não executada. |
| `RNF-02` | Atendido | CT-10, CT-11, CT-13, CT-16, CT-17, CT-35 | Hash no Supabase Auth, JWT em todas as rotas privadas, RLS no banco; chave do Gemini só no servidor (RN-05). Pendente fora do código: gerar chaves novas do Supabase (T-11). |
| `RNF-03` | Parcial | CT-21, CT-31 | Filtro feito pelo banco, com índices; sem teste de carga. |
| `RNF-04` | Atendido | CT-15, CT-29 | Formato e limite de 50 MB conferidos na rota, antes e depois do envio, e no bucket. |

Resumo dos 15 requisitos (11 RF + 4 RNF): **12 atendidos** (RF-01 a RF-07, RF-09 a RF-11, RNF-02, RNF-04), **3 parciais** (RF-08, RNF-01, RNF-03) e **nenhum não atendido**. Até 29/11, o RF-10 constava como não atendido; ele foi implementado em 30/11 (seção 9).

### 8.5 Limitações conhecidas da versão final

- **Chat com IA (RF-10):** a conversa não é salva (some ao fechar a página); depende da cota e da disponibilidade do Google Gemini; as respostas são geradas por IA e podem conter erros (a página avisa).
- **Importação de questões** só por JSON (RF-08); sem CSV e sem formulário de cadastro manual.
- **Banco no Supabase:** o código está pronto, mas as tabelas só existem depois de rodar `src/banco/esquema.sql` e `dados-iniciais.sql` no projeto do grupo; o fluxo novo não foi verificado contra o banco real.
- **Aplicação não publicada** (T-10); roda localmente.
- **RNF-01 e RNF-03** sem auditoria Lighthouse e sem teste de carga.
- **Chaves do Supabase** expostas no histórico do git ainda precisam ser regeneradas (T-11).

## 9. Chat com IA (30/11/2026)

Implementação do RF-10 (T-15) no último dia da entrega. Casos especificados em [`plano-de-testes.md`](plano-de-testes.md), seção 9.

### 9.1 Resultados quantificados

| Item | Planejado | Executado | Aprovado | Reprovado | Não executado |
|---|---:|---:|---:|---:|---:|
| Casos de teste formais (CT-01 a CT-35) | 35 | 35 | 35 | 0 | 0 |
| Testes automatizados (14 arquivos) | 132 | 132 | 132 | 0 | 0 |
| Teste manual do chat com o Gemini real (5 perguntas) | 1 | 1 | 1 | 0 | 0 |

Saídas: [`entrega-final-testes.txt`](../evidencias/entrega-final-testes.txt) (suíte), [`entrega-final-chat-ia.txt`](../evidencias/entrega-final-chat-ia.txt) (teste manual) e [`entrega-final-chat-ia.png`](../evidencias/entrega-final-chat-ia.png) (tela do chat aberta no Chrome).

### 9.2 Resultados por caso (CT-32 a CT-35)

| Caso | Requisito / Risco | Resultado | Arquivo de teste |
|---|---|:---:|---|
| `CT-32` | `RF-10`, `RNF-02` | **Aprovado** | [`tests/chat.test.js`](../../tests/chat.test.js), [`tests/models-validacoes.test.js`](../../tests/models-validacoes.test.js) |
| `CT-33` | `RF-10`, `US-09` | **Aprovado** | [`tests/chat.test.js`](../../tests/chat.test.js) |
| `CT-34` | `RF-10`, `RF-09` | **Aprovado** | [`tests/chat.test.js`](../../tests/chat.test.js) |
| `CT-35` | `RF-10`, `US-09`, `RN-05`, `DA-10` | **Aprovado** | [`tests/chat.test.js`](../../tests/chat.test.js), [`tests/adaptador-ia.test.js`](../../tests/adaptador-ia.test.js), [`tests/regras-arquitetura.test.js`](../../tests/regras-arquitetura.test.js) |

### 9.3 Defeitos encontrados e tratados

| Problema | Como apareceu | Tratamento | Reteste |
|---|---|---|---|
| Modelos maiores do Gemini indisponíveis (`503` por excesso de demanda; `gemini-3.8-flash` acima de 60 s; `gemini-2.5-flash` fechado para chaves novas) | Teste da chave antes de escrever o adaptador | Modelo padrão `gemini-3.5-flash-lite`, com `gemini-3.1-flash-lite` como reserva; tempo limite de 25 s por modelo (DA-10) | Teste manual: 5 de 5 respostas `200`, cerca de 1 a 5 s cada |
| Respostas com Markdown e LaTeX (`**negrito**`, `$\log n$`) apareciam como símbolos | Primeiro teste manual | Instruções do tutor pedem texto simples; a página converte `**negrito**` e listas em elementos, sem `innerHTML`, e remove restos de LaTeX | Teste no Chrome (tela em `entrega-final-chat-ia.png`) |
| Termo em negrito no meio da resposta quebrava a linha | Teste no Chrome | O estilo do nome do autor passou a valer só para `.bolha > strong` | Teste no Chrome |
| A IA não sabia qual alternativa o estudante tinha marcado | Teste manual ("Se você acabou marcando outra alternativa...") | A rota envia a última alternativa marcada junto com o gabarito | CT-34 e teste manual ("você marcou a alternativa A") |

Nenhum defeito apareceu na execução automatizada; os quatro acima foram encontrados nos testes manuais, antes da entrega.

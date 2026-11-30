# Sprint 5 — Padrões de projeto aplicados ao código

- **Data de entrega:** 26/10/2026
- **Pontuação:** 2,5 pontos
- **Tag obrigatória:** `sprint-05`
- **Responsável por conferir este arquivo:** @pstehling

> **Campos completados na consolidação final (29/11/2026)**, a partir do histórico do git e dos documentos da sprint. A tag `sprint-05` não foi alterada; o que mudou foi só este arquivo na `main` (regulamento, seção 7.3).


## 1. Pergunta que esta sprint deve responder

**Qual problema concreto e recorrente justifica a aplicação de um padrão?**

## 2. Objetivo e resultado da sprint

**Objetivo planejado:** identificar no código um problema de projeto recorrente e aplicar um padrão pertinente, sem alterar o comportamento já entregue.

**Resultado efetivamente alcançado:** o padrão **Adapter** (PP-01) foi aplicado ao fluxo de autenticação. As rotas de `src/server.js` deixaram de chamar o Supabase diretamente e de comparar o texto em inglês das mensagens de erro; passaram a usar a interface `ServicoAutenticacao`, implementada por `AdaptadorSupabaseAuth`. Os 33 testes anteriores continuam passando sem alteração e 12 novos foram criados (45/45).

## 3. Checklist do artefato central — 0,75 ponto

**Entrega esperada:** `docs/padroes/padroes-de-projeto.md`, padrão selecionado, contexto, participantes, alternativas e evidência no código.

- [x] Problema descrito antes do padrão (seção 1 de `padroes-de-projeto.md`).
- [x] Participantes do padrão mapeados para arquivos reais (seções 2 e 4).
- [x] Alternativas e justificativa registradas, incluindo não usar padrão (seções 5 e 7).
- [x] Benefícios e trade-offs explicados no contexto do projeto (seção 6).
- [x] Testes ou demonstração preservam o comportamento esperado (`tests/auth.test.js` inalterado + `tests/adaptador-autenticacao.test.js`).

### Links dos artefatos

| Artefato criado/atualizado | Link na tag da sprint | O que mudou |
|---|---|---|
| `docs/padroes/padroes-de-projeto.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/padroes/padroes-de-projeto.md) | Criado: problema, PP-01 Adapter, diagramas, antes/depois, alternativas, custos e padrões não aplicados |
| `docs/projeto/decisoes-de-projeto.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/projeto/decisoes-de-projeto.md) | Decisão DP-AUT (numeração provisória) e linhas de antes/depois |
| `docs/modelagem/modelagem.md` e `imagens/03-sequencia-cadastro-login.mmd` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/modelagem/modelagem.md) | Diagrama 4.1 com o participante `AdaptadorSupabaseAuth`; novos itens na seção 6 |
| `docs/backlog-produto.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/backlog-produto.md) | Itens T-05 (concluído) e T-06 (débito técnico); histórico da Sprint 5 |
| `docs/rastreabilidade.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/rastreabilidade.md) | RF-01 a RF-03 ligados a PP-01/DP-AUT, ao código e aos testes novos |
| `src/README.md`, `tests/README.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/README.md) | Estrutura com `src/servicos/` e mapeamento do novo arquivo de teste |

## 4. Incremento da aplicação web — 0,75 ponto

**Incremento mínimo esperado:** Implementação ou refatoração de ao menos um padrão pertinente, vinculada a Issue/PR e demonstrável.

### O que foi implementado ou evoluído

Refatoração do backend de autenticação (RF-01, RF-02, RF-03, RN-03) com o padrão Adapter:

- [`src/servicos/servico-autenticacao.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/servicos/servico-autenticacao.js): interface `ServicoAutenticacao` e motivos de falha do domínio.
- [`src/servicos/adaptador-supabase-auth.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/servicos/adaptador-supabase-auth.js): adaptador do Supabase Auth; identifica "e-mail já cadastrado" e "conta não verificada" pelo código do erro.
- [`src/server.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js): as 4 rotas usam a interface por meio de `obterServicoAutenticacao()`.

O comportamento visível ao usuário não muda (mesmos status HTTP e mensagens; nenhum arquivo de `src/public/` foi alterado). O ganho demonstrável é que a RN-03 continua funcionando mesmo se o Supabase alterar o texto da mensagem, e que as rotas podem ser testadas sem o Supabase.

### Como executar e verificar

```bash
cd src
npm install
npm test     # 45 testes: 33 anteriores (inalterados) + 12 do padrão
npm start    # http://localhost:3000 — cadastro, login e recuperação de senha (requer src/.env)
```

| Requisito/Issue | Código ou protótipo | Evidência de execução |
|---|---|---|
| RF-01, RF-02, RF-03, RN-03 / `[#21 — T-05]` | [`src/servicos/`](https://github.com/pstehling/tp-eng-software/tree/sprint-05/src/servicos), [`src/server.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js) | [antes: 33/33](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/evidencias/sprint-05-testes-antes.txt), [depois: 45/45](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/evidencias/sprint-05-testes-depois.txt) |

## 5. Scrum e gestão do trabalho — 0,50 ponto

### Sprint Backlog

| Issue | Descrição | Responsável | Critério de aceitação/conclusão | Situação |
|---|---|---|---|---|
| [#21](https://github.com/pstehling/tp-eng-software/issues/21) | T-05 — Aplicar o padrão Adapter à autenticação | @pstehling | Rotas sem chamadas diretas ao Supabase; erros identificados por código; testes anteriores sem alteração passando; documentação do padrão | Concluída |
| [#22](https://github.com/pstehling/tp-eng-software/issues/22) | T-06 — Diferenciar falha de comunicação de credenciais inválidas no login | — (sem responsável nesta sprint; feito por @gabrielrooocha na Sprint 7) | Falha de rede ou do provedor no login responde `503`, e não `401`; mudança restrita ao adaptador e à rota | Pendente (débito registrado); concluído na Sprint 7 |

### Acompanhamento

- **GitHub Project:** [https://github.com/users/pstehling/projects/2](https://github.com/users/pstehling/projects/2)
- **Reuniões/decisões:** nenhuma reunião desta sprint foi registrada em `docs/reunioes/`.
- **Impedimentos:** em 26/10/2026 o endereço do projeto Supabase deixou de resolver (`ENOTFOUND`) e o cadastro parou até o projeto voltar; o caso virou o risco R-01 em `docs/arquitetura/arquitetura.md`.
- **Mudanças de escopo:** T-06 foi identificado durante a sprint e registrado no backlog, sem ser implementado.

## 6. GitHub, documentação e rastreabilidade — 0,50 ponto

| Tipo de evidência | Link | O que comprova |
|---|---|---|
| Issue | [#21](https://github.com/pstehling/tp-eng-software/issues/21) | Tarefa T-05 de implementação e validação do padrão |
| Pull Request | [#29](https://github.com/pstehling/tp-eng-software/pull/29) | Integração da branch `sprint-5v1` na `main` (feita em 09/11/2026, depois do prazo desta sprint) |
| Commit | [`83d132c`](https://github.com/pstehling/tp-eng-software/commit/83d132c), [`53f0ae0`](https://github.com/pstehling/tp-eng-software/commit/53f0ae0) | Refatoração com o padrão Adapter; correção do cadastro de e-mail já existente |
| Código/arquivo | [`src/servicos/`](https://github.com/pstehling/tp-eng-software/tree/sprint-05/src/servicos) · [antes (`server.js` em `8e34340`)](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L59) | Participantes do padrão e código anterior à mudança |
| Teste/captura/relatório | [`tests/adaptador-autenticacao.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/adaptador-autenticacao.test.js), [saída antes](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/evidencias/sprint-05-testes-antes.txt), [saída depois](https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/evidencias/sprint-05-testes-depois.txt) | Comportamento preservado (33/33 → 45/45) |

### Rastreabilidade resumida

| Requisito | Issue | Artefato/modelo/decisão | Código | Teste/evidência |
|---|---|---|---|---|
| `RF-01` | [#2](https://github.com/pstehling/tp-eng-software/issues/2), `[#21]` | PP-01, DP-AUT, modelagem 4.1 | [`/api/cadastro`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js), [adaptador](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/servicos/adaptador-supabase-auth.js) | [`tests/auth.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/auth.test.js), [`tests/adaptador-autenticacao.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/adaptador-autenticacao.test.js) |
| `RF-02` / `RN-03` | [#1](https://github.com/pstehling/tp-eng-software/issues/1), `[#21]` | PP-01, DP-AUT, modelagem 4.1 | [`/api/login`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js), [adaptador](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/servicos/adaptador-supabase-auth.js) | [`tests/auth.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/auth.test.js), [`tests/adaptador-autenticacao.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/adaptador-autenticacao.test.js) |
| `RF-03` | [#2](https://github.com/pstehling/tp-eng-software/issues/2), `[#21]` | PP-01, DP-AUT, modelagem 4.1 | [`/api/recuperar-senha` e `/api/salvar-nova-senha`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js), [adaptador](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/servicos/adaptador-supabase-auth.js) | [`tests/auth.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/auth.test.js), [`tests/adaptador-autenticacao.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-05/tests/adaptador-autenticacao.test.js) |

## 7. Revisão do incremento

- **O que foi demonstrado:** suíte de testes antes e depois da refatoração (33/33 → 45/45) e o fluxo de cadastro e login executado no navegador contra o Supabase real, que revelou o defeito do e-mail já cadastrado descrito abaixo.
- **Critérios atendidos:** as rotas deixaram de chamar o Supabase diretamente; os erros passaram a ser identificados por código; os 33 testes anteriores passaram sem alteração; o padrão está documentado com problema, alternativas, participantes e trade-offs.
- **Itens não concluídos:** T-06 (débito técnico registrado); regeneração da imagem `03-sequencia-cadastro-login.png`; o teste com o Supabase real foi feito pelo @pstehling (ver "Feedback").
- **Motivo das pendências:** o T-06 mudaria o comportamento já entregue do login, e a sprint tinha como regra preservar o contrato; ficou para quando o grupo decidisse (foi feito na Sprint 7). A imagem do diagrama dependia de ferramenta para gerar o PNG (regenerada na entrega final).
- **Feedback recebido e ajustes:** no teste manual com o Supabase real, o cadastro de e-mail já confirmado respondia 201 em vez de 409 (defeito anterior à sprint). Corrigido no adaptador, com teste novo — ver seção 6.1 de `docs/padroes/padroes-de-projeto.md`. Não há outro feedback registrado no repositório.

## 8. Retrospectiva e próxima sprint

- **Funcionou bem:** testar com o Supabase real, além dos testes automatizados, encontrou um defeito que os dublês não mostravam (e-mail já cadastrado respondendo 201).
- **Precisa melhorar:** a branch da sprint (`sprint-5v1`) só foi integrada à `main` e marcada com a tag depois do prazo, e o trabalho ficou concentrado em uma pessoa.
- **Ação concreta para a próxima sprint:** abrir o PR e criar a tag no dia da entrega, e dividir as tarefas em Issues com responsável (feito na Sprint 6, com as Issues #21 a #27).

## 9. O que não será considerado suficiente

- Copiar definição teórica de padrão.
- Forçar padrão sem necessidade.
- Apresentar diagrama sem código correspondente.

## 10. Links enviados no UFLA Virtual

- **Tag `sprint-05`:** https://github.com/pstehling/tp-eng-software/releases/tag/sprint-05
- **Este arquivo na tag:** https://github.com/pstehling/tp-eng-software/blob/sprint-05/docs/sprints/sprint-05.md
- **Observação adicional:** a tag aponta para o merge do [PR #29](https://github.com/pstehling/tp-eng-software/pull/29) (`bc863e8`), criado em 09/11/2026; até então a Sprint 5 só existia na branch `sprint-5v1`.

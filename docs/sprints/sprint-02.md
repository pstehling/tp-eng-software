# Sprint 2 — Requisitos e escopo validável da solução

- **Data de entrega:** 14/09/2026
- **Pontuação:** 2,5 pontos
- **Tag obrigatória:** `sprint-02`
- **Responsável por conferir este arquivo:** `@gabrielcarvalho28 (Requisitos)`

## 1. Pergunta que esta sprint deve responder

**O que o sistema deverá fazer e quais condições verificáveis deverá atender?**

## 2. Objetivo e resultado da sprint

**Objetivo planejado:** Transformar a visão inicial do produto em requisitos claros, priorizados, verificáveis e conectados às funcionalidades da aplicação, incluindo atores, requisitos funcionais e não funcionais, histórias de usuário com critérios de aceitação e definição explícita do que fica fora do escopo.

**Resultado efetivamente alcançado:** `docs/requisitos/requisitos.md` foi elaborado por completo, contendo: 3 atores/perfis (Estudante, Administrador, Serviço de IA), 11 requisitos funcionais (RF-01 a RF-11), 4 requisitos não funcionais verificáveis (RNF-01 a RNF-04), 5 regras de negócio (RN-01 a RN-05), 10 histórias de usuário com critérios de aceitação no formato Dado/Quando/Então (US-01 a US-10) e a seção de itens fora do escopo. O `docs/backlog-produto.md` foi atualizado para refletir os requisitos formalizados, e as 10 issues correspondentes (`#1` a `#10`) foram criadas no GitHub.

## 3. Checklist do artefato central — 0,75 ponto

**Entrega esperada:** `docs/requisitos/requisitos.md`, histórias/casos, critérios de aceitação, escopo excluído e backlog refinado.

- [x] Atores/perfis identificados (Estudante, Administrador, Serviço de IA).
- [x] Requisitos funcionais com IDs e prioridade (RF-01 a RF-11).
- [x] Requisitos não funcionais verificáveis (RNF-01 a RNF-04, com condição mensurável).
- [x] Histórias/casos vinculados aos requisitos (US-01 a US-10).
- [x] Critérios de aceitação nas Issues ou em links diretos (issues [`#1`](https://github.com/pstehling/tp-eng-software/issues/1) a [`#10`](https://github.com/pstehling/tp-eng-software/issues/10), com os mesmos critérios de `docs/requisitos/requisitos.md`).

### Links dos artefatos

| Artefato criado/atualizado | Link na tag da sprint | O que mudou |
|---|---|---|
| `docs/requisitos/requisitos.md` | [`blob/sprint-02/docs/requisitos/requisitos.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-02/docs/requisitos/requisitos.md) | Documento novo desta sprint: atores, RF, RNF, regras de negócio, histórias de usuário e fora do escopo. |
| `docs/backlog-produto.md` | [`blob/sprint-02/docs/backlog-produto.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-02/docs/backlog-produto.md) | Estratégia de priorização detalhada; tabela do backlog vinculada aos RF/RNF formalizados. |
| `docs/visao-geral.md` | [`blob/sprint-02/docs/visao-geral.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-02/docs/visao-geral.md) | Sem alteração de escopo nesta sprint (compreensão do problema não mudou). |
| `README.md` | [`blob/sprint-02/README.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-02/README.md) | Seção de tecnologias inicialmente consideradas adicionada. |

> Os links acima seguem o padrão `github.com/pstehling/tp-eng-software/blob/sprint-02/<caminho>` e só resolvem de fato depois que a tag `sprint-02` for criada e enviada com `git push origin sprint-02`.

## 4. Incremento da aplicação web — 0,75 ponto

**Incremento mínimo esperado:** Implementação de pelo menos um fluxo inicial associado a uma funcionalidade prioritária; ou protótipo navegável das funcionalidades prioritárias, quando a implementação ainda depender de decisões técnicas posteriores.

### O que foi implementado ou evoluído

O código em `src/` mantém o esqueleto em Node.js/Express criado na Sprint 1: o endpoint `GET /api/status` e as páginas estáticas `index.html` e `materiais.html`, servidas pelo próprio Express, com layout e navegação básicos (`style.css`, `script.js`).

### Como executar e verificar

```bash
cd src
npm install
npm start
# aplicação disponível em http://localhost:3000
npm test
```

| Requisito/Issue | Código ou protótipo | Evidência de execução |
|---|---|---|
| Estrutura inicial (herdada da Sprint 1) | `src/server.js`, `src/public/` | `tests/status.test.js` — 1/1 teste aprovado (execução local em 14/09/2026) |

## 5. Scrum e gestão do trabalho — 0,50 ponto

### Sprint Backlog

| Issue | Descrição | Responsável | Critério de aceitação/conclusão | Situação |
|---|---|---|---|---|
| [`#3`](https://github.com/pstehling/tp-eng-software/issues/3) | Tela Inicial do Usuário | @gabrielrooocha, @pstehling | Critérios de aceitação na própria issue | Aberta no GitHub — aguardando desenvolvimento |
| [`#4`](https://github.com/pstehling/tp-eng-software/issues/4) | Tela de Perfil | @IsadoraRB-dge, @gabrielrooocha | Critérios de aceitação na própria issue | Aberta no GitHub — aguardando desenvolvimento |
| [`#5`](https://github.com/pstehling/tp-eng-software/issues/5) | Tela de Matéria | @gabrielcarvalho28, @pstehling | Critérios de aceitação na própria issue | Aberta no GitHub — aguardando desenvolvimento |
| [`#6`](https://github.com/pstehling/tp-eng-software/issues/6) | Tela de Banco de Questões | @IsadoraRB-dge, @gabrielrooocha | Critérios de aceitação na própria issue | Aberta no GitHub — aguardando desenvolvimento |
| [`#7`](https://github.com/pstehling/tp-eng-software/issues/7) | Povoar Banco de Questões | @pstehling, @gabrielcarvalho28 | Critérios de aceitação na própria issue | Aberta no GitHub — aguardando desenvolvimento |

### Acompanhamento

- **GitHub Project:** [`https://github.com/users/pstehling/projects/2`](https://github.com/users/pstehling/projects/2)
- **Reuniões/decisões:** [`docs/reunioes/reuniao-inicial.md`](../reunioes/reuniao-inicial.md) (mesma ata da Sprint 1 — cobre as decisões de requisitos e backlog consolidadas até aqui).
- **Impedimentos:** Nenhum registrado até o momento.
- **Mudanças de escopo:** Nenhuma — a formalização dos requisitos nesta sprint manteve a visão definida na Sprint 1.

## 6. GitHub, documentação e rastreabilidade — 0,50 ponto

| Tipo de evidência | Link | O que comprova |
|---|---|---|
| Issue | [`#1`](https://github.com/pstehling/tp-eng-software/issues/1) a [`#10`](https://github.com/pstehling/tp-eng-software/issues/10) | As 10 histórias do backlog, com critério de aceitação vinculado a cada RF/RNF formalizado nesta sprint. |
| Pull Request | [#14](https://github.com/pstehling/tp-eng-software/pull/14) | Integração da documentação das Sprints 1 e 2 (branch `branch-sp12-base`) |
| Commit | [`badccb4`](https://github.com/pstehling/tp-eng-software/commit/badccb4), [`b5c6a48`](https://github.com/pstehling/tp-eng-software/commit/b5c6a48), [`3536dc2`](https://github.com/pstehling/tp-eng-software/commit/3536dc2) | Preenchimento das Sprints 1 e 2, do backlog e da ata; atualização de `docs/requisitos/requisitos.md` |
| Código/arquivo | `docs/requisitos/requisitos.md` | Requisitos funcionais, não funcionais, regras de negócio e histórias de usuário. |
| Teste/captura/relatório | — | Não houve teste do fluxo prioritário nesta sprint. O fluxo de autenticação entrou pelo [PR #15](https://github.com/pstehling/tp-eng-software/pull/15) e ganhou testes automatizados na Sprint 3 ([`tests/auth.test.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-03/tests/auth.test.js)). |

### Rastreabilidade resumida

| Requisito | Issue | Artefato/modelo/decisão | Código | Teste/evidência |
|---|---|---|---|---|
| `RF-01` a `RF-11` | [`#1`](https://github.com/pstehling/tp-eng-software/issues/1) a [`#10`](https://github.com/pstehling/tp-eng-software/issues/10) | `docs/requisitos/requisitos.md` | `[ainda não implementado]` | `[ainda não aplicável]` |

A partir desta sprint, a matriz completa deve ser consolidada em `docs/rastreabilidade.md` (hoje ainda em formato de exemplo/template).

## 7. Revisão do incremento

- **O que foi demonstrado:** Documento de requisitos completo e verificável (atores, RF, RNF, regras de negócio, histórias com critérios de aceitação, itens fora do escopo), backlog atualizado e as 10 issues criadas no GitHub.
- **Critérios atendidos:** Todos os itens do checklist da seção 3.
- **Itens não concluídos:** Ver seção 8 (Retrospectiva e próxima sprint).
- **Motivo das pendências:** Ver seção 8 (Retrospectiva e próxima sprint).
- **Feedback recebido e ajustes:** não há feedback do professor registrado no repositório (campo revisado na consolidação final, 29/11/2026).

## 8. Retrospectiva e próxima sprint

- **Funcionou bem:** `Funcionou de acordo`
- **Precisa melhorar:** Implementar um fluxo prioritário ligado a um requisito, já que esta sprint manteve apenas o esqueleto herdado da Sprint 1. iniciar a implementação de código em paralelo à documentação, para não acumular todo o incremento de aplicação para o fim do prazo.
- **Ação concreta para a próxima sprint:** Implementar ao menos o fluxo de Login ou Cadastro (US-01/US-02) como incremento pendente desta sprint, mesmo que atrasado.

## 9. O que não será considerado suficiente

- Repetir a descrição do problema da Sprint 1.
- Listar funcionalidades sem identificadores ou critérios.
- Apresentar telas sem relacioná-las a requisitos.

## 10. Links enviados no UFLA Virtual

- **Tag `sprint-02`:** [`https://github.com/pstehling/tp-eng-software/tree/sprint-02`](https://github.com/pstehling/tp-eng-software/tree/sprint-02)
- **Este arquivo na tag:** [`https://github.com/pstehling/tp-eng-software/blob/sprint-02/docs/sprints/sprint-02.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-02/docs/sprints/sprint-02.md)
- **Observação adicional:** Links pré-preenchidos seguindo o padrão do GitHub para arquivos dentro de uma tag; eles só carregam conteúdo depois que a tag `sprint-02` for de fato criada e enviada (`git push origin sprint-02`). Recomenda-se resolver ao menos o incremento da aplicação (seção 4) antes da entrega, dado o peso de 0,75 ponto desse critério.

# Sprint 4 — Princípios de projeto e decisões locais

- **Data de entrega:** 13/10/2026
- **Pontuação:** 2,5 pontos
- **Tag obrigatória:** `sprint-04`
- **Responsável por conferir este arquivo:** @pstehling

> **Arquivo preenchido na consolidação final (29/11/2026).** Na tag `sprint-04` (commit [`8e34340`](https://github.com/pstehling/tp-eng-software/commit/8e34340), 13/10/2026) este arquivo e o `docs/projeto/decisoes-de-projeto.md` ainda eram modelos; a única entrega da sprint foi o protótipo de interface. O registro abaixo descreve o que de fato aconteceu e aponta onde as decisões de projeto foram registradas depois. A tag não foi alterada (regulamento, seção 7.3).

## 1. Pergunta que esta sprint deve responder

**Como responsabilidades, módulos e interfaces locais serão organizados e justificados?**

## 2. Objetivo e resultado da sprint

**Objetivo planejado:** registrar as decisões locais de projeto (decomposição em módulos, coesão, acoplamento e responsabilidades) a partir dos modelos de domínio implementados na Sprint 3, e detalhar as telas das funcionalidades de estudo.

**Resultado efetivamente alcançado:** foi entregue o protótipo de alta fidelidade no Figma, documentado em [`docs/projeto/protótipo.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-04/docs/projeto/prot%C3%B3tipo.md) (autenticação, painel inicial, matérias, banco de questões, IA, materiais, povoamento e perfil). **O artefato central da sprint (`decisoes-de-projeto.md`) não foi preenchido no prazo.** As decisões DP-01 a DP-03, tomadas na Sprint 3 ao implementar `src/models/`, foram registradas só na consolidação final; a DP-AUT veio na Sprint 5.

## 3. Checklist do artefato central — 0,75 ponto

**Entrega esperada:** `docs/projeto/decisoes-de-projeto.md`, decomposição e decisões relacionadas a coesão, acoplamento, responsabilidade e testabilidade.

- [ ] Decomposição e decisões registradas **no prazo** — não; registradas depois em [`decisoes-de-projeto.md`](../projeto/decisoes-de-projeto.md) (seção 1 e DP-01 a DP-03).
- [x] Pelo menos três decisões no formato contexto, alternativas, decisão, justificativa e consequências (versão atual: DP-01, DP-02, DP-03 e DP-AUT).
- [x] Análise de coesão, acoplamento e responsabilidade em partes concretas (justificativas das DP e seção 3, "Antes e depois").
- [x] Melhoria ou refatoração identificada (DP-AUT, aplicada na Sprint 5; reorganização do backend na Sprint 6).

### Links dos artefatos

| Artefato criado/atualizado | Link na tag da sprint | O que mudou |
|---|---|---|
| `docs/projeto/protótipo.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-04/docs/projeto/prot%C3%B3tipo.md) | Criado: descrição das telas do protótipo e link para o Figma |
| `docs/projeto/decisoes-de-projeto.md` | [versão atual](../projeto/decisoes-de-projeto.md) | Na tag ainda era modelo; DP-01 a DP-03 registradas na consolidação final |

## 4. Incremento da aplicação web — 0,75 ponto

**Incremento mínimo esperado:** implementação de pelo menos uma decisão documentada, refatoração com justificativa e evidência de antes e depois.

### O que foi implementado ou evoluído

Nenhum código foi alterado nesta sprint (não há commit em `src/` entre as tags `sprint-03` e `sprint-04`). O incremento foi o protótipo navegável no [Figma](https://www.figma.com/design/ZwGcqaC17wPH2kgO9ep0kg/While-estuda-?node-id=0-1&t=zTwX3UnHKSIQJs7U-1), que orientou as telas implementadas na entrega final (RF-04 a RF-09, RF-11). A decisão que o código já seguia — regras em classes de domínio puras (DP-01) — tem a evidência de antes e depois na seção 3 de `decisoes-de-projeto.md`.

### Como executar e verificar

```bash
# protótipo: abrir o link do Figma em docs/projeto/protótipo.md
# código na tag desta sprint (igual ao da Sprint 3):
git checkout sprint-04
npm run instalar && npm test
```

| Requisito/Issue | Código ou protótipo | Evidência de execução |
|---|---|---|
| RF-04 a RF-11 / [#3](https://github.com/pstehling/tp-eng-software/issues/3) a [#10](https://github.com/pstehling/tp-eng-software/issues/10) | [`docs/projeto/protótipo.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-04/docs/projeto/prot%C3%B3tipo.md) (Figma) | Protótipo navegável (sem execução de código) |

## 5. Scrum e gestão do trabalho — 0,50 ponto

### Sprint Backlog

| Issue | Descrição | Responsável | Critério de aceitação/conclusão | Situação |
|---|---|---|---|---|
| [#3](https://github.com/pstehling/tp-eng-software/issues/3) a [#10](https://github.com/pstehling/tp-eng-software/issues/10) | Protótipo das telas das histórias US-03 a US-10 | @gabrielrooocha | Telas descritas e link do Figma no repositório | Concluída |
| — | Registrar as decisões de projeto (artefato central) | — (não atribuído) | `decisoes-de-projeto.md` com pelo menos três decisões | Não concluída no prazo |

### Acompanhamento

- **GitHub Project:** [https://github.com/users/pstehling/projects/2](https://github.com/users/pstehling/projects/2)
- **Reuniões/decisões:** nenhuma reunião desta sprint foi registrada em `docs/reunioes/`.
- **Impedimentos:** nenhum registrado no repositório.
- **Mudanças de escopo:** nenhuma registrada.

## 6. GitHub, documentação e rastreabilidade — 0,50 ponto

| Tipo de evidência | Link | O que comprova |
|---|---|---|
| Issue | [#3](https://github.com/pstehling/tp-eng-software/issues/3) a [#10](https://github.com/pstehling/tp-eng-software/issues/10) | Histórias cujas telas foram prototipadas |
| Pull Request | — | O protótipo foi enviado direto na `main`, sem PR |
| Commit | [`8e34340`](https://github.com/pstehling/tp-eng-software/commit/8e34340) | Criação de `docs/projeto/protótipo.md` |
| Código/arquivo | [`docs/projeto/protótipo.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-04/docs/projeto/prot%C3%B3tipo.md) | Protótipo e link do Figma |
| Teste/captura/relatório | — | Não houve teste nesta sprint |

### Rastreabilidade resumida

| Requisito | Issue | Artefato/modelo/decisão | Código | Teste/evidência |
|---|---|---|---|---|
| `RF-04` a `RF-11` | [#3](https://github.com/pstehling/tp-eng-software/issues/3) a [#10](https://github.com/pstehling/tp-eng-software/issues/10) | Protótipo (Figma); DP-01 a DP-03 (registradas depois) | Ainda não implementado nesta sprint | Ainda não aplicável |

## 7. Revisão do incremento

- **O que foi demonstrado:** o protótipo no Figma.
- **Critérios atendidos:** telas prototipadas para todas as histórias pendentes.
- **Itens não concluídos:** o artefato central (`decisoes-de-projeto.md`) e um incremento de código com decisão documentada.
- **Motivo das pendências:** a sprint se concentrou no protótipo, e o registro das decisões não foi atribuído a ninguém no backlog.
- **Feedback recebido e ajustes:** não há feedback do professor registrado no repositório.

## 8. Retrospectiva e próxima sprint

> Retrospectiva escrita na consolidação final, a partir do que o histórico mostra; não houve registro do grupo na época.

- **Funcionou bem:** o protótipo cobriu todas as telas pendentes e serviu de referência para a implementação da entrega final.
- **Precisa melhorar:** o artefato central da sprint ficou sem responsável e não foi feito.
- **Ação concreta para a próxima sprint:** criar uma Issue com responsável para cada artefato obrigatório no início da sprint (na Sprint 5, o artefato central foi entregue como T-05).

## 9. O que não será considerado suficiente

- Apenas listar princípios de projeto.
- Descrever arquitetura global em vez de decisões locais.
- Decisão sem alteração ou evidência no código.

## 10. Links enviados no UFLA Virtual

- **Tag `sprint-04`:** https://github.com/pstehling/tp-eng-software/releases/tag/sprint-04
- **Este arquivo na tag:** https://github.com/pstehling/tp-eng-software/blob/sprint-04/docs/sprints/sprint-04.md
- **Observação adicional:** na tag, este arquivo ainda está no modelo; o preenchimento acima é da consolidação final.

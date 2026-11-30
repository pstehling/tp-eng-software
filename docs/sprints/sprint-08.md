# Sprint 8 — Validação final, estabilização e fechamento técnico

- **Data de entrega:** 23/11/2026
- **Pontuação:** 2,5 pontos
- **Tag obrigatória:** `sprint-08`
- **Responsável por conferir este arquivo:** @IsadoraRB-dge

> **Arquivo preenchido na consolidação final (29/11/2026).** Na tag `sprint-08` (commit [`fa1b9e5`](https://github.com/pstehling/tp-eng-software/commit/fa1b9e5)) este arquivo ainda era o modelo; o trabalho da sprint está nos commits e documentos citados abaixo. A tag não foi alterada (regulamento, seção 7.3). O que foi feito depois de 23/11 está em [`docs/entrega-final.md`](../entrega-final.md).

## 1. Pergunta que esta sprint deve responder

**Quais requisitos foram atendidos, quais testes foram executados e qual é a situação final da aplicação?**

## 2. Objetivo e resultado da sprint

**Objetivo planejado:** consolidar os resultados de teste, confrontar cada requisito com o que foi verificado, tratar o defeito de segurança de maior risco (chaves versionadas, R-02) e preparar a versão final.

**Resultado efetivamente alcançado:** a seção 7 de [`docs/testes/evidencias-testes.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/testes/evidencias-testes.md) passou a quantificar os testes (15 casos e 60 testes automatizados aprovados; 2 verificações não funcionais não executadas, e não contadas como aprovadas), a classificar os 15 requisitos (2 atendidos, 10 parciais, 2 não atendidos, 1 não verificado) e a listar os defeitos com correção e reteste. O `src/.env` com chaves reais saiu do versionamento (T-11, Issue #27). A evidência da falha do CT-06 antes da correção do T-06 foi acrescentada à Sprint 7. A proteção por JWT (T-08), a persistência (T-09) e a publicação (T-10) ficaram pendentes.

## 3. Checklist do artefato central — 0,75 ponto

**Entrega esperada:** `docs/testes/evidencias-testes.md`, rastreabilidade final, documentação atualizada, limitações e `docs/uso-de-ia.md`.

- [x] Resultados aprovados, reprovados e não executados quantificados (`evidencias-testes.md`, seção 7.1).
- [x] Defeitos ligados a correções e retestes (seção 7.3: T-06 e T-11).
- [x] Requisitos classificados como atendidos, parciais ou não atendidos (seção 7.2).
- [ ] Documentos anteriores compatíveis com a versão final — parcial: backlog e arquitetura atualizados; `rastreabilidade.md`, este arquivo e `docs/uso-de-ia.md` não foram atualizados na sprint.
- [x] Tag `sprint-08`; a preparação da `versao-final` ficou para a entrega final.

### Links dos artefatos

| Artefato criado/atualizado | Link na tag da sprint | O que mudou |
|---|---|---|
| `docs/testes/evidencias-testes.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/testes/evidencias-testes.md) | Seção 7: resultados quantificados, situação dos requisitos, defeitos e limitações |
| `docs/evidencias/sprint-08-testes-final.txt` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/evidencias/sprint-08-testes-final.txt) | Saída da suíte completa (60/60) |
| `docs/evidencias/sprint-07-testes-defeito-ct06.txt` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/evidencias/sprint-07-testes-defeito-ct06.txt) | Suíte atual rodada contra o código anterior ao T-06: os 2 testes do CT-06 reprovam |
| `docs/testes/plano-de-testes.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/testes/plano-de-testes.md) | Dados de teste concretos nos casos e referência à evidência da falha do CT-06 |
| `docs/backlog-produto.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/backlog-produto.md) | T-11 concluído; T-08 a T-10 mantidos como pendências |
| `docs/arquitetura/arquitetura.md` | [link](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/arquitetura/arquitetura.md) | DA-04: desvio do `.env` versionado registrado como corrigido |

## 4. Incremento da aplicação web — 0,75 ponto

**Incremento mínimo esperado:** Versão estável, testes consolidados, defeitos críticos tratados e aplicação demonstrável localmente ou publicada.

### O que foi implementado ou evoluído

Não houve mudança de comportamento na aplicação. O incremento foi de estabilização: o defeito de segurança R-02 foi tratado tirando o `src/.env` do repositório (`git rm --cached`, o `.gitignore` já cobria o arquivo), e a suíte completa foi executada e registrada na versão da tag (60 testes, 0 falhas). A aplicação continuou demonstrável localmente com o fluxo de conta (RF-01 a RF-03).

### Como executar e verificar

```bash
git checkout sprint-08
npm run instalar
npm test                 # 60 testes, 0 falhas
git ls-files src/.env    # sem saída: o arquivo não está mais versionado
```

| Requisito/Issue | Código ou protótipo | Evidência de execução |
|---|---|---|
| RNF-02 / [#27](https://github.com/pstehling/tp-eng-software/issues/27) (T-11) | Remoção de `src/.env` no commit [`fa1b9e5`](https://github.com/pstehling/tp-eng-software/commit/fa1b9e5) | [`sprint-08-testes-final.txt`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/evidencias/sprint-08-testes-final.txt) |
| RF-02 / [#22](https://github.com/pstehling/tp-eng-software/issues/22) (T-06) | [`src/servicos/adaptador-supabase-auth.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/src/servicos/adaptador-supabase-auth.js) | [falha antes da correção](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/evidencias/sprint-07-testes-defeito-ct06.txt) |

## 5. Scrum e gestão do trabalho — 0,50 ponto

### Sprint Backlog

| Issue | Descrição | Responsável | Critério de aceitação/conclusão | Situação |
|---|---|---|---|---|
| [#27](https://github.com/pstehling/tp-eng-software/issues/27) | T-11 — Retirar `src/.env` do git e gerar novas chaves | @IsadoraRB-dge | `git rm --cached src/.env` enviado; chaves novas geradas; aplicação funcionando com elas | Concluída em parte: arquivo removido; chaves novas não geradas |
| — (sem Issue própria; commit `fa1b9e5`) | Consolidação dos resultados de teste da Sprint 8 | @IsadoraRB-dge | Resultados quantificados, requisitos classificados, defeitos com reteste | Concluída |
| [#24](https://github.com/pstehling/tp-eng-software/issues/24) | T-08 — Proteger rotas privadas com JWT | — | Rota privada sem token responde 401 | Não iniciada na sprint (feita na entrega final) |
| [#25](https://github.com/pstehling/tp-eng-software/issues/25) | T-09 — Persistência de questões e materiais | — | Interface de dados e implementação no Supabase | Não iniciada na sprint (feita na entrega final) |
| [#26](https://github.com/pstehling/tp-eng-software/issues/26) | T-10 — Publicar a aplicação | — | URL pública com `/api/status` configurado | Não iniciada |

### Acompanhamento

- **GitHub Project:** [https://github.com/users/pstehling/projects/2](https://github.com/users/pstehling/projects/2)
- **Reuniões/decisões:** nenhuma reunião desta sprint foi registrada em `docs/reunioes/`.
- **Impedimentos:** nenhum registrado no repositório.
- **Mudanças de escopo:** T-08 e T-09, planejados para a Sprint 8 no backlog, ficaram para a entrega final.

## 6. GitHub, documentação e rastreabilidade — 0,50 ponto

| Tipo de evidência | Link | O que comprova |
|---|---|---|
| Issue | [#27](https://github.com/pstehling/tp-eng-software/issues/27), [#22](https://github.com/pstehling/tp-eng-software/issues/22) | Defeitos tratados e retestados |
| Pull Request | — | Os commits da sprint foram enviados direto na `main`, sem PR |
| Commit | [`fa1b9e5`](https://github.com/pstehling/tp-eng-software/commit/fa1b9e5), [`d104f75`](https://github.com/pstehling/tp-eng-software/commit/d104f75) | Validação final, remoção do `.env`, evidência do CT-06 |
| Código/arquivo | [`docs/testes/evidencias-testes.md`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/testes/evidencias-testes.md) | Relatório final de testes da sprint |
| Teste/captura/relatório | [`sprint-08-testes-final.txt`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/evidencias/sprint-08-testes-final.txt) | 60 testes aprovados na versão da tag |

### Rastreabilidade resumida

| Requisito | Issue | Artefato/modelo/decisão | Código | Teste/evidência |
|---|---|---|---|---|
| `RF-01`, `RF-03` | [#2](https://github.com/pstehling/tp-eng-software/issues/2) | DA-03, PP-01 | [`src/rotas/autenticacao.js`](https://github.com/pstehling/tp-eng-software/blob/sprint-08/src/rotas/autenticacao.js) | CT-01 a CT-03, CT-08 a CT-10 — atendidos |
| `RF-02` | [#1](https://github.com/pstehling/tp-eng-software/issues/1), [#22](https://github.com/pstehling/tp-eng-software/issues/22) | DA-03 | mesmo arquivo | CT-04 a CT-07 — parcial (sem logout) |
| `RNF-02` | [#27](https://github.com/pstehling/tp-eng-software/issues/27) | DA-04 | `.gitignore`, `src/config.js` | CT-11, CT-13 — parcial (sem JWT nas rotas) |
| `RF-04` a `RF-11` | [#3](https://github.com/pstehling/tp-eng-software/issues/3) a [#10](https://github.com/pstehling/tp-eng-software/issues/10) | Modelagem | [`src/models/`](https://github.com/pstehling/tp-eng-software/tree/sprint-08/src/models) | CT-15 — só domínio |

## 7. Revisão do incremento

- **O que foi demonstrado:** a suíte completa (60/60) e a remoção do `.env` do versionamento.
- **Critérios atendidos:** resultados quantificados, requisitos classificados e defeitos com reteste.
- **Itens não concluídos:** T-08, T-09, T-10; geração de chaves novas no Supabase; Lighthouse (RNF-01) e teste de carga (RNF-03); este arquivo e `docs/uso-de-ia.md`.
- **Motivo das pendências:** a sprint priorizou fechar a validação e o risco de segurança já ocorrido (R-02); as funcionalidades que dependiam de T-08 e T-09 ficaram para a entrega final.
- **Feedback recebido e ajustes:** não há feedback do professor registrado no repositório.

## 8. Retrospectiva e próxima sprint

> Retrospectiva escrita na consolidação final, a partir do que o histórico mostra.

- **Funcionou bem:** a validação não contou como aprovado o que não foi executado (Lighthouse e carga aparecem como "não executado") e trouxe a evidência da falha do CT-06 antes da correção.
- **Precisa melhorar:** o trabalho da sprint foi enviado num único dia e por uma pessoa, e o arquivo da sprint ficou sem preencher na tag.
- **Ação concreta para a entrega final:** implementar T-08 e T-09 para que a demonstração mostre as funcionalidades de estudo, e registrar slides, vídeo e tag `versao-final` em `docs/entrega-final.md`.

## 9. O que não será considerado suficiente

- Repetir o plano da Sprint 7.
- Declarar conclusão sem confrontar requisitos e resultados.
- Apresentar apenas slides/vídeo sem artefatos no GitHub.

## 10. Links enviados no UFLA Virtual

- **Tag `sprint-08`:** https://github.com/pstehling/tp-eng-software/releases/tag/sprint-08
- **Este arquivo na tag:** https://github.com/pstehling/tp-eng-software/blob/sprint-08/docs/sprints/sprint-08.md
- **Observação adicional:** na tag, este arquivo ainda está no modelo; o preenchimento acima é da consolidação final.

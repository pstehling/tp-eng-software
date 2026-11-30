# Autoavaliação das entregas

> Documento de autoavaliação das entregas do grupo ao longo das sprints, conforme exigido pelo regulamento (Apêndice A).

## Avaliação por sprint

| Sprint | Data de entrega | Tag | Artefato central entregue | Incremento da aplicação | Scrum/Gestão | GitHub/Rastreabilidade | Observações |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| 1 | 24/08/2026 | `sprint-01` | ✅ Visão geral e problema | ✅ Esqueleto executável (Node.js + Express) | ✅ Backlog inicial criado | ✅ Repositório estruturado | — |
| 2 | 14/09/2026 | `sprint-02` | ✅ Requisitos funcionais e não funcionais | ✅ Telas de login, cadastro e recuperação de senha | ✅ Issues #1 a #10 criadas | ✅ Requisitos rastreáveis | — |
| 3 | 28/09/2026 | `sprint-03` | ✅ Modelagem (diagramas de classes, casos de uso, atividades, sequência) | ✅ Modelos de domínio implementados com 33 testes | ✅ Tarefas T-02 a T-04 criadas e concluídas | ✅ Rastreabilidade atualizada | — |
| 4 | 13/10/2026 | `sprint-04` | ⚠️ Só o protótipo no Figma; decisões de projeto não registradas no prazo | ⚠️ Sem mudança de código na sprint | ⚠️ Sem Issue para o artefato central | ⚠️ Arquivo da sprint ficou no modelo | Decisões DP-01 a DP-03 registradas na consolidação final |
| 5 | 26/10/2026 | `sprint-05` | ✅ Padrão Adapter aplicado (PP-01) | ✅ 45 testes automatizados aprovados | ✅ Tarefas T-05 e T-06 criadas | ✅ Padrão documentado e rastreado | — |
| 6 | 09/11/2026 | `sprint-06` | ✅ Arquitetura documentada (DA-01 a DA-06) | ✅ 58 testes, reorganização em camadas | ✅ Tarefas T-07 a T-11 criadas | ✅ Riscos e decisões rastreados | — |
| 7 | 16/11/2026 | `sprint-07` | ✅ Plano de testes (CT-01 a CT-15) | ✅ 60 testes, defeito T-06 corrigido | ✅ T-12 criada e concluída; T-06 corrigido | ✅ Matriz requisito–teste completa | — |
| 8 | 23/11/2026 | `sprint-08` | ✅ Evidências e situação dos requisitos (`evidencias-testes.md`, seção 7) | ✅ `.env` fora do versionamento (T-11); 60 testes | ⚠️ T-08 a T-10 não iniciados | ⚠️ Arquivo da sprint ficou no modelo na tag | Arquivo completado na consolidação final |
| Final | 30/11/2026 | `versao-final` | ✅ Documentação consolidada; slides em `docs/apresentacao/` | ✅ JWT, questões, perfil, materiais, importação e chat com IA; 132 testes | ✅ T-08, T-09, T-13 e T-15 concluídos | ✅ Rastreabilidade final | Vídeo, tag e uso de IA pendentes com o grupo |

## Contribuição individual

| Integrante | Sprints em que contribuiu | Principais contribuições |
|---|---|---|
| `@pstehling` | 1–8 e final | Scrum Master, estrutura do repositório, configuração CI, modelos de domínio (Sprint 3), padrão Adapter (Sprint 5), arquitetura (Sprint 6), revisão de PRs, implementação da entrega final |
| `@gabrielcarvalho28` | 3, 6 (no git) | Requisitos (papel no README); no histórico do git: merge do PR #15 (Sprint 3) e prints dos testes manuais (Sprint 6) |
| `@IsadoraRB-dge` | 1–2, 8 | Visão geral (Sprints 1–2); validação final, evidência do CT-06 e remoção do `.env` (Sprint 8) |
| `@joaovitormv` | 1–3, 5–6 | Telas iniciais, implementação do cadastro/login/recuperação (PR #15), merge do PR #29 (Sprint 5), resolução dos conflitos e merge da Sprint 6 |
| `@gabrielrooocha` | 3–7 | Modelagem (Sprint 3), protótipo (Sprint 4), Issues T-05 a T-11 (Sprint 6), plano de testes e correção do T-06 (Sprint 7) |

## Pontos de melhoria identificados

1. ~~Ampliar a cobertura de testes para os fluxos de questões e materiais~~ — feito na entrega final (CT-16 a CT-31); o chat com IA entrou por último (T-15, CT-32 a CT-35).
2. ~~Implementar proteção de rotas com JWT (T-08) e persistência de dados (T-09)~~ — feito na entrega final.
3. Publicar a aplicação em serviço de hospedagem (T-10) — não feito.
4. Rotacionar as chaves expostas no histórico do Git (T-11) — pendente com o grupo.
5. Distribuir melhor o trabalho e registrar reuniões: várias sprints foram concluídas por uma pessoa no último dia, e só duas reuniões estão registradas em `docs/reunioes/`.

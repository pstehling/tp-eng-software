# Entrega e apresentação final — 30/11/2026

- **Pontuação:** 5,0 pontos
- **Tag obrigatória:** `versao-final`
- **Duração do vídeo:** mínimo 7 e máximo 10 minutos (regulamento, seção 12.2)

## 1. Itens obrigatórios

| Item | Local/link | Conferido? |
|---|---|---|
| Repositório consolidado | https://github.com/pstehling/tp-eng-software/releases/tag/versao-final (link válido depois que a tag for criada e enviada) | [ ] |
| Slides utilizados | [`docs/apresentacao/slides-while-estuda.pdf`](apresentacao/slides-while-estuda.pdf) (fonte: [`slides-while-estuda.html`](apresentacao/slides-while-estuda.html)) | [x] |
| Vídeo no YouTube | A gravar pelo grupo; colar o link aqui e no `README.md` | [ ] |
| Aplicação publicada | Não publicada. Justificativa: a publicação no Render (DA-08, T-10) depende da conta do grupo; a aplicação roda localmente com `npm start` (instruções no `README.md`, seção 7) | [x] |
| Instruções de execução | `README.md` (seção 7) e `src/README.md`, incluindo a preparação do banco com `src/banco/*.sql` | [x] |

## 2. Estrutura obrigatória do vídeo

### 2.1. Abertura e identificação

- nome do projeto e problema;
- identificação do grupo;
- objetivo da solução.

### 2.2. Explicação inicial da documentação

Mostrar no GitHub, de forma legível:

- organização do repositório;
- Product Backlog/GitHub Project;
- requisitos prioritários;
- modelos;
- decisões de projeto, padrões e arquitetura;
- matriz de rastreabilidade;
- plano e resultados dos testes;
- evolução das sprints.

### 2.3. Demonstração da aplicação

Executar as funcionalidades principais e explicar:

- qual requisito está sendo demonstrado;
- comportamento esperado;
- dados ou cenários utilizados;
- limitações conhecidas;
- correspondência com testes e documentação.

### 2.4. Encerramento

- resultados alcançados;
- requisitos não atendidos ou parcialmente atendidos;
- limitações e possibilidades futuras;
- onde e como IA foi utilizada.

## 3. Regras do vídeo

- O vídeo deve estar no YouTube como **público ou não listado**.
- O link deve funcionar sem solicitação de permissão.
- A duração deve ficar entre **7 e 10 minutos** (regulamento, seção 12.2).
- Não é necessário que todos os integrantes apresentem.
- Pelo menos um aluno do grupo deve aparecer visivelmente no vídeo.
- Durante a demonstração, a tela da aplicação deve estar compartilhada e legível.
- A câmera do apresentador deve permanecer visível em tamanho suficiente para identificação, inclusive durante o compartilhamento de tela.
- A aplicação deve ser executada; slides isolados não substituem a demonstração.
- A versão demonstrada deve corresponder à tag `versao-final`.

## 4. Distribuição dos 5,0 pontos

| Critério | Pontos |
|---|---:|
| Repositório e artefatos consolidados | 2,0 |
| Funcionamento e demonstração do sistema | 1,5 |
| Explicação e coerência da documentação | 1,0 |
| Slides, clareza e atendimento às regras do vídeo | 0,5 |

## 5. Roteiro de tempo sugerido

| Parte | Tempo aproximado |
|---|---:|
| Problema e solução | 1 min |
| Documentação e evolução | 3 min |
| Demonstração das funcionalidades | 5 min |
| Resultados, limitações e encerramento | 1 min |

## 6. Registro final

- **Link da tag `versao-final`:** https://github.com/pstehling/tp-eng-software/releases/tag/versao-final
- **Link do vídeo:** a preencher pelo grupo depois do envio ao YouTube (público ou não listado).
- **Duração:** a preencher (mínimo 7, máximo 10 minutos).
- **Aluno(s) apresentador(es):** a preencher pelo grupo.
- **Arquivo dos slides:** [`docs/apresentacao/slides-while-estuda.pdf`](apresentacao/slides-while-estuda.pdf)

## 7. O que foi feito na entrega final (24/11 a 30/11/2026)

Esta etapa não tem arquivo de sprint próprio; o registro fica aqui.

| Item | O que mudou | Onde |
|---|---|---|
| T-08 — rotas privadas com JWT | O login devolve a sessão; middleware exige o token; renovação e logout | `src/rotas/autenticar.js`, `src/rotas/autenticacao.js`, `src/public/js/sessao.js`; DA-09 |
| T-09 — persistência | Interfaces de repositório, adaptador do Supabase (PostgreSQL + Storage) e implementação em memória para testes; esquema com RLS e 30 questões | `src/servicos/`, `src/banco/`; DA-07 |
| T-13 — funcionalidades de estudo | Tela inicial, perfil, matérias, banco de questões, resolução, importação e materiais | `src/rotas/`, `src/public/` |
| T-15 — chat com IA (RF-10), em 30/11 | Interface `ServicoIA`, adaptador do Google Gemini com modelo de reserva, rota `POST /api/chat`, página `chat.html` e atalhos na questão e nas matérias; gabarito só entra na conversa depois da resposta | `src/servicos/servico-ia.js`, `src/servicos/adaptador-gemini.js`, `src/rotas/chat.js`, `src/public/chat.html`; DA-10 |
| Testes | 60 → 106 → 132 testes; casos CT-16 a CT-35; teste manual do chat com o Gemini real | `tests/`, `docs/testes/plano-de-testes.md` (seções 8 e 9), `docs/evidencias/entrega-final-testes.txt`, `docs/evidencias/entrega-final-chat-ia.txt` |
| Diagramas | `03`, `04` e `05` (dúvida com IA) atualizados e PNG regenerados | `docs/modelagem/imagens/` |
| Slides e roteiro | 16 slides em PDF e HTML, na ordem do roteiro do vídeo (`roteiro-video.md`) | `docs/apresentacao/` |

### 7.1 Alterações em artefatos de sprints anteriores depois dos prazos

O regulamento (seção 7.3) pede que alterações feitas depois do prazo sejam registradas na etapa seguinte e não modifiquem a tag já entregue. Nenhuma tag foi alterada. Na `main`, foram completados:

| Arquivo | O que foi completado | Motivo |
|---|---|---|
| `docs/sprints/sprint-04.md` | Arquivo inteiro (estava no modelo) | Registrar o que a Sprint 4 entregou (protótipo) e o que não entregou (decisões de projeto) |
| `docs/sprints/sprint-08.md` | Arquivo inteiro (estava no modelo) | Registrar o trabalho da Sprint 8, que estava só nos commits e em `evidencias-testes.md` |
| `docs/sprints/sprint-01.md` a `sprint-03.md`, `sprint-05.md`, `sprint-06.md` | Campos de responsável, links de Issue/PR/commit, feedback e retrospectiva | Campos que ficaram em branco nas tags |
| `docs/projeto/decisoes-de-projeto.md` | DP-01 a DP-03 e tabela de decomposição | Artefato central da Sprint 4, que não foi preenchido no prazo |
| `docs/testes/evidencias-testes.md` | Seção 7 reformatada (sem mudar o conteúdo) | As tabelas tinham perdido a marcação Markdown |

## 8. Pendências que só o grupo pode fazer

- [ ] Rodar `src/banco/esquema.sql` e `src/banco/dados-iniciais.sql` no projeto Supabase e testar o fluxo novo no navegador antes de gravar.
- [ ] Gerar chaves novas no Supabase (T-11) e atualizar o `src/.env` de cada integrante.
- [ ] Colocar a `GEMINI_API_KEY` no `src/.env` de quem for rodar a aplicação (a chave é passada por um canal privado; nunca vai para o git).
- [ ] Preencher `docs/uso-de-ia.md`.
- [ ] Gravar o vídeo (7 a 10 minutos, com um integrante visível) e colar o link aqui e no `README.md`.
- [ ] Criar e enviar a tag `versao-final` e registrar os links no UFLA Virtual.

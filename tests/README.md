# Testes automatizados

Este diretório contém a suíte completa de testes automatizados da aplicação While(estuda) (Node.js + `node:test`, o executor nativo do Node — não requer Jest, Mocha nem dependências adicionais).

Na **Sprint 7**, os testes foram estruturados e formalizados conforme o plano em [`docs/testes/plano-de-testes.md`](../docs/testes/plano-de-testes.md), cobrindo 60 testes em 13 suítes. Na **entrega final**, a suíte passou a ter **106 testes** em 12 arquivos (casos `CT-16` a `CT-31`) e, com o chat com IA, **132 testes** em 14 arquivos (casos `CT-32` a `CT-35`), todos aprovados.

## Como executar

Na raiz do repositório:

```bash
npm run instalar   # instala as dependências em src/
npm test           # executa os 132 testes automatizados
```

Ou dentro do diretório `src/`:

```bash
cd src
npm install
npm test
```

Os testes **não** necessitam de `.env` configurado nem de rede externa: o Supabase é simulado por dublês em memória nos testes de rota (`tests/auth.test.js`) e pela interface `ServicoAutenticacao` (`tests/adaptador-autenticacao.test.js`). As rotas privadas usam o apoio [`tests/apoio/aplicacao.js`](apoio/aplicacao.js), que sobe a aplicação com um serviço de autenticação falso, os repositórios em memória e uma IA falsa (`ServicoIAFalso`): nenhum teste usa a chave do Gemini nem a rede.

Os arquivos rodam um de cada vez (`--test-concurrency=1` em `src/package.json`): em paralelo, numa máquina lenta, apareciam falhas intermitentes de conexão (`ECONNRESET`) — ver `docs/testes/evidencias-testes.md`, seção 8.3.

## Mapeamento de arquivos × Casos de teste (`CT-01` a `CT-35`)

| Arquivo de teste | Casos de teste cobertos | O que verifica | Requisitos / Decisões |
|---|:---:|---|---|
| `tests/auth.test.js` | `CT-01`, `CT-02`, `CT-03`, `CT-04`, `CT-05`, `CT-06`, `CT-07`, `CT-08`, `CT-10` | Fluxo completo de cadastro, e-mail repetido, bloqueio de conta não verificada, login com credenciais inválidas, tolerância a falha do provedor (T-06) e recuperação de senha. | `RF-01`, `RF-02`, `RF-03`, `RN-01`, `RN-03`, `R-01` |
| `tests/adaptador-autenticacao.test.js` | `CT-03`, `CT-05`, `CT-06`, `CT-09` | Padrão Adapter (`PP-01`): tradução de códigos de erro estáveis do Supabase, usuário fictício sem identidades, diferenciação de credenciais inválidas vs falha de comunicação (`T-06`), e independência das rotas em relação ao provedor. | `RF-01`, `RF-02`, `RF-03`, `RN-03`, `R-01` |
| `tests/models.test.js` | `CT-01`, `CT-04`, `CT-15` | Regras puras de domínio: cadastro, estados de conta (`Usuario`/`TokenVerificacao`), permissões (`RN-02`), filtro, correção e progresso de `Questao` (`RF-07` a `RF-09`), histórico de `ConversaIA` (`RF-10`) e regras de upload de `Materiais` (`RF-11`, `RNF-04`, `RN-04`). | `RN-01` a `RN-05`, `RF-07` a `RF-11`, `RNF-04` |
| `tests/arquitetura.test.js` | `CT-11`, `CT-14` | Integração arquitetural (`DA-01`, `DA-02`, `DA-04`, `DA-05`): frontend estático servido pela mesma origem, integridade de `/api/status`, resposta 404 em JSON e captura centralizada de exceções (500 sem crash). | `DA-01`, `DA-02`, `DA-04`, `DA-05` |
| `tests/regras-arquitetura.test.js` | `CT-12`, `CT-13` | Regras de dependência estrutural entre camadas (estilo ArchUnit, `DA-06`): isolamento do domínio, serviços sem HTTP, rotas sem SDK do Supabase, leitura de variáveis apenas em `config.js` e frontend sem chaves. | `DA-01` a `DA-06`, `R-02`, `R-06` |
| `tests/status.test.js` | `CT-11` | Verificação do servidor inicial e resposta 200 de `/api/status`. | `RNF-02`, `DA-04` |
| `tests/sessao.test.js` | `CT-16` a `CT-19` | Rotas privadas exigem JWT; provedor fora do ar → 503; sessão no login, renovação e logout; tradução de `getUser`/`refreshSession`/`signOut` no adaptador. | `RNF-02`, `RF-02`, `DA-09`, `T-08` |
| `tests/questoes.test.js` | `CT-20` a `CT-25` | Matérias, filtros combinados, questão sem gabarito, correção e histórico, tela inicial, importação só por ADMIN com relatório. | `RF-04`, `RF-06` a `RF-09`, `RN-02` |
| `tests/perfil.test.js` | `CT-26`, `CT-27` | Perfil criado no primeiro acesso, edição, papel não editável, troca de senha exigindo a atual. | `RF-05`, `RN-02` |
| `tests/materiais.test.js` | `CT-28` a `CT-30` | Pastas e anotações, upload e download, 415 e 413 (antes de receber o corpo), privacidade entre usuários. | `RF-11`, `RNF-04`, `RN-04` |
| `tests/adaptador-dados.test.js` | `CT-31` | Consultas montadas pelo adaptador do Supabase (filtros, dono), erro do banco e desfazer upload. | `DA-07`, `RNF-03`, `RN-04` |
| `tests/models-validacoes.test.js` | `CT-32` (complementa `CT-15`) | Regras de perfil e de nomes/anotações de materiais; limites da conversa com IA e instruções do tutor (gabarito só depois da resposta). | `RF-05`, `RF-10`, `RF-11` |
| `tests/chat.test.js` | `CT-32` a `CT-35` | Chat com IA: validação da pergunta, histórico cortado, contexto da questão e da matéria, gabarito só para quem respondeu, falhas do provedor (503/422), IA não configurada, limite de perguntas por minuto. | `RF-10`, `RF-09`, `RN-05`, `DA-10` |
| `tests/adaptador-ia.test.js` | `CT-35` | Adaptador do Gemini com `fetch` falso: formato da requisição, chave no cabeçalho, troca de modelo em 503/429, erros de configuração, tempo limite e bloqueio de segurança. | `RF-10`, `RN-05`, `DA-10` |

---

## Evidências de execução

- [`docs/evidencias/sprint-07-testes-antes.txt`](../docs/evidencias/sprint-07-testes-antes.txt): execução dos 58 testes anteriores antes da correção de T-06.
- [`docs/evidencias/sprint-07-testes-depois.txt`](../docs/evidencias/sprint-07-testes-depois.txt): execução completa dos 60 testes aprovados da Sprint 7.
- [`docs/evidencias/entrega-final-testes.txt`](../docs/evidencias/entrega-final-testes.txt): execução dos 132 testes aprovados da entrega final (a de 106 testes, de 29/11, está no histórico do git).
- [`docs/evidencias/entrega-final-chat-ia.txt`](../docs/evidencias/entrega-final-chat-ia.txt): teste manual do chat contra o Google Gemini real.

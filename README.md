# While(estuda) — Trabalho Final de Engenharia de Software 2026/2

> Plataforma web para estudantes de computação da UFLA resolverem questões por matéria, acompanharem o progresso e organizarem os próprios materiais de estudo. A versão entregue está na tag `versao-final`; cada sprint tem a sua tag (`sprint-01` a `sprint-08`).

## 1. Identificação do projeto

| Campo | Informação |
|---|---|
| Nome do projeto | `While(Estuda)` |
| Problema escolhido | `Falta de matérias e centralização para o estudo na área da computação` |
| Turma/semestre | Engenharia de Software — 2026/2 |
| Professor | Prof. Johnatan Oliveira |
| Link do GitHub Project | [`https://github.com/users/pstehling/projects/2`](https://github.com/users/pstehling/projects/2) |
| Link da aplicação publicada | Não publicada — a aplicação roda localmente (seção 7). A publicação no Render (DA-08, T-10) não foi feita. |
| Link do vídeo final | Pendente: será colado aqui depois do envio ao YouTube (ver `docs/entrega-final.md`) |

### Integrantes

| Nome completo | Usuário no GitHub | Responsabilidade principal | Outras contribuições |
|---|---|---|---|
| `Pedro Stehling Mendes` | `@pstehling` | `Scrum Master` | `Dev, BD` |
| `Gabriel Soares Carvalho` | `@gabrielcarvalho28` | `Requisitos` | `Dev` |
| `Isadora Rocha Brito` | `@IsadoraRB-dge` | `Dev` | `Backend Dev` |
| `Joao Vitor Maximiliom Vieira` | `@joaovitormv` | `Dev` | `Backend Dev, QA` |
| `Gabriel Rocha de Almeida` | `@gabrielrooocha` | `UI/UX Designer` | `FrontEnd Dev, QA` |

> O grupo deve ter de 3 a 5 integrantes. A atribuição de uma responsabilidade principal não dispensa a participação colaborativa nas demais atividades.

## 2. Resumo da solução

**Problema:** `Quem estuda para provas, vestibulares ou concursos sabe como é difícil encontrar questões bem organizadas por matéria. Ficar caçando exercícios torna qualquer revisão cansativa e ineficiente. Para piorar, resumos, anotações e listas de exercícios costumam ficar espalhados entre vários cadernos, arquivos no computador e diferentes aplicativos. Essa bagunça atrapalha o planejamento, derruba a produtividade e faz com que percamos um tempo precioso só procurando onde está cada coisa`

**Solução proposta:** `É exatamente por isso que faz tanta falta uma plataforma que resolva esse problema. Voltada para a área da computação, a proposta é oferecer um ambiente único que concentre questões separadas por área de estudo. Além disso, a plataforma deve disponibilizar ferramentas para organizar todo o material de estudo, resumos, anotações e listas de forma prática e centralizada. Assim, o estudante ganha tempo e consegue planejar sua revisão com muito mais eficiência.`

**Público principal:** `Estudantes das disciplinas de computação da UFLA`

**Funcionalidades prioritárias:**
- `Resolução de questões`
- `Organização de pastas e arquivos de diretórios para centralização de arquivos e materiais`
- `Chat com IA que auxilia nas dúvidas e em temas específicos`

**O que a versão final faz:**

| Funcionalidade | Requisito | Página |
|---|---|---|
| Cadastro com e-mail institucional, confirmação por e-mail e recuperação de senha | RF-01, RF-03 | `cadastro/`, `recuperar-senha/` |
| Login com sessão (JWT) renovada automaticamente e logout | RF-02, RNF-02 | `login/`, botão "Sair" |
| Tela inicial com saudação, progresso geral e por matéria, atalhos e materiais recentes | RF-04 | `inicio.html` |
| Perfil (nome, curso, foto por endereço) e troca de senha | RF-05 | `perfil.html` |
| Matérias com tópicos e quantidade de questões | RF-06 | `materias.html` |
| Banco de questões com filtros por matéria, tópico, dificuldade e palavra-chave | RF-07 | `questoes.html` |
| Importação de questões em lote (JSON) por administrador | RF-08 | `admin.html` |
| Resolução com correção na hora, gabarito, explicação e histórico | RF-09 | `questao.html` |
| Pastas, anotações e upload de PDF/PNG/JPG/TXT até 50 MB, visíveis só para o dono | RF-11, RNF-04 | `materiais.html` |
| Chat com IA (Google Gemini) sobre uma questão ou matéria: dá dicas antes da resposta e explica o gabarito depois | RF-10, RN-05 | `chat.html` (menu "Dúvidas (IA)" e botões na questão e nas matérias) |

**Não implementado:** importação por CSV e cadastro manual de questões pela tela (partes do RF-08) e publicação (T-10). Lista completa de limitações em [`docs/testes/evidencias-testes.md`](docs/testes/evidencias-testes.md), seção 8.5.

**Arquitetura:** cliente/servidor em três camadas (interface no navegador, lógica de negócio em um servidor Node.js monolítico organizado no estilo MVC Web, dados no Supabase), com as regras de dependência entre camadas verificadas por testes automatizados. Diagramas, decisões (DA-01 a DA-10) e riscos em [`docs/arquitetura/arquitetura.md`](docs/arquitetura/arquitetura.md).

**Tecnologias:**

| Camada | Tecnologia | Observação |
|---|---|---|
| Backend | Node.js 20+ + Express 4 | Desde a Sprint 6, organizado em `src/app.js` (montagem), `src/config.js` (ambiente), `src/rotas/` (API), `src/servicos/` (serviços externos) e `src/models/` (domínio); `src/server.js` só inicia o servidor. |
| Frontend | HTML, CSS e JavaScript (estático, servido pelo Express) | Páginas em `src/public/`; `src/public/js/sessao.js` guarda a sessão e chama a API. Sem framework (DA-02). |
| Autenticação/Segurança | Supabase Auth (hash de senha e sessão JWT) | Implementado na Sprint 3 ([PR #15](https://github.com/pstehling/tp-eng-software/pull/15)); rotas privadas protegidas por JWT desde a entrega final (`src/rotas/autenticar.js`, DA-09). |
| Persistência de dados | PostgreSQL e Storage do Supabase, com Row Level Security | Esquema em `src/banco/esquema.sql`, 30 questões iniciais em `src/banco/dados-iniciais.sql` (DA-07). |
| IA / Chat contextualizado | Google Gemini (API REST, modelos `gemini-3.5-flash-lite` e `gemini-3.1-flash-lite`) | Chamado só pelo servidor, com a chave em `GEMINI_API_KEY` (RN-05), por meio do adaptador `src/servicos/adaptador-gemini.js` (DA-10). |
| Testes | `node:test` (nativo do Node.js) | Ver `tests/`. |
| Integração contínua | GitHub Actions | Workflow em `.github/workflows/ci.yml`, roda `npm test` a cada push/PR na `main`. |

> Revisada na entrega final. A justificativa de cada tecnologia e a relação com os requisitos não funcionais estão em [`docs/arquitetura/arquitetura.md`](docs/arquitetura/arquitetura.md), seções 5 e 7.

## 3. Comece por aqui

1. Leia o [Guia rápido de uso](GUIA_RAPIDO.md).
2. Preencha este `README.md` e o documento de [visão geral](docs/visao-geral.md).
3. Crie o GitHub Project e registre os itens como Issues.
4. Consulte o [mapa das oito entregas](docs/sprints/README.md).
5. Em cada prazo, atualize o arquivo da sprint, crie a tag correspondente e envie os links no UFLA Virtual.
6. Antes da entrega final, execute o [validador da estrutura](scripts/validar_repositorio.py) e o [checklist final](CHECKLIST_ENTREGA_FINAL.md).

## 4. Cronograma e pontuação

| Etapa | Data | Entrega central | Pontos | Tag obrigatória |
|---|---:|---|---:|---|
| Sprint 1 | 24/08/2026 | Problema, visão do produto, Scrum, GitHub e backlog inicial | 2,5 | `sprint-01` |
| Sprint 2 | 14/09/2026 | Requisitos verificáveis e escopo da aplicação | 2,5 | `sprint-02` |
| Sprint 3 | 28/09/2026 | Modelagem e rastreabilidade | 2,5 | `sprint-03` |
| Sprint 4 | 13/10/2026 | Princípios de projeto e decisões locais | 2,5 | `sprint-04` |
| Sprint 5 | 26/10/2026 | Padrões de projeto aplicados ao código | 2,5 | `sprint-05` |
| Sprint 6 | 09/11/2026 | Arquitetura global da aplicação | 2,5 | `sprint-06` |
| Sprint 7 | 16/11/2026 | Plano de testes e primeiras execuções | 2,5 | `sprint-07` |
| Sprint 8 | 23/11/2026 | Validação final e estabilização | 2,5 | `sprint-08` |
| Entrega final | 30/11/2026 | GitHub consolidado, slides e vídeo no YouTube | 5,0 | `versao-final` |
| **Total** |  |  | **25,0** |  |

## 5. Como cada sprint é avaliada

Cada sprint vale **2,5 pontos**:

| Dimensão | Pontos | O que deve estar verificável |
|---|---:|---|
| Artefato central da disciplina | 0,75 | Documento específico da etapa, tecnicamente consistente e completo |
| Incremento da aplicação web | 0,75 | Código, protótipo, teste ou funcionalidade que demonstre evolução concreta |
| Scrum e gestão do trabalho | 0,50 | Issues, Sprint Backlog, responsáveis, critérios de aceitação e revisão |
| GitHub, documentação e rastreabilidade | 0,50 | Commits, links, tag, organização e relação entre artefatos e código |

> Criar apenas o arquivo `docs/sprints/sprint-0X.md` não caracteriza a entrega. Ele deve funcionar como **índice**, contendo links para tudo que foi realmente produzido.

## 6. Estrutura do repositório

```text
.
├── README.md
├── GUIA_RAPIDO.md
├── CONTRIBUTING.md
├── CHECKLIST_ENTREGA_FINAL.md
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/         # CI (opcional)
├── docs/
│   ├── visao-geral.md
│   ├── backlog-produto.md
│   ├── rastreabilidade.md
│   ├── uso-de-ia.md
│   ├── requisitos/requisitos.md
│   ├── modelagem/modelagem.md
│   ├── projeto/decisoes-de-projeto.md
│   ├── padroes/padroes-de-projeto.md
│   ├── arquitetura/arquitetura.md
│   ├── testes/
│   │   ├── plano-de-testes.md
│   │   └── evidencias-testes.md
│   ├── reunioes/
│   ├── evidencias/
│   ├── apresentacao/      # slides da apresentação final (PDF e HTML)
│   ├── sprints/sprint-01.md ... sprint-08.md
│   └── entrega-final.md
├── rubrica/autoavaliacao-entregas.md
├── slides/            # aponta para docs/apresentacao/
├── src/               # aplicação (inclui src/banco/ com os scripts SQL)
├── tests/
└── scripts/validar_repositorio.py
```

## 7. Execução da aplicação

A aplicação é um servidor **Node.js + Express** que serve as páginas de `src/public/` e a API em `/api`, usando o Supabase (Auth, PostgreSQL e Storage). Pré-requisitos: Node.js 20 ou superior e um projeto no Supabase.

Os comandos abaixo funcionam **na raiz do repositório** (desde a Sprint 6). Dentro de `src/`, continuam valendo `npm install`, `npm start` e `npm test`.

```bash
npm run instalar             # instala as dependências de src/
cp src/.env.example src/.env # preencha SUPABASE_URL, SUPABASE_ANON_KEY e GEMINI_API_KEY
npm start                    # http://localhost:3000
npm test                     # 132 testes automatizados em tests/ (ver docs/testes/plano-de-testes.md)
```

**Preparar o banco (uma vez):** no painel do Supabase, abra o *SQL Editor* e rode [`src/banco/esquema.sql`](src/banco/esquema.sql) e depois [`src/banco/dados-iniciais.sql`](src/banco/dados-iniciais.sql). Para usar a importação de questões, torne um usuário administrador com o `update` comentado no fim do `esquema.sql`. Em *Authentication > URL Configuration*, cadastre `http://localhost:3000` como URL permitida.

Para conferir a configuração, acesse `http://localhost:3000/api/status`: os campos `servicos.autenticacao` e `servicos.ia` devem ser `"configurado"`. Sem o `.env`, as páginas abrem normalmente, mas cadastro e login respondem que o serviço de autenticação não está configurado; sem a `GEMINI_API_KEY`, só o chat responde que a IA não está configurada. A suíte completa de testes roda sem internet nem `.env` e é explicada em [`tests/README.md`](tests/README.md), [`docs/testes/plano-de-testes.md`](docs/testes/plano-de-testes.md) e [`docs/testes/evidencias-testes.md`](docs/testes/evidencias-testes.md). Detalhes em [`src/README.md`](src/README.md) e na seção 8 de [`docs/arquitetura/arquitetura.md`](docs/arquitetura/arquitetura.md).

## 8. Regra de ouro da rastreabilidade

Sempre que possível, deve ser possível seguir este caminho:

```text
Problema → requisito → Issue → sprint → modelo/decisão → código → teste → evidência
```

A tabela central desse vínculo deve ser mantida em [`docs/rastreabilidade.md`](docs/rastreabilidade.md).

## 9. Entrega final

Até **30/11/2026**, o repositório deve estar consolidado na tag `versao-final` e conter:

- código-fonte e instruções de execução;
- todos os artefatos atualizados;
- slides utilizados, em `docs/apresentacao/` (PDF e fonte HTML; ver `slides/README.md`);
- link do vídeo no YouTube, público ou não listado;
- vídeo com duração entre **7 e 10 minutos**;
- explicação inicial da documentação e da organização do repositório;
- demonstração das principais funcionalidades;
- compartilhamento legível da tela com a execução do sistema;
- pelo menos um aluno visível no vídeo. Não é necessário que todos apresentem.

Leia os detalhes em [`docs/entrega-final.md`](docs/entrega-final.md).

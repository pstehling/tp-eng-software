# Roteiro do vídeo final — While(estuda)

- **Duração alvo:** 9 min 30 s (o regulamento aceita de 7 a 10; a margem cobre imprevistos).
- **Estrutura:** a pedida em [`docs/entrega-final.md`](../entrega-final.md), seções 2 e 3.
- **Slides:** [`slides-while-estuda.pdf`](slides-while-estuda.pdf) (16 slides, na mesma ordem deste roteiro; uma etiqueta no canto de cada slide indica o bloco).
- **Apresentadores:** preencher na tabela abaixo. Não é preciso que todos falem, mas **pelo menos um aluno precisa aparecer na câmera o vídeo inteiro**, inclusive durante o compartilhamento de tela.

| Bloco | Tempo | Apresentador |
|---|---:|---|
| 1. Abertura | 0:00 – 0:45 | _preencher_ |
| 2. Documentação no GitHub | 0:45 – 4:00 | _preencher_ |
| 3. Demonstração da aplicação | 4:00 – 8:25 | _preencher_ |
| 4. Encerramento | 8:25 – 9:25 | _preencher_ |

As falas abaixo são sugestões. Podem ser ditas com as palavras de cada um, mas devem cobrir os pontos marcados.

---

## Antes de gravar (checklist)

**Banco e contas**
- [ ] `src/banco/esquema.sql` e depois `src/banco/dados-iniciais.sql` executados no SQL Editor do Supabase (5 matérias, 10 tópicos, 30 questões).
- [ ] Chaves novas do Supabase geradas (T-11) e `src/.env` atualizado.
- [ ] `GEMINI_API_KEY` no `src/.env` de quem vai gravar. Conferir em `http://localhost:3000/api/status`: `"ia": "configurado"`.
- [ ] Na **conta A**, deixar **uma questão sem responder** (para o pedido de dica no chat).
- [ ] **Conta A** (aluno): e-mail `@ufla.br` ou `@estudante.ufla.br`, já confirmada, com 3 ou 4 questões respondidas (para o progresso não aparecer zerado).
- [ ] **Conta B** (para mostrar a privacidade dos materiais): outra conta institucional confirmada.
- [ ] **Conta A como ADMIN** para a importação: rodar o `update` comentado no fim de `src/banco/esquema.sql`, trocando o e-mail.
- [ ] Um e-mail institucional **ainda não cadastrado**, para mostrar o cadastro, e um e-mail de fora (ex.: `teste@gmail.com`), para mostrar a recusa.

**Arquivos para a demonstração**
- [ ] Um PDF pequeno (ex.: um resumo de aula).
- [ ] Um arquivo não permitido (ex.: `.zip` ou `.docx`), para mostrar a recusa do upload.
- [ ] `src/banco/exemplo-importacao.json`. Opcional: uma cópia com um item quebrado (ex.: sem `enunciado`), para o relatório mostrar uma questão rejeitada.

**Aplicação e gravação**
- [ ] A versão rodando deve ser a que vai receber a tag `versao-final` (depois do vídeo só entra o link no `README.md`). Rodar `git log -1` e anotar o commit.
- [ ] `npm start` em `src/` e `http://localhost:3000` aberto. Fazer um ensaio completo do fluxo antes.
- [ ] Zoom do navegador em 125% a 150% e fonte do terminal grande: **a tela precisa estar legível**.
- [ ] Abas abertas: README no GitHub, GitHub Project, `docs/`, slides, aplicação.
- [ ] Câmera sobreposta num canto (OBS, Teams ou Meet gravando), sem cobrir o que está sendo mostrado.
- [ ] Notificações desligadas; nenhum `.env` ou chave na tela.

---

## 1. Abertura e identificação (0:00 – 0:45)

**Tela:** câmera em destaque, depois o slide 1 (capa) e o slide 2 (Problema, solução e objetivo).

**Fala:**
> Olá, professor Johnatan. Somos o grupo do While(estuda), da disciplina de Engenharia de Software da UFLA, 2026/2: Pedro Stehling, Gabriel Carvalho, Isadora Rocha, João Vitor Maximiliom e Gabriel Rocha.
>
> O problema que escolhemos é a falta de um lugar centralizado para estudar as matérias de computação: as questões, os materiais e as anotações ficam espalhados.
>
> O While(estuda) é uma aplicação web em que o aluno da UFLA se cadastra com o e-mail institucional, resolve questões por matéria com correção e explicação na hora, tira dúvidas com uma IA que conhece a questão, acompanha o próprio progresso e guarda materiais e anotações num espaço privado.

**Cobre:** nome do projeto, problema, grupo e objetivo da solução.

---

## 2. Explicação da documentação no GitHub (0:45 – 4:00)

Mostrar **no GitHub**, não só nos slides. Cerca de 20 a 25 segundos por item.

| Tempo | Tela | O que falar |
|---|---|---|
| 0:45 | `README.md` na página do repositório (slide 3 como apoio) | Organização: `src/` (código), `tests/` (testes automatizados), `docs/` (requisitos, modelagem, arquitetura, projeto, padrões, testes, sprints), `docs/apresentacao/` (slides). O README tem a equipe, os links e as instruções de execução. |
| 1:05 | GitHub Project (`github.com/users/pstehling/projects/2`) e `docs/backlog-produto.md` (slide 4) | O backlog virou Issues no Project. Mostrar as colunas e itens como T-08 (JWT), T-09 (persistência) e T-13 (funcionalidades de estudo), já concluídos. |
| 1:30 | `docs/requisitos/requisitos.md` (slide 5) | São 11 requisitos funcionais e 4 não funcionais, com regras de negócio e histórias de usuário. Os prioritários: cadastro e login institucional (RF-01 a RF-03), banco de questões e resolução (RF-07, RF-09) e materiais (RF-11). |
| 1:55 | `docs/modelagem/modelagem.md`, imagem do diagrama de sequência 04 (slide 6) | Os modelos: casos de uso, classes e sequência. Mostrar o diagrama de resolver uma questão e dizer que ele foi atualizado para bater com o código final. |
| 2:20 | `docs/projeto/decisoes-de-projeto.md` e `docs/padroes/padroes-de-projeto.md` (slide 7) | As decisões DP-01 a DP-03 e o padrão **Adapter**: as rotas falam com interfaces nossas (`ServicoAutenticacao`, repositórios), e o Supabase fica isolado num adaptador. Por isso os testes rodam com implementações falsas ou em memória, sem internet. |
| 2:45 | `docs/arquitetura/arquitetura.md`, diagrama de componentes (slide 8) | Monolito Node/Express em três camadas: frontend HTML/CSS, rotas e serviços, e domínio. O banco e a autenticação ficam no Supabase, com RLS. Decisões DA-01 a DA-09, por exemplo a DA-09: sessão por JWT, conferida em toda rota privada. |
| 3:10 | `docs/rastreabilidade.md` (slide 9) | A matriz liga cada requisito à história, ao modelo, ao código e ao caso de teste. Mostrar uma linha, por exemplo RF-09 → `src/rotas/questoes.js` → CT-22. |
| 3:30 | `docs/testes/plano-de-testes.md` e `evidencias-testes.md`, seção 8.4 (slide 10) | Plano com os casos CT-01 a CT-35. Na entrega final são 132 testes automatizados, todos passando (`docs/evidencias/entrega-final-testes.txt`); o chat também foi testado com o Gemini real (`entrega-final-chat-ia.txt`). Citar o defeito T-06 da Sprint 7: falha do provedor aparecia como "senha errada" e foi corrigida para responder 503. |
| 3:45 | `docs/sprints/` (slide 11) | Oito sprints com Scrum, cada uma com tag no GitHub (`sprint-01` a `sprint-08`). Primeiro requisitos e modelagem, depois arquitetura e autenticação, depois testes, e na reta final persistência, funcionalidades de estudo e o chat com IA. |

---

## 3. Demonstração da aplicação (4:00 – 8:25)

**Tela:** slide 12 por alguns segundos (o que será executado), depois o navegador com a aplicação, câmera no canto. Antes de começar:
> Esta é a versão que vai na tag `versao-final`, rodando localmente com `npm start`. Ela não foi publicada no Render, o que está registrado no README.

Em cada passo, dizer **requisito, comportamento esperado, dado usado e teste correspondente**. As limitações aparecem onde existem.

### 3.1 Cadastro com e-mail institucional (RF-01, RN-01) — 4:05 a 4:30
- **Tela:** `cadastro/`. Tentar com `teste@gmail.com`: aparece a recusa. Depois, cadastrar o e-mail institucional novo: aparece a mensagem pedindo a confirmação por e-mail.
- **Fala:** "Só e-mails da UFLA são aceitos; a regra fica no domínio (`src/models/usuario.js`) e é testada nos casos CT-01 e CT-02. A senha precisa ter 8 caracteres, letra e número (CT-10). A conta fica pendente até confirmar o e-mail: quem tenta entrar antes recebe um aviso (RN-03, CT-04)."

### 3.2 Login e tela inicial (RF-02, RF-04, RNF-02) — 4:30 a 4:55
- **Tela:** `login/` com a **conta A**. Mostrar a tela inicial: saudação, progresso geral e por matéria, atalhos e materiais recentes.
- **Fala:** "O login devolve um token JWT, e toda rota de dados exige esse token: sem ele, a API responde 401 (CT-16 e CT-18). A sessão é renovada sozinha. A tela inicial mostra o progresso calculado a partir das respostas (CT-23). Numa conta nova, aparece o guia de primeiros passos."

### 3.3 Matérias e banco de questões com filtros (RF-06, RF-07) — 4:55 a 5:25
- **Tela:** `materias.html` (5 matérias, com tópicos e número de questões). Depois `questoes.html`: filtrar Matéria = Algoritmos e Estruturas de Dados e Dificuldade = Fácil; depois buscar a palavra-chave "grafos". Mostrar também uma busca sem resultado.
- **Fala:** "Os filtros combinam matéria, tópico, dificuldade e palavra-chave, e a filtragem é feita no banco, com índices (CT-20, CT-21, CT-31). Limitação: não fizemos teste de carga, por isso o RNF-03 está parcial."

### 3.4 Resolver uma questão (RF-09) — 5:25 a 5:55
- **Tela:** abrir uma questão e marcar uma alternativa **errada**: aparece a correção, o gabarito e a explicação. (Não clicar em "Tentar de novo" ainda: o próximo passo parte daqui.)
- **Fala:** "O gabarito não vai para o navegador antes da resposta; a correção é feita no servidor e a resposta fica no histórico do aluno (CT-22). Esse é o fluxo do diagrama de sequência 04 que mostramos."

### 3.5 Chat com IA (RF-10, RN-05) — 5:55 a 6:40
- **Tela:** na correção da questão, clicar em **"Tirar dúvida com a IA"** e perguntar "Por que eu errei?". A IA explica o gabarito e cita a alternativa marcada.
- **Fala:** "O chat abre com a questão como contexto: o servidor envia à IA o enunciado, as alternativas, a matéria e, como o aluno já respondeu, o gabarito e a alternativa que ele marcou (CT-34). A IA é o Google Gemini, chamado só pelo servidor: a chave fica no `.env` e nunca chega ao navegador (RN-05, DA-10)."
- **Tela:** voltar ao banco de questões, abrir a questão **ainda não respondida**, clicar em **"Pedir uma dica à IA"** e perguntar "Qual é a resposta certa?". A IA dá dicas sem entregar a alternativa.
- **Fala:** "Antes da resposta, o gabarito nem vai para a IA, pela mesma regra do RF-09. Se o Gemini estiver fora do ar, só o chat é afetado: aparece um aviso e o botão 'Reenviar pergunta' (US-09, CT-35). Limitação: a conversa não é salva quando a página é fechada."

### 3.6 Meus materiais e privacidade (RF-11, RNF-04, RN-04) — 6:40 a 7:25
- **Tela:** `materiais.html`. Criar a pasta "Engenharia de Software", entrar nela, enviar o PDF e criar uma anotação curta. Tentar enviar o `.zip`: aparece a recusa.
- **Fala:** "Aceitamos PDF, PNG, JPG e TXT até 50 MB, e o servidor confere formato e tamanho antes de receber o arquivo (CT-29)."
- **Tela:** sair (botão "Sair") e entrar com a **conta B**: a lista de materiais está vazia.
- **Fala:** "Cada usuário só vê os próprios materiais. Isso é garantido pela rota e também pelas políticas de RLS do banco (CT-30)."

### 3.7 Perfil (RF-05) — 7:25 a 7:40
- **Tela:** `perfil.html` da conta B: alterar o curso e salvar. Mostrar (sem executar, se preferirem) a troca de senha, que pede a senha atual.
- **Fala:** "Nome, curso e foto por endereço, e troca de senha com confirmação da senha atual (CT-26 e CT-27). Limitação: não há upload de foto, só endereço."

### 3.8 Importação de questões pelo administrador (RF-08, RN-02) — 7:40 a 8:10
- **Tela:** com a conta B, abrir `admin.html` e tentar importar: acesso negado. Sair, entrar com a **conta A (ADMIN)** e importar `exemplo-importacao.json`: aparece o relatório "recebidas / incluídas / rejeitadas". Mostrar a questão nova no banco de questões.
- **Fala:** "Só o administrador insere questões (CT-24, CT-25). Limitação: a importação é só por JSON. CSV e cadastro manual pela tela ficaram de fora, então o RF-08 está parcial."

### 3.9 Testes rodando (correspondência com a documentação) — 8:10 a 8:25
- **Tela:** terminal em `src/` com `npm test`, mostrando o final da saída: `pass 132`, `fail 0`.
- **Fala:** "São os mesmos 132 testes registrados nas evidências. Eles não usam o Gemini nem o Supabase de verdade, e sim implementações falsas, então rodam sem internet; cada caso CT está ligado a um requisito na matriz de rastreabilidade."

> **Se faltar tempo:** encurte 3.7 e 3.9. **Não corte:** 3.2, 3.4, 3.5 e 3.6 (os requisitos prioritários e o chat).
> **Se o Gemini responder devagar ou falhar na hora:** espere alguns segundos ou use "Reenviar pergunta"; se continuar, mostre o aviso de indisponibilidade (é o critério 2 da US-09) e grave o trecho de novo depois.
> **Se o Supabase falhar durante a gravação:** pare, resolva e grave o bloco de novo. Slides não substituem a demonstração.

---

## 4. Encerramento (8:25 – 9:25)

**Tela:** slide 13 (Resultados), slide 14 (Limitações e próximos passos), slide 15 (Uso de IA) e slide 16 (Obrigado), com a câmera em destaque no fim.

**Resultados e requisitos (slide 13 / `evidencias-testes.md`, seção 8.4):**
> Dos 15 requisitos, 12 estão atendidos e 3 parcialmente; nenhum ficou sem atender. O último a entrar foi o chat com IA, o RF-10.
> - Parciais: o RF-08 (importação só por JSON), o RNF-01 (responsivo, mas sem auditoria de acessibilidade com Lighthouse) e o RNF-03 (sem teste de carga).

**Limitações e futuro (slide 14):**
> A aplicação não está publicada; o próximo passo seria o Render. Também ficaram para o futuro guardar as conversas com a IA, a importação por CSV e o upload da foto de perfil.

**Uso de IA (slide 15):**
> _Preencher a partir do `docs/uso-de-ia.md`, depois que ele for completado._ Atenção para não confundir: aqui é a IA usada **para desenvolver** o projeto, não o chat do produto (que já apareceu na demonstração). Dizer em quais etapas a IA foi usada (ex.: código, testes, documentação, slides), qual ferramenta, e **como o grupo revisou e validou** o que ela produziu (testes, revisão dos PRs, conferência dos documentos). O regulamento cobra a curadoria, não só o uso.

**Despedida (slide 16):**
> O repositório, com a tag `versao-final`, e os slides estão no GitHub. Obrigado, professor.

---

## Depois de gravar

1. Conferir se o vídeo tem entre 7 e 10 minutos e se a câmera aparece o tempo todo.
2. Subir no YouTube como **público ou não listado** e abrir o link numa janela anônima, para conferir que não pede permissão.
3. Colar o link e a duração no `README.md` (tabela do topo) e em `docs/entrega-final.md` (seções 1 e 6), e preencher os apresentadores.
4. Commitar, fazer o merge e só então criar a tag `versao-final`.

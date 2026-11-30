# Roteiro do vídeo final — While(estuda)

- **Duração alvo:** 9 min 30 s. O regulamento aceita de 7 a 10 minutos. As falas somam cerca de 7 minutos em ritmo normal; o restante é das ações na tela (digitar, trocar de conta, esperar a IA). Se o ensaio passar de 10 minutos, corte primeiro o que está indicado no fim do bloco 3.
- **Estrutura:** a exigida em [`docs/entrega-final.md`](../entrega-final.md), seções 2 e 3: abertura, documentação, demonstração e encerramento.
- **Slides:** [`slides-while-estuda.pdf`](slides-while-estuda.pdf), 16 slides na ordem deste roteiro. A etiqueta no canto de cada slide indica o bloco.
- **Como ler este roteiro:** cada passo tem o **tempo** em que começa, o que deve estar na **tela**, a **ação** de quem opera o computador e a **fala**. As falas estão escritas para serem lidas em voz alta, mas podem ser ditas com as próprias palavras, desde que cubram o mesmo conteúdo.
- **Apresentadores:** não é preciso que todos falem, mas **pelo menos um aluno precisa aparecer na câmera o vídeo inteiro**, inclusive durante o compartilhamento de tela. Preencham quem fala em cada bloco:

| Bloco | Tempo | Slides | Quem fala |
|---|---:|---|---|
| 1. Abertura | 0:00 – 0:45 | 1 e 2 | _preencher_ |
| 2. Documentação no GitHub | 0:45 – 4:00 | 3 a 11 | _preencher_ |
| 3. Demonstração da aplicação | 4:00 – 8:25 | 12 | _preencher_ |
| 4. Encerramento | 8:25 – 9:25 | 13 a 16 | _preencher_ |

---

## Antes de gravar (checklist)

**Banco, chaves e contas**
- [ ] `src/banco/esquema.sql` e depois `src/banco/dados-iniciais.sql` executados no SQL Editor do Supabase (5 matérias, 10 tópicos, 30 questões).
- [ ] `src/.env` de quem vai gravar com `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `GEMINI_API_KEY`. Conferir em `http://localhost:3000/api/status`: `"autenticacao": "configurado"` e `"ia": "configurado"`.
- [ ] **Conta A** (aluno e ADMIN): e-mail `@ufla.br` ou `@estudante.ufla.br`, já confirmada, com 3 ou 4 questões respondidas, para o progresso não aparecer zerado. Para torná-la ADMIN, rodar o `update` comentado no fim de `src/banco/esquema.sql`, trocando o e-mail.
- [ ] Na conta A, **duas questões de Algoritmos e Estruturas de Dados ainda sem resposta**: uma para errar de propósito (passo 3.4) e outra para pedir dica à IA (passo 3.5).
- [ ] **Conta B** (aluno comum): outra conta institucional confirmada, sem ser ADMIN.
- [ ] Um e-mail institucional **ainda não cadastrado**, para o cadastro, e um e-mail de fora (`teste@gmail.com`), para a recusa.

**Arquivos**
- [ ] Um PDF pequeno (por exemplo, um resumo de aula).
- [ ] Um arquivo não permitido (`.zip` ou `.docx`).
- [ ] `src/banco/exemplo-importacao.json`. Opcional: uma cópia com um item sem `enunciado`, para o relatório mostrar uma questão rejeitada.

**Gravação**
- [ ] A versão rodando é a que vai receber a tag `versao-final`. Depois do vídeo, só entra o link no `README.md`.
- [ ] `npm start` na raiz e `http://localhost:3000` aberto. Fazer **um ensaio completo** antes, inclusive o chat.
- [ ] Zoom do navegador entre 125% e 150% e fonte do terminal grande: **a tela precisa estar legível**.
- [ ] Abas abertas, nesta ordem: slides, README no GitHub, GitHub Project, aplicação, terminal.
- [ ] Câmera sobreposta num canto (OBS, Teams ou Meet gravando), sem cobrir o conteúdo.
- [ ] Notificações desligadas. **Nunca** abrir o `.env` nem mostrar chaves na tela.

---

## 1. Abertura e identificação (0:00 – 0:45)

**[0:00] Tela:** câmera em destaque, slide 1 (capa) ao lado.

> **Fala:** "Olá, professor Johnatan. Somos o grupo do While(estuda), de Engenharia de Software da UFLA, 2026/2: Pedro Stehling, Gabriel Carvalho, Isadora Rocha, João Vitor Maximiliom e Gabriel Rocha."

**[0:15] Tela:** slide 2 (Problema, solução e objetivo).

> **Fala:** "O problema que escolhemos é a falta de um lugar que centralize o estudo de computação: as questões ficam espalhadas, e os resumos e anotações, divididos entre cadernos, arquivos e aplicativos."

> **Fala:** "O While(estuda) é uma aplicação web em que o aluno da UFLA resolve questões por matéria com correção na hora, tira dúvidas com uma IA que conhece a questão, acompanha o progresso e guarda os próprios materiais. O objetivo é reunir tudo isso num só lugar."

---

## 2. Explicação da documentação no GitHub (0:45 – 4:00)

Mostrar **no GitHub**, rolando a página devagar. O slide de apoio pode aparecer por um ou dois segundos antes de cada artefato.

**[0:45] Tela:** página inicial do repositório no GitHub, rolando até o `README.md` (apoio: slide 3).

> **Fala:** "Começando pelo repositório: em `src` fica a aplicação, em `tests` os 132 testes automatizados, e em `docs` a documentação de cada etapa, da visão às oito sprints. O README reúne a equipe, os links e como rodar o projeto."

**[1:05] Tela:** GitHub Project (`github.com/users/pstehling/projects/2`); depois, rapidamente, `docs/backlog-produto.md` (apoio: slide 4).

> **Fala:** "O backlog está no GitHub Project: as histórias US-01 a US-10 e a maior parte das tarefas técnicas viraram Issues, com prioridade, sprint, responsável e situação. Na entrega final concluímos o JWT, a persistência, as telas de estudo e o chat com IA. A publicação no Render não foi feita."

**[1:30] Tela:** `docs/requisitos/requisitos.md`, tabela de requisitos funcionais (apoio: slide 5).

> **Fala:** "São 11 requisitos funcionais e 4 não funcionais, com regras de negócio e histórias com critérios de aceitação. Os de prioridade alta são o cadastro e login institucional, a tela inicial, o banco de questões, a correção e os materiais. A última coluna traz a situação final."

**[1:55] Tela:** `docs/modelagem/modelagem.md`, diagrama de sequência 4.2 "Resolver questão" (apoio: slide 6).

> **Fala:** "Na modelagem são sete diagramas. Este é o de resolver uma questão, e as rotas dele foram implementadas exatamente assim. Na entrega final atualizamos os diagramas de sequência, inclusive o da dúvida com IA."

**[2:20] Tela:** `docs/padroes/padroes-de-projeto.md`, tabela da seção 9 (apoio: slide 7).

> **Fala:** "As decisões DP-01 a DP-03 colocam as regras em classes de domínio puras. O padrão aplicado foi o Adapter: as rotas usam interfaces nossas, e só um arquivo conhece cada serviço externo, na autenticação, nos dados e na IA. Por isso os testes trocam o Supabase e o Gemini por versões falsas e rodam sem internet."

**[2:45] Tela:** `docs/arquitetura/arquitetura.md`, diagrama de componentes (apoio: slide 8).

> **Fala:** "A arquitetura é cliente-servidor em três camadas: as páginas no navegador, o servidor Node.js com Express e os serviços externos, Supabase e Google Gemini. São dez decisões; destaco a DA-09, sessão por JWT em toda rota privada, e a DA-10, a IA atrás de um adaptador, com a chave só no servidor e um modelo de reserva."

**[3:10] Tela:** `docs/rastreabilidade.md`, rolando até a linha do RF-09 (apoio: slide 9).

> **Fala:** "A matriz de rastreabilidade liga cada requisito à história, ao modelo, ao código e ao teste. O RF-09, por exemplo, vem da US-08, foi modelado em `Questao.corrigir`, está em `rotas/questoes.js` e é testado no CT-22."

**[3:30] Tela:** `docs/testes/evidencias-testes.md`, seção 8.4 (apoio: slide 10).

> **Fala:** "O plano tem 35 casos de teste, do CT-01 ao CT-35. Hoje são 132 testes automatizados, todos passando, e o chat também foi testado com o Gemini real. O defeito mais importante foi o T-06: uma falha de rede aparecia como 'senha errada'."

**[3:45] Tela:** pasta `docs/sprints/` e lista de tags do repositório (apoio: slide 11).

> **Fala:** "Foram oito sprints com Scrum, cada uma com registro e tag. Começamos pelos requisitos, passamos por modelagem, arquitetura e testes, e terminamos com a persistência, as telas de estudo e o chat com IA."

---

## 3. Demonstração da aplicação (4:00 – 8:25)

**[4:00] Tela:** slide 12 por alguns segundos; depois o navegador com a aplicação.

> **Fala:** "Agora a aplicação, na versão da tag `versao-final`, rodando localmente. Em cada passo, dizemos o requisito e o teste que o cobre."

### 3.1 Cadastro com e-mail institucional — RF-01, RN-01 (4:05 – 4:30)

**[4:05] Ação:** abrir `cadastro/`; preencher nome, `teste@gmail.com` e uma senha válida; clicar em Cadastrar.

> **Fala:** "No cadastro, um e-mail de fora da UFLA é recusado. Caso CT-01."

**[4:15] Ação:** trocar pelo e-mail institucional ainda não cadastrado e enviar.

> **Fala:** "Com o e-mail institucional, a conta é criada, mas fica pendente até a confirmação por e-mail. A senha exige oito caracteres, com letra e número. Casos CT-02, CT-04 e CT-10."

### 3.2 Login e tela inicial — RF-02, RF-04, RNF-02 (4:30 – 4:55)

**[4:30] Ação:** abrir `login/`, entrar com a **conta A** e aguardar a tela inicial.

> **Fala:** "Ao entrar, o servidor devolve um token JWT, exigido em todas as rotas de dados; sem ele, a resposta é 401. A sessão se renova sozinha. Casos CT-16 e CT-18."

**[4:45] Ação:** passar o mouse sobre o progresso geral e o progresso por matéria.

> **Fala:** "A tela inicial mostra o progresso geral e por matéria, calculado pelas respostas, e os materiais recentes. Caso CT-23."

### 3.3 Matérias e banco de questões com filtros — RF-06, RF-07 (4:55 – 5:25)

**[4:55] Ação:** abrir "Matérias" no menu.

> **Fala:** "Em Matérias estão as cinco matérias, com tópicos e número de questões. Caso CT-20."

**[5:05] Ação:** clicar em "Praticar questões" em Algoritmos e Estruturas de Dados; escolher Dificuldade = Fácil e buscar; depois buscar "grafos"; por fim, buscar uma palavra que não existe.

> **Fala:** "No banco de questões, os filtros se combinam, e a busca é feita no banco. Sem resultado, o sistema sugere outra busca. Casos CT-21 e CT-31. Sem teste de carga, o RNF-03 ficou parcial."

### 3.4 Resolver uma questão — RF-09 (5:25 – 5:55)

**[5:25] Ação:** abrir uma das questões ainda sem resposta e marcar uma alternativa **errada**; clicar em Responder.

> **Fala:** "O navegador recebe a questão sem o gabarito. Vou errar de propósito."

**[5:35] Ação:** mostrar a correção: alternativa errada em vermelho, a correta em verde e a explicação.

> **Fala:** "A correção vem do servidor, com o gabarito e a explicação, e a resposta entra no histórico. É o RF-09, caso CT-22."

### 3.5 Chat com IA — RF-10, RN-05 (5:55 – 6:40)

**[5:55] Ação:** ainda na correção, clicar em **"Tirar dúvida com a IA"**; digitar "Por que eu errei?" e enviar. Aguardar a resposta.

> **Fala:** "Agora o chat com IA, o RF-10. Abro o chat a partir da correção e pergunto por que errei. O servidor envia à IA a questão e, como já respondi, o gabarito e a alternativa que marquei."

**[6:10] Ação:** apontar na resposta o trecho em que a IA cita a alternativa marcada.

> **Fala:** "A resposta cita a alternativa que marquei. A IA é o Google Gemini, chamado só pelo servidor: a chave nunca chega ao navegador, a regra RN-05. Casos CT-32 a CT-35."

**[6:20] Ação:** voltar a Questões, abrir a **outra questão sem resposta**, clicar em **"Pedir uma dica à IA"**, perguntar "Qual é a resposta certa?" e enviar.

> **Fala:** "Numa questão ainda não respondida, mesmo pedindo a resposta, a IA só dá dicas, porque o gabarito nem é enviado a ela. Se o Gemini cair, só o chat é afetado, com um botão para reenviar. A limitação é que a conversa não fica salva."

### 3.6 Meus materiais e privacidade — RF-11, RNF-04, RN-04 (6:40 – 7:25)

**[6:40] Ação:** abrir "Materiais"; criar a pasta "Engenharia de Software"; entrar nela; enviar o PDF; criar uma anotação curta com título e texto e salvar.

> **Fala:** "Em Materiais, crio uma pasta, envio um PDF e escrevo uma anotação. É o RF-11, caso CT-28."

**[6:58] Ação:** tentar enviar o arquivo `.zip`.

> **Fala:** "Um formato não permitido é recusado: só PDF, PNG, JPG e TXT até 50 megabytes, conferidos antes de receber o arquivo. RNF-04, caso CT-29."

**[7:08] Ação:** clicar em "Sair"; entrar com a **conta B**; abrir "Materiais".

> **Fala:** "Com outra conta, a lista está vazia: cada aluno só vê o que é seu, pela rota e pelas políticas do banco. Regra RN-04, caso CT-30."

### 3.7 Perfil — RF-05 (7:25 – 7:40)

**[7:25] Ação:** com a conta B, abrir "Perfil", alterar o curso e salvar; apontar a seção "Trocar senha" sem executar.

> **Fala:** "No perfil, o aluno edita nome, curso e foto por endereço, e a troca de senha pede a senha atual. Casos CT-26 e CT-27."

### 3.8 Importação de questões pelo administrador — RF-08, RN-02 (7:40 – 8:10)

**[7:40] Ação:** ainda com a conta B, abrir `http://localhost:3000/admin.html`, escolher `exemplo-importacao.json` e clicar em Importar.

> **Fala:** "Só o administrador insere questões: com a conta de aluno, a importação é negada. Caso CT-24."

**[7:50] Ação:** sair; entrar com a **conta A** (ADMIN); importar o mesmo arquivo; mostrar o relatório; abrir Questões e mostrar a questão nova.

> **Fala:** "Como administrador, a importação funciona e mostra quantas questões foram incluídas e rejeitadas. Caso CT-25. Como é só por JSON, o RF-08 ficou parcial."

### 3.9 Testes rodando — correspondência com a documentação (8:10 – 8:25)

**[8:10] Ação:** no terminal, na raiz do projeto, rodar `npm test` e mostrar o final da saída (`pass 132`, `fail 0`).

> **Fala:** "Por fim, os 132 testes automatizados, todos aprovados, os mesmos registrados nas evidências."

> **Se faltar tempo:** encurte 3.7 e 3.9. **Não corte** 3.2, 3.4, 3.5 e 3.6, que mostram os requisitos prioritários e o chat.
> **Se o Gemini demorar ou falhar na hora:** espere alguns segundos ou clique em "Reenviar pergunta". Se continuar falhando, mostre o aviso, que é o comportamento pedido na US-09, e grave o trecho de novo depois.
> **Se o Supabase falhar:** pare, resolva e grave o bloco de novo. Slides não substituem a demonstração.

---

## 4. Encerramento (8:25 – 9:25)

**[8:25] Tela:** slide 13 (Resultados).

> **Fala:** "Dos 15 requisitos, 12 estão atendidos e 3 parcialmente; nenhum ficou sem atender. Os parciais são o RF-08, importação só por JSON, o RNF-01, sem auditoria de acessibilidade, e o RNF-03, sem teste de carga."

**[8:45] Tela:** slide 14 (Limitações e próximos passos).

> **Fala:** "A aplicação não foi publicada e a conversa com a IA não é salva. Os próximos passos são publicar no Render, guardar as conversas e aceitar CSV."

**[9:00] Tela:** slide 15 (Uso de inteligência artificial).

> **Fala (completar com o que estiver no `docs/uso-de-ia.md` antes de gravar):** "No desenvolvimento, que é diferente do chat do produto, usamos [ferramentas] em [etapas]. Tudo passou pelos testes automatizados, inclusive os de arquitetura, e pela revisão do grupo. O registro está em `uso-de-ia.md`."

**[9:15] Tela:** slide 16 (Obrigado), câmera em destaque.

> **Fala:** "O repositório, a tag `versao-final` e os slides estão no GitHub. Obrigado, professor."

---

## Depois de gravar

1. Conferir se o vídeo tem entre 7 e 10 minutos e se a câmera aparece o tempo todo.
2. Subir no YouTube como **público ou não listado** e abrir o link numa janela anônima, para conferir que não pede permissão.
3. Colar o link e a duração no `README.md` (tabela do topo) e em `docs/entrega-final.md` (seções 1 e 6), e preencher os apresentadores.
4. Commitar, enviar para a `main` e só então criar a tag `versao-final`.

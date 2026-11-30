# Padrões de projeto aplicados

> **Artefato central da Sprint 5.** Só registre um padrão quando ele resolver um problema concreto e estiver identificável no código. Não é obrigatório forçar vários padrões.

**Resumo:** um padrão foi aplicado — **Adapter**, isolando o Supabase Auth atrás de uma interface do próprio projeto (`ServicoAutenticacao`). Os demais padrões avaliados e o motivo de não terem sido usados estão na seção 7.

---

## 1. Problema recorrente identificado

O problema foi encontrado em [`src/server.js`](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js), na versão da `main` antes desta sprint (commit `8e34340`). As quatro rotas do fluxo de autenticação (RF-01, RF-02, RF-03) repetiam o mesmo trecho:

1. obter o cliente do Supabase e verificar se ele existe;
2. chamar diretamente um método do SDK (`supabase.auth.signUp`, `signInWithPassword`, `resetPasswordForEmail`, `setSession`, `updateUser`), montando os parâmetros no formato do Supabase (`password`, `options.emailRedirectTo`, `access_token`, `refresh_token`);
3. interpretar o erro do Supabase **pelo texto em inglês da mensagem** para decidir o código HTTP.

O ponto 3 era o mais frágil. Trechos reais da versão anterior:

```js
// /api/cadastro — linha 69
if (/already registered/i.test(error.message)) {
  return res.status(409).json({ sucesso: false, erro: 'Este e-mail já está cadastrado.' });
}

// /api/login — linha 94 (implementa a RN-03)
if (error.message === 'Email not confirmed') {
  return res.status(403).json({ ... 'Conta não verificada...' });
}
```

Consequências concretas observadas no projeto:

| Sintoma | Onde aparecia | Por que é um problema |
|---|---|---|
| Regra de negócio dependente de texto do fornecedor | Linhas [69](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L69) e [94](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L94) de `server.js` | Se o Supabase mudar a frase (o que não é uma mudança de API), a RN-03 deixa de funcionar **sem nenhum erro**: a conta não verificada passa a receber `401 E-mail ou senha incorretos` em vez de `403 Conta não verificada`. O SDK instalado (`@supabase/auth-js` 2.109.0) já oferece um campo estável para isso, `error.code` (`email_not_confirmed`, `user_already_exists`, `email_exists`), que o código não usava. |
| Conhecimento do SDK espalhado por 4 rotas | 5 chamadas `supabase.auth.*` em `server.js` (linhas [59](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L59), [90](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L90), [116](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L116), [146](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L146), [156](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L156)) | Cada rota acumulava duas responsabilidades: tratar HTTP e conhecer a API do Supabase. Uma mudança no fornecedor obrigava a mexer em todas. |
| Testes presos ao formato do Supabase | [`tests/auth.test.js`](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/tests/auth.test.js#L16), função `supabaseFalso` e mensagens nas linhas 73, 79 e 85 | Para testar uma rota, o teste precisava imitar o SDK do Supabase, inclusive as frases em inglês. |

**Por que é recorrente, e não um caso isolado:** o mesmo trecho se repetia nas 4 rotas existentes e voltaria a aparecer nas próximas funcionalidades de conta que ainda estão no backlog e também dependem do Supabase Auth — o **logout** (RF-02, ainda pendente) e a **troca de senha no perfil** (RF-05 / US-04, critério 2).

**Relação com os princípios do Cap. 5:** é um caso de **acoplamento ruim**: as rotas dependiam de detalhes instáveis de outro módulo (o texto das mensagens), e não de uma interface estável. Também violava a **inversão de dependências** ("prefira interfaces a classes": as rotas dependiam da implementação concreta do Supabase), o **ocultamento de informação** (detalhes do fornecedor visíveis em toda a camada de rotas) e a **responsabilidade única** (cada rota tinha dois motivos para mudar: o contrato HTTP e a API do Supabase).

---

## 2. Padrão aplicado

### PP-01 — Adapter (Adaptador)

- **Problema que resolve:** as rotas precisam de "cadastrar, entrar, pedir recuperação e redefinir senha" com resultados no vocabulário do nosso domínio; o Supabase oferece essas operações com outra interface (nomes, parâmetros e erros próprios). O Adapter converte a interface do Supabase na interface que as rotas esperam, num único lugar.
- **Contexto no projeto:** backend Express em `src/server.js`, fluxo "Cadastro, verificação e login" (modelagem, seção 4.1).
- **Participantes do padrão no código:**
  - **Target (alvo):** `ServicoAutenticacao` + `MOTIVOS_FALHA_AUTENTICACAO` — [`src/servicos/servico-autenticacao.js`](../../src/servicos/servico-autenticacao.js)
  - **Adapter:** `AdaptadorSupabaseAuth` — [`src/servicos/adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js)
  - **Adaptee (adaptado):** `SupabaseAuthClient` (`clienteSupabase.auth`, de `@supabase/supabase-js`)
  - **Client:** as rotas `/api/cadastro`, `/api/login`, `/api/recuperar-senha` e `/api/salvar-nova-senha` e a função `obterServicoAutenticacao()` — em `src/server.js` na Sprint 5; desde a Sprint 6, rotas em [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js) e função em [`src/app.js`](../../src/app.js) (reorganização arquitetural, ver [`arquitetura.md`](../arquitetura/arquitetura.md))
- **Requisitos relacionados:** `RF-01`, `RF-02`, `RF-03`, `RN-03`, `RNF-02`
- **Issue/PR:** [#21](https://github.com/pstehling/tp-eng-software/issues/21) (T-05, implementação e validação do padrão) / [PR #29](https://github.com/pstehling/tp-eng-software/pull/29) (branch `sprint-5v1` integrada à `main`)

---

## 3. Estrutura do padrão

### 3.1 Diagrama de classes (participantes reais)

```mermaid
classDiagram
    class RotasAutenticacao {
        <<Client — src/server.js>>
        +POST /api/cadastro
        +POST /api/login
        +POST /api/recuperar-senha
        +POST /api/salvar-nova-senha
        obterServicoAutenticacao()
    }

    class ServicoAutenticacao {
        <<abstract — Target>>
        +cadastrar(nome, email, senha, urlConfirmacao)
        +entrar(email, senha)
        +solicitarRecuperacaoSenha(email, urlRedefinicao)
        +redefinirSenha(tokenAcesso, tokenRenovacao, novaSenha)
    }

    class MOTIVOS_FALHA_AUTENTICACAO {
        <<enumeration>>
        EMAIL_JA_CADASTRADO
        EMAIL_NAO_CONFIRMADO
        CREDENCIAIS_INVALIDAS
        TOKEN_INVALIDO
        ERRO_SERVICO
    }

    class AdaptadorSupabaseAuth {
        <<Adapter>>
        -auth
        +cadastrar(...)
        +entrar(...)
        +solicitarRecuperacaoSenha(...)
        +redefinirSenha(...)
    }

    class SupabaseAuthClient {
        <<Adaptee — @supabase/supabase-js>>
        +signUp()
        +signInWithPassword()
        +resetPasswordForEmail()
        +setSession()
        +updateUser()
    }

    class ServicoAutenticacaoEmMemoria {
        <<somente nos testes>>
    }

    RotasAutenticacao --> ServicoAutenticacao : usa
    RotasAutenticacao ..> MOTIVOS_FALHA_AUTENTICACAO : decide o status HTTP
    ServicoAutenticacao <|-- AdaptadorSupabaseAuth
    ServicoAutenticacao <|-- ServicoAutenticacaoEmMemoria
    AdaptadorSupabaseAuth --> SupabaseAuthClient : delega
    AdaptadorSupabaseAuth ..> MOTIVOS_FALHA_AUTENTICACAO : traduz error.code
```

### 3.2 Login depois da mudança

```mermaid
sequenceDiagram
    participant UI as Frontend (login/)
    participant R as Rota /api/login
    participant A as AdaptadorSupabaseAuth
    participant S as Supabase Auth

    UI->>R: POST /api/login {email, senha}
    R->>A: entrar({email, senha})
    A->>S: signInWithPassword({email, password})
    S-->>A: { error: { code: "email_not_confirmed" } }
    A-->>R: { sucesso: false, motivo: EMAIL_NAO_CONFIRMADO }
    R-->>UI: 403 Conta não verificada (RN-03)
```

A rota decide **o que responder** (status e mensagem em português); o adaptador decide **como falar com o Supabase** e como interpretar o que ele devolve.

---

## 4. Evidência no código

| Papel no padrão | Arquivo/classe/função | Link |
|---|---|---|
| Target | `ServicoAutenticacao` (classe abstrata, mesmo estilo de `ItemDoRepositorio`) e `MOTIVOS_FALHA_AUTENTICACAO` | [`src/servicos/servico-autenticacao.js`](../../src/servicos/servico-autenticacao.js) |
| Adapter | `AdaptadorSupabaseAuth`; tradução de erros em `emailJaCadastrado()` e `emailNaoConfirmado()` | [`src/servicos/adaptador-supabase-auth.js`](../../src/servicos/adaptador-supabase-auth.js) |
| Adaptee | cliente `@supabase/supabase-js` (`createClient`), criado em `obterSupabase()` | [`server.js#L20` (Sprint 5)](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L20); desde a Sprint 6 em [`src/app.js`](../../src/app.js) |
| Client — ponto de criação | `obterServicoAutenticacao()` | [`server.js#L32` (Sprint 5)](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L32); desde a Sprint 6 em [`src/app.js`](../../src/app.js) |
| Client — rotas | `/api/cadastro`, `/api/login`, `/api/recuperar-senha`, `/api/salvar-nova-senha` | [`#L56`](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L56), [`#L92`](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L92), [`#L118`](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L118), [`#L143`](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L143) (Sprint 5); desde a Sprint 6 em [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js) |
| Teste do adaptador | 8 testes: tradução de parâmetros e de `error.code`, mesmo com mensagem alterada | [`tests/adaptador-autenticacao.test.js`](../../tests/adaptador-autenticacao.test.js) |
| Teste do cliente com outra implementação | `ServicoAutenticacaoEmMemoria`: as rotas funcionam sem Supabase algum | [`tests/adaptador-autenticacao.test.js`](../../tests/adaptador-autenticacao.test.js) |
| Teste de não regressão | `tests/auth.test.js` **sem nenhuma alteração** continua passando — o Supabase falso agora é chamado através do adaptador | [`tests/auth.test.js`](../../tests/auth.test.js) |

Links fixados na tag (funcionam depois que a tag `sprint-05` for enviada): [`src/servicos/` na tag](https://github.com/pstehling/tp-eng-software/tree/sprint-05/src/servicos), [`src/server.js` na tag](https://github.com/pstehling/tp-eng-software/blob/sprint-05/src/server.js).

### 4.1 Antes e depois

| Aspecto | Antes (`8e34340`) | Depois (`sprint-05`) |
|---|---|---|
| Quem conhece o SDK do Supabase | As 4 rotas de `server.js` (5 chamadas `supabase.auth.*`) | Somente `AdaptadorSupabaseAuth` |
| Como "e-mail já cadastrado" é detectado | `/already registered/i.test(error.message)` — **nunca disparava** com a confirmação de e-mail ativa (ver seção 6.1) | Usuário fictício sem identidades (`data.user.identities` vazio) **ou** `error.code` ∈ {`user_already_exists`, `email_exists`}; a mensagem só é usada como alternativa quando não há código |
| Como "conta não verificada" (RN-03) é detectada | `error.message === 'Email not confirmed'` | `error.code === 'email_not_confirmed'`, com a mesma alternativa |
| O que a rota recebe | Objeto de erro do Supabase | `{ sucesso, motivo, detalhe }` com `motivo` em `MOTIVOS_FALHA_AUTENTICACAO` (mesmo formato de `validarUpload`) |
| Como testar uma rota | Imitar o SDK do Supabase e suas frases | Injetar qualquer implementação de `ServicoAutenticacao` em `app.locals.servicoAutenticacao` |
| Contrato HTTP com o frontend | status 201/400/401/403/409/503 + `{ sucesso, erro, mensagem, redirecionar }` | **Idêntico** — nenhuma alteração em `src/public/` |

Trecho da rota de login depois da mudança ([`server.js#L92` na Sprint 5](https://github.com/pstehling/tp-eng-software/blob/53f0ae07dcdf9502837b602c08c7687af18d127d/src/server.js#L92); desde a Sprint 6 em [`src/rotas/autenticacao.js`](../../src/rotas/autenticacao.js)):

```js
const resultado = await servicoAuth.entrar({ email, senha });

if (!resultado.sucesso) {
  if (resultado.motivo === MOTIVOS_FALHA_AUTENTICACAO.EMAIL_NAO_CONFIRMADO) {
    return res.status(403).json({ ... 'Conta não verificada...' });
  }
  return res.status(401).json({ sucesso: false, erro: 'E-mail ou senha incorretos.' });
}
```

### 4.2 Como verificar

```bash
cd src
npm install
npm test     # 45 testes: os 33 anteriores (inalterados) + 12 do padrão
npm start    # http://localhost:3000 — cadastro, login e recuperação de senha
```

| Evidência | Resultado |
|---|---|
| [`docs/evidencias/sprint-05-testes-antes.txt`](../evidencias/sprint-05-testes-antes.txt) | 33 testes, 33 aprovados — código anterior à mudança |
| [`docs/evidencias/sprint-05-testes-depois.txt`](../evidencias/sprint-05-testes-depois.txt) | 45 testes, 45 aprovados — mesmos 33 testes sem alteração + 12 novos |

---

## 5. Alternativas e justificativa

| Alternativa | Vantagem | Limitação no contexto do projeto |
|---|---|---|
| **Não usar padrão:** manter as chamadas nas rotas e só trocar `error.message` por `error.code` | Menor mudança possível; resolveria a fragilidade das mensagens | O conhecimento do SDK continuaria espalhado pelas 4 rotas (e pelas próximas: logout e troca de senha); os testes continuariam imitando o Supabase. Resolve o sintoma, não a causa (acoplamento das rotas ao fornecedor). |
| **Funções utilitárias soltas** (ex.: `traduzirErroSupabase(error)`) chamadas pelas rotas | Centraliza a tradução de erros sem criar classes | As rotas continuariam chamando `supabase.auth.*` e montando parâmetros do Supabase; só metade do acoplamento seria removida. |
| **Facade** | Estrutura de código muito parecida (uma classe que esconde o subsistema) | O objetivo da Facade é simplificar um subsistema complexo; aqui o Supabase já tem uma API simples. O problema real é de **conversão**: nomes, parâmetros e erros do fornecedor para o vocabulário do domínio, definido pelo lado de quem usa (as rotas). Por isso o padrão que descreve a intenção é o Adapter. |
| **Adapter** (escolhida) | Um único ponto conhece o Supabase; erros traduzidos por código estável; rotas e testes dependem de uma interface nossa | Custo de dois arquivos novos e de uma indireção (seção 6). |

**Justificativa da escolha:** o Adapter é a forma mais direta de cumprir a recomendação do Cap. 5 de "depender de interfaces estáveis" sem alterar o fornecedor nem o contrato com o frontend. A interface foi desenhada a partir do que as rotas precisam (Target definido pelo cliente), e não copiando a API do Supabase.

---

## 6. Resultado observado

**Benefícios verificados:**

- **A RN-03 deixou de depender de uma frase em inglês.** O teste "conta não confirmada é reconhecida pelo código do erro" usa `{ code: 'email_not_confirmed', message: 'Outro texto' }` e passa; no código anterior essa situação resultaria em `401` em vez de `403`.
- **Ponto único de mudança.** Se o Supabase mudar algo, ou se o grupo trocar de provedor, só `adaptador-supabase-auth.js` muda; as rotas, o frontend e os testes das rotas não.
- **Rotas testáveis sem o Supabase.** `ServicoAutenticacaoEmMemoria` (nos testes) implementa a interface e exercita cadastro, e-mail repetido, conta pendente, login, senha errada e redefinição de senha pelas rotas reais.
- **Comportamento preservado.** Os 33 testes anteriores, incluindo `tests/auth.test.js` sem nenhuma alteração, continuam passando; nenhum arquivo de `src/public/` foi alterado.
- **Coesão das rotas.** Cada rota agora só valida a entrada, chama a interface e escolhe a resposta HTTP.

### 6.1 Defeito encontrado ao validar com o Supabase real

No teste manual com o Supabase real, cadastrar um e-mail **já confirmado** respondia `201 Cadastro realizado! Verifique seu e-mail`, e não `409 Este e-mail já está cadastrado`, violando o critério 2 da US-02.

- **Causa:** com a opção *Confirm email* ativa no projeto, o Supabase não devolve erro nesse caso. Ele devolve um usuário fictício com `identities: []`, para não revelar quais e-mails existem. O erro `User already registered` só acontece com a confirmação desativada (documentação de `signUp` em `@supabase/auth-js`, `GoTrueClient.d.ts`).
- **Não foi introduzido pelo padrão:** o código anterior ([`server.js` em `8e34340`, linhas 59–72](https://github.com/pstehling/tp-eng-software/blob/8e343400d24fbd62b958910466039cedefdacfa2/src/server.js#L59-L72)) só olhava `error` e tinha o mesmo defeito. Os testes antigos não o pegavam porque o Supabase falso devolvia um erro que o Supabase real, com essa configuração, não devolve.
- **Correção:** a função `usuarioFicticio()` em `AdaptadorSupabaseAuth.cadastrar()` traduz esse caso para `EMAIL_JA_CADASTRADO`. **Nenhuma rota, tela ou teste anterior precisou mudar**, o que é justamente o benefício esperado do Adapter: o conhecimento sobre o comportamento do fornecedor fica em um lugar só. Um teste novo cobre o caso (45/45).
- **Trade-off:** o Supabase esconde essa informação para dificultar a descoberta de e-mails cadastrados. Ao responder `409`, a aplicação volta a revelá-la, mas isso é o que a US-02 exige.

**Custos:**

- Dois arquivos novos (~130 linhas, com comentários) e uma camada de indireção a mais para quem lê o fluxo pela primeira vez.
- `MOTIVOS_FALHA_AUTENTICACAO` precisa ser mantido: um novo tipo de falha que a rota precise tratar exige mexer na interface, no adaptador e na rota.

**Limitações conhecidas:**

- **JavaScript não tem interfaces.** `ServicoAutenticacao` é uma classe abstrata verificada em tempo de execução (`new.target`, como já é feito em `ItemDoRepositorio`). Uma implementação que esqueça um método só falha quando ele for chamado; quem garante o contrato são os testes.
- **A interface foi desenhada com os fluxos do Supabase em mente** (link de confirmação por e-mail, token de sessão na redefinição). Um provedor com fluxo muito diferente poderia exigir mudar a interface, não só criar outro adaptador.
- **Falha de rede no login continua virando `401 E-mail ou senha incorretos`.** Esse era o comportamento anterior e foi mantido de propósito para não alterar o contrato nesta sprint. Agora a correção ficou localizada (bastaria o adaptador devolver `ERRO_SERVICO` para erros de rede), mas a mudança de comportamento precisa ser decidida pelo grupo — ver item no backlog. *(Atualização: corrigido na Sprint 7 exatamente assim, só no adaptador e na rota de login — T-06, Issue #22, CT-06.)*
- A tradução ainda usa a mensagem como alternativa quando o erro não tem `code`, para continuar compatível com o Supabase falso de `tests/auth.test.js` e com respostas sem código. Essa alternativa fica restrita ao adaptador.

---

## 7. Padrões avaliados e não aplicados

| Padrão | Por que não foi necessário ou adequado |
|---|---|
| **Strategy** (ex.: trocar o provedor de IA do RF-10) | Avaliado de novo quando o chat foi implementado (seção 9): o provedor é escolhido uma vez, na montagem (`app.js`), e não varia em tempo de execução. O problema era o mesmo da seção 1 (falar com um serviço externo com a nossa interface), então foi resolvido com o Adapter. A troca de modelo dentro do adaptador do Gemini é uma lista de tentativas, não uma família de algoritmos. |
| **Singleton** (cliente do Supabase) | `obterSupabase()` já cria o cliente sob demanda e reaproveita a mesma instância. Um Singleton formal dificultaria a injeção de dublês nos testes (`app.locals`), que é justamente o que os testes usam. |
| **Factory / Factory Method** (para criar o serviço de autenticação) | Há uma só implementação de produção. A escolha cabe em uma função de 4 linhas (`obterServicoAutenticacao()`); uma hierarquia de fábricas não traria benefício. |
| **Facade** | Discutido na seção 5: a estrutura seria parecida, mas a intenção do problema é conversão de interface, não simplificação de um subsistema complexo. |
| **Template Method** (validações de cadastro, senha e upload) | As validações em `src/models/` são funções curtas com regras diferentes entre si; não há um algoritmo comum com passos variáveis que justifique uma classe base. |
| **Decorator / Proxy** (ex.: log ou cache das chamadas de autenticação) | Não há requisito de log, cache ou controle de acesso sobre essas chamadas hoje. |

---

## 8. O mesmo padrão aplicado aos dados (entrega final)

Quando as funcionalidades de estudo foram implementadas (T-09), apareceu o mesmo problema da seção 1: as rotas de questões, perfil e materiais precisariam falar com o banco e o Storage do Supabase, cada uma com a sua forma de consultar e de devolver erros. A solução repetiu o Adapter da PP-01, agora com três interfaces-alvo.

| Papel no Adapter | Participantes | Arquivo |
|---|---|---|
| **Target** | `RepositorioQuestoes`, `RepositorioPerfis`, `RepositorioMateriais` (classes abstratas, métodos e objetos do domínio) | [`src/servicos/repositorios.js`](../../src/servicos/repositorios.js) |
| **Adapter** | `SupabaseRepositorioQuestoes`, `SupabaseRepositorioPerfis`, `SupabaseRepositorioMateriais` | [`src/servicos/adaptador-supabase-dados.js`](../../src/servicos/adaptador-supabase-dados.js) |
| **Adaptee** | cliente do `@supabase/supabase-js` (`from(...).select/insert/update`, `storage.from(...).upload/download`) | — |
| **Client** | rotas de [`src/rotas/`](../../src/rotas/) (`inicio.js`, `questoes.js`, `perfil.js`, `materiais.js`), que recebem `obterRepositorios(usuario)` de [`app.js`](../../src/app.js) |  |
| **Outra implementação do Target** | `RepositorioQuestoesEmMemoria`, `RepositorioPerfisEmMemoria`, `RepositorioMateriaisEmMemoria`, usadas pelos testes | [`src/servicos/repositorios-memoria.js`](../../src/servicos/repositorios-memoria.js) |

**O que o padrão trouxe de novo aqui:** os adaptadores convertem linhas do banco (`alternativa_correta`, `dono_id`) em objetos do domínio (`Questao`, `Pasta`, `Arquivo`) e transformam erro do banco em exceção, tratada pelo app como 500 (DA-05). As rotas foram escritas e testadas inteiras com a implementação em memória (CT-20 a CT-30), sem rede; o adaptador do Supabase tem testes próprios com um cliente falso (CT-31).

**Limitação:** as interfaces foram desenhadas junto com o adaptador do Supabase (o mesmo risco apontado na seção 6 para a autenticação). Por exemplo, `salvarArquivo` recebe o conteúdo inteiro em memória, o que funciona até 50 MB mas não serviria para arquivos muito maiores.

## 9. O mesmo padrão aplicado ao provedor de IA (entrega final, 30/11)

O chat com IA (RF-10, T-15) repetiu o problema da seção 1 pela terceira vez: a rota precisaria montar o formato de requisição do Google Gemini e interpretar os erros HTTP dele. A solução foi a mesma: uma interface-alvo do nosso domínio e um adaptador.

| Papel no Adapter | Participantes | Arquivo |
|---|---|---|
| **Target** | `ServicoIA` (classe abstrata), com o método `responder({ instrucoes, historico })` e os motivos de falha `MOTIVOS_FALHA_IA` | [`src/servicos/servico-ia.js`](../../src/servicos/servico-ia.js) |
| **Adapter** | `AdaptadorGemini`: converte papéis (`assistant` → `model`), põe a chave no cabeçalho, lê o texto da resposta e traduz `429`, `4xx`, `5xx`, tempo limite e bloqueio de segurança para os motivos da interface | [`src/servicos/adaptador-gemini.js`](../../src/servicos/adaptador-gemini.js) |
| **Adaptee** | API REST do Gemini (`POST .../models/<modelo>:generateContent`), chamada com o `fetch` nativo | — |
| **Client** | [`src/rotas/chat.js`](../../src/rotas/chat.js), que recebe `obterServicoIA()` de [`app.js`](../../src/app.js) e não sabe qual provedor responde |  |
| **Outra implementação do Target** | `ServicoIAFalso`, usado pelos testes | [`tests/apoio/aplicacao.js`](../../tests/apoio/aplicacao.js) |

**O que o padrão trouxe aqui:** a rota trata só quatro motivos de falha, todos em português e no nosso vocabulário. Os testes da rota (CT-32 a CT-35) não usam a rede nem gastam a cota da chave. A RN-05 ficou fácil de verificar: só `app.js` importa o adaptador, e um teste de arquitetura confirma isso. Trocar o Gemini por outro provedor exige só um novo adaptador de `ServicoIA`.

**Limitação:** a interface foi desenhada a partir do formato de "conversa com papéis" comum às APIs de chat, que o Gemini também segue; um provedor muito diferente (por exemplo, sem instruções de sistema) exigiria adaptar mais coisas no adaptador.

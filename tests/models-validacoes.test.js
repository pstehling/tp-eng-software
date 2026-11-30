// Testes das regras de domínio acrescentadas na entrega final: edição de perfil (RF-05)
// e nomes/conteúdo dos materiais (RF-11), e regras do chat com IA (RF-10). Complementa tests/models.test.js.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const {
  Usuario, validarNomeItem, validarAnotacao, ConversaIA, AUTORES, Questao, instrucoesDoTutor,
} = require(path.join(__dirname, '..', 'src', 'models'));

describe('Usuario.validarPerfil (RF-05)', () => {
  test('aceita nome, curso e avatar https', () => {
    assert.deepEqual(Usuario.validarPerfil({ nome: 'Ana', curso: 'SI', avatarUrl: 'https://x.com/a.png' }), []);
    assert.deepEqual(Usuario.validarPerfil({ nome: 'Ana' }), []);
  });

  test('recusa nome curto e avatar que não é https', () => {
    const erros = Usuario.validarPerfil({ nome: ' A ', avatarUrl: 'http://x.com/a.png' });
    assert.equal(erros.length, 2);
  });
});

describe('Nomes e anotações de materiais (RF-11)', () => {
  test('nome obrigatório, sem barras e com até 120 caracteres', () => {
    assert.deepEqual(validarNomeItem('Resumos'), []);
    assert.equal(validarNomeItem('  ').length, 1);
    assert.equal(validarNomeItem('a/b').length, 1);
    assert.equal(validarNomeItem('x'.repeat(121)).length, 1);
  });

  test('anotação com conteúdo longo demais é recusada', () => {
    assert.deepEqual(validarAnotacao({ nome: 'Nota', conteudo: 'texto' }), []);
    assert.equal(validarAnotacao({ nome: 'Nota', conteudo: 'x'.repeat(100001) }).length, 1);
  });
});

describe('ConversaIA e instruções do tutor (RF-10)', () => {
  test('a pergunta do estudante tem limite de 2000 caracteres; a resposta da IA, de 10000', () => {
    const conversa = new ConversaIA({ usuarioId: 'u1' });
    assert.doesNotThrow(() => conversa.adicionar(AUTORES.USUARIO, 'x'.repeat(2000)));
    assert.throws(() => conversa.adicionar(AUTORES.USUARIO, 'x'.repeat(2001)), /2000/);
    assert.doesNotThrow(() => conversa.adicionar(AUTORES.IA, 'x'.repeat(10000)));
  });

  test('o histórico enviado nunca começa por uma resposta da IA', () => {
    const conversa = new ConversaIA({ usuarioId: 'u1' });
    for (let i = 0; i < 3; i += 1) {
      conversa.adicionar(AUTORES.USUARIO, `p${i}`);
      conversa.adicionar(AUTORES.IA, `r${i}`);
    }
    // as 3 últimas são r1, p2, r2: o corte descarta r1
    assert.deepEqual(conversa.historicoParaEnvio(3).map((m) => m.conteudo), ['p2', 'r2']);
  });

  const questao = new Questao({
    id: 'q1', materiaId: 'aed', enunciado: 'Qual estrutura é FIFO?', alternativaCorretaId: 'b',
    alternativas: [{ id: 'a', texto: 'Pilha' }, { id: 'b', texto: 'Fila' }], explicacao: 'Fila: primeiro a entrar, primeiro a sair.',
  });

  test('sem contexto, as instruções só definem o papel de tutor', () => {
    const texto = instrucoesDoTutor();
    assert.match(texto, /tutor do While\(estuda\)/);
    assert.doesNotMatch(texto, /questão/);
  });

  test('com a questão ainda não respondida, o gabarito fica de fora (mesma regra do RF-09)', () => {
    const texto = instrucoesDoTutor({ materia: { nome: 'AED' }, questao });
    assert.match(texto, /Matéria em estudo: AED/);
    assert.match(texto, /Qual estrutura é FIFO\?/);
    assert.match(texto, /B\) Fila/);
    assert.match(texto, /Não diga qual é a alternativa correta/);
    assert.doesNotMatch(texto, /Gabarito|primeiro a entrar/);
  });

  test('com a questão já respondida, o gabarito e a explicação entram', () => {
    const texto = instrucoesDoTutor({ questao, gabaritoLiberado: true });
    assert.match(texto, /Gabarito: alternativa B/);
    assert.match(texto, /primeiro a entrar/);
    assert.doesNotMatch(texto, /marcou/);
    assert.match(instrucoesDoTutor({ questao, gabaritoLiberado: true, alternativaMarcada: 'b' }), /marcou a alternativa B \(correta\)/);
  });
});

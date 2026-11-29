// Testes das regras de domínio acrescentadas na entrega final: edição de perfil (RF-05)
// e nomes/conteúdo dos materiais (RF-11). Complementa tests/models.test.js.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { Usuario, validarNomeItem, validarAnotacao } = require(path.join(__dirname, '..', 'src', 'models'));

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

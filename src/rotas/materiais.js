// Camada de apresentação (API HTTP) — repositório pessoal de materiais (US-10).
// Segue o fluxograma "Regras de upload de materiais" (docs/modelagem/modelagem.md, 4.4).
// Requisitos: RF-11 | RNF-02, RNF-04 | Regra: RN-04 (cada material só é visível ao dono).
const express = require('express');
const {
  Pasta, Arquivo, Anotacao, validarUpload, validarNomeItem, validarAnotacao,
  MOTIVOS_REJEICAO, TAMANHO_MAXIMO_BYTES,
} = require('../models');
const { assincrona } = require('./autenticar');

// Motivo de rejeição do domínio -> status HTTP
const STATUS_REJEICAO = {
  [MOTIVOS_REJEICAO.FORMATO_NAO_PERMITIDO]: 415,
  [MOTIVOS_REJEICAO.TAMANHO_EXCEDIDO]: 413,
  [MOTIVOS_REJEICAO.ACESSO_NEGADO]: 403,
};

function tipoDoItem(item) {
  if (item instanceof Pasta) return 'PASTA';
  if (item instanceof Arquivo) return 'ARQUIVO';
  if (item instanceof Anotacao) return 'ANOTACAO';
  return 'DESCONHECIDO';
}

function itemParaResposta(item) {
  return {
    id: item.id,
    nome: item.nome,
    tipo: tipoDoItem(item),
    pastaId: item.pastaId,
    tipoMime: item.tipoMime,
    tamanhoBytes: item.tamanhoBytes,
    ultimoAcessoEm: item.ultimoAcessoEm,
  };
}

// Os itens de material têm id UUID; qualquer outro valor é tratado como inexistente,
// em vez de virar um erro do banco (a coluna é do tipo uuid).
const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function nomeDoCabecalho(req) {
  try {
    return decodeURIComponent(req.get('x-nome-arquivo') || '');
  } catch (erro) {
    return ''; // codificação malformada: tratado como nome ausente (400)
  }
}

function criarRotasMateriais({ autenticar, obterRepositorios }) {
  const rotas = express.Router();

  rotas.param('id', (req, res, next, id) => {
    if (!FORMATO_UUID.test(id)) return res.status(404).json({ sucesso: false, erro: 'Material não encontrado.' });
    next();
  });

  // Garante os repositórios e, se informada, que a pasta existe e é do usuário (RN-04).
  // Uma pasta de outro usuário é tratada como inexistente, para não revelar que ela existe.
  const prepararContexto = (origemPasta) => assincrona(async (req, res, next) => {
    req.repositorios = obterRepositorios(req.usuario);
    if (!req.repositorios) {
      return res.status(503).json({ sucesso: false, erro: 'Banco de dados não configurado.' });
    }
    const pastaId = origemPasta(req) || null;
    req.pastaDestino = null;
    if (pastaId) {
      if (!FORMATO_UUID.test(pastaId)) return res.status(404).json({ sucesso: false, erro: 'Pasta não encontrada.' });
      const pasta = await req.repositorios.materiais.obterItem(req.usuario.id, pastaId);
      if (!(pasta instanceof Pasta)) {
        return res.status(404).json({ sucesso: false, erro: 'Pasta não encontrada.' });
      }
      req.pastaDestino = pasta;
    }
    next();
  });

  const pastaDaConsulta = prepararContexto((req) => req.query.pasta);
  const pastaDoCorpo = prepararContexto((req) => req.body?.pasta_id);
  const semPasta = prepararContexto(() => null);

  // Lista o conteúdo da raiz ou de uma pasta
  rotas.get('/materiais', autenticar, pastaDaConsulta, assincrona(async (req, res) => {
    const itens = await req.repositorios.materiais.listarItens(req.usuario.id, req.pastaDestino?.id || null);
    res.json({
      sucesso: true,
      pasta: req.pastaDestino ? itemParaResposta(req.pastaDestino) : null,
      itens: itens.map(itemParaResposta),
    });
  }));

  rotas.post('/materiais/pastas', autenticar, pastaDoCorpo, assincrona(async (req, res) => {
    const { nome } = req.body || {};
    const erros = validarNomeItem(nome);
    if (erros.length) return res.status(400).json({ sucesso: false, erro: erros.join(' '), erros });

    const pasta = await req.repositorios.materiais.criarPasta({
      donoId: req.usuario.id, nome: nome.trim(), pastaId: req.pastaDestino?.id || null,
    });
    res.status(201).json({ sucesso: true, item: itemParaResposta(pasta) });
  }));

  rotas.post('/materiais/anotacoes', autenticar, pastaDoCorpo, assincrona(async (req, res) => {
    const { nome, conteudo = '' } = req.body || {};
    const erros = validarAnotacao({ nome, conteudo });
    if (erros.length) return res.status(400).json({ sucesso: false, erro: erros.join(' '), erros });

    const anotacao = await req.repositorios.materiais.criarAnotacao({
      donoId: req.usuario.id, nome: nome.trim(), conteudo, pastaId: req.pastaDestino?.id || null,
    });
    res.status(201).json({ sucesso: true, item: itemParaResposta(anotacao) });
  }));

  rotas.get('/materiais/anotacoes/:id', autenticar, semPasta, assincrona(async (req, res) => {
    const anotacao = await req.repositorios.materiais.registrarAcesso(req.usuario.id, req.params.id);
    if (!(anotacao instanceof Anotacao)) return res.status(404).json({ sucesso: false, erro: 'Anotação não encontrada.' });
    res.json({ sucesso: true, item: itemParaResposta(anotacao), conteudo: anotacao.conteudo });
  }));

  rotas.put('/materiais/anotacoes/:id', autenticar, semPasta, assincrona(async (req, res) => {
    const { nome, conteudo = '' } = req.body || {};
    const erros = validarAnotacao({ nome, conteudo });
    if (erros.length) return res.status(400).json({ sucesso: false, erro: erros.join(' '), erros });

    const anotacao = await req.repositorios.materiais.atualizarAnotacao(req.usuario.id, req.params.id, {
      nome: nome.trim(), conteudo,
    });
    if (!anotacao) return res.status(404).json({ sucesso: false, erro: 'Anotação não encontrada.' });
    res.json({ sucesso: true, item: itemParaResposta(anotacao) });
  }));

  // RNF-04: o formato e o tamanho são conferidos pelo cabeçalho ANTES de receber o corpo,
  // para que um arquivo acima de 50 MB seja recusado sem ser transferido.
  const validarAntesDoEnvio = (req, res, next) => {
    const nome = nomeDoCabecalho(req);
    const errosNome = validarNomeItem(nome);
    if (errosNome.length) return res.status(400).json({ sucesso: false, erro: errosNome.join(' ') });

    const tamanhoDeclarado = Number(req.get('content-length'));
    if (!Number.isFinite(tamanhoDeclarado) || tamanhoDeclarado <= 0) {
      return res.status(411).json({ sucesso: false, erro: 'Envie o arquivo com o tamanho informado (Content-Length).' });
    }
    const tipoMime = (req.get('content-type') || '').split(';')[0].trim();
    const validacao = validarUpload(
      { tipoMime, tamanhoBytes: tamanhoDeclarado },
      { usuarioId: req.usuario.id, pastaDestino: req.pastaDestino }
    );
    if (!validacao.valido) {
      return res.status(STATUS_REJEICAO[validacao.motivo]).json({ sucesso: false, erro: validacao.mensagem });
    }
    req.arquivoEnviado = { nome: nome.trim(), tipoMime };
    next();
  };

  rotas.post(
    '/materiais/arquivos',
    autenticar,
    pastaDaConsulta,
    validarAntesDoEnvio,
    express.raw({ type: () => true, limit: TAMANHO_MAXIMO_BYTES }),
    assincrona(async (req, res) => {
      const conteudo = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      // Confere de novo com o tamanho real recebido
      const validacao = validarUpload(
        { tipoMime: req.arquivoEnviado.tipoMime, tamanhoBytes: conteudo.length },
        { usuarioId: req.usuario.id, pastaDestino: req.pastaDestino }
      );
      if (!validacao.valido || conteudo.length === 0) {
        return res.status(STATUS_REJEICAO[validacao.motivo] || 400).json({
          sucesso: false, erro: validacao.mensagem || 'Arquivo vazio.',
        });
      }

      const arquivo = await req.repositorios.materiais.salvarArquivo({
        donoId: req.usuario.id,
        nome: req.arquivoEnviado.nome,
        tipoMime: req.arquivoEnviado.tipoMime,
        tamanhoBytes: conteudo.length,
        pastaId: req.pastaDestino?.id || null,
        conteudo,
      });
      res.status(201).json({ sucesso: true, item: itemParaResposta(arquivo) });
    })
  );

  rotas.get('/materiais/arquivos/:id', autenticar, semPasta, assincrona(async (req, res) => {
    const lido = await req.repositorios.materiais.lerArquivo(req.usuario.id, req.params.id);
    if (!lido) return res.status(404).json({ sucesso: false, erro: 'Arquivo não encontrado.' });

    res.set('Content-Type', lido.arquivo.tipoMime);
    res.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(lido.arquivo.nome)}`);
    res.send(lido.conteudo);
  }));

  rotas.delete('/materiais/:id', autenticar, semPasta, assincrona(async (req, res) => {
    const removido = await req.repositorios.materiais.removerItem(req.usuario.id, req.params.id);
    if (!removido) return res.status(404).json({ sucesso: false, erro: 'Material não encontrado.' });
    res.json({ sucesso: true });
  }));

  return rotas;
}

module.exports = { criarRotasMateriais };

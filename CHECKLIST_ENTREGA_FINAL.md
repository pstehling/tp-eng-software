# Checklist da entrega final — 30/11/2026

## Repositório e versão

- [ ] A branch `main` contém a versão final revisada.
- [ ] A tag `versao-final` foi criada e enviada ao GitHub.
- [x] O `README.md` descreve a versão realmente implementada.
- [ ] As instruções de instalação e execução foram testadas por outra pessoa.
- [ ] Não há senhas, tokens, chaves ou dados pessoais versionados. *(O `src/.env` saiu do repositório na Sprint 8, mas as chaves antigas seguem no histórico: gerar chaves novas no Supabase, T-11.)*
- [ ] Links e imagens da documentação estão funcionando.

## Artefatos

- [x] Visão geral atualizada.
- [x] Product Backlog com situação final dos itens.
- [x] Requisitos atendidos, parciais e não atendidos identificados.
- [x] Modelos compatíveis com a implementação.
- [x] Decisões de projeto registradas.
- [x] Padrões de projeto relacionados a código real.
- [x] Arquitetura compatível com os diretórios e componentes existentes.
- [x] Plano e evidências de testes completos.
- [x] Matriz de rastreabilidade atualizada.
- [ ] Uso de IA documentado.
- [x] Arquivos das oito sprints completos.

## Slides e vídeo

- [x] Slides colocados em `docs/apresentacao/` (PDF e fonte HTML), com indicação em `slides/README.md`.
- [ ] Link do YouTube registrado no `README.md` e em `docs/entrega-final.md`.
- [ ] Vídeo público ou não listado e acessível sem solicitar permissão.
- [ ] Duração entre 7 e 10 minutos.
- [ ] Pelo menos um aluno aparece no vídeo.
- [ ] A tela e os textos compartilhados estão legíveis.
- [ ] A apresentação começa mostrando a documentação e o repositório.
- [ ] As principais funcionalidades são executadas, não apenas descritas.
- [ ] A versão demonstrada corresponde à tag `versao-final`.

## Antes de enviar

Execute:

```bash
python scripts/validar_repositorio.py
```

Depois, abra a tag `versao-final` no GitHub e confira como o professor verá a entrega.

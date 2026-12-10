# Pós-venda Todeschini — v2

App web (PWA) de pós-venda: obras, visitas, pendências e fotos da montagem. Celular para os montadores, painel no computador para o escritório.

- **Site:** https://mcbehnck.github.io/todeschini-pos-venda/
- **Regras do projeto:** `CLAUDE.md`
- **Marca:** `public/marca/` (logo clara e escura, ícone do coração)

## Rodar

```bash
npm ci
npm run dev     # desenvolvimento
npm test        # testes das regras (status automático)
npm run build   # gera dist/
```

Hoje o app roda com **dados de exemplo** gravados no `localStorage` do navegador. Qualquer senha entra. Em Ajustes (computador) há "Restaurar dados de exemplo".

## Estrutura

```
src/
  dados/        camada de dados (as telas só falam com ela)
    tipos.ts              tipos das coleções
    repositorio.ts        interface: listar, obter, inserir, atualizar, excluir, enviarFoto, entrar, buscarCep
    repositorioMemoria.ts implementação de exemplo (atraso de 300–600 ms + localStorage)
    exemplo.ts            dados de exemplo (RS)
    index.ts              ponto único de escolha da implementação
  regras/       funções puras: status da obra, disponibilidade, exclusão, datas, máscaras
  estado/       estado da tela com gravação otimista, tema, rotas por hash
  componentes/  janela, calendário próprio, campos, ícones
  telas/        Acesso, Obras, Obra, Agenda, Ajustes, Nova obra
```

## Trocar os dados de exemplo por um banco real

1. Crie `src/dados/repositorioBanco.ts` com uma classe que implemente `Repositorio` (de `repositorio.ts`). Cada método recebe e devolve os tipos de `tipos.ts`.
2. Em `src/dados/index.ts`, troque `new RepositorioMemoria()` pela nova classe e mude `modoExemplo` para `false`.
3. Pontos de encaixe já previstos:
   - `entrar(senha)` / `sair()` / `sessaoAtiva()`: autenticação.
   - `enviarFoto(obraId, comodo, arquivo, { montadorId, aoProgredir })`: recebe a foto já comprimida (1600px, JPEG 0,7); deve devolver a `Foto` com `url` e `miniatura_url`.
   - `buscarCep(cep)`: devolver `{ rua, bairro, cidade }` ou `null`.

Nenhuma tela precisa mudar. O status da obra é sempre calculado (`src/regras/status.ts`) e não é gravado.

## Publicação

O workflow `.github/workflows/pages.yml` roda `npm ci` e `npm run build` a cada push no `main` e publica `dist/`. O Vite usa `base: '/todeschini-pos-venda/'` e rotas por hash (`#/obra/ID`).

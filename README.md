# Pós-venda Todeschini — v2 em construção

O app está sendo reconstruído do zero.

1. **Nova interface** (próxima etapa).
2. **Novo sistema de dados** (o banco ainda não foi escolhido; pode continuar no Google).

O código da v1.0 (Apps Script + `obras.json` no Drive) saiu deste repositório. Ele continua no histórico do Git, no commit `e707ac0`, e no backup "App Todeschini v1.0".

- **Site:** https://mcbehnck.github.io/todeschini-pos-venda/
- **Regras do projeto:** `CLAUDE.md`
- **Marca:** `marca/` (logo clara e escura, ícone do coração em SVG e PNG)

## Publicação

O workflow `.github/workflows/pages.yml` publica o site a cada push no `main`. Se houver `package.json` (ex.: React + Vite), ele roda `npm run build` e publica `dist/`. No Vite, use `base: '/todeschini-pos-venda/'` no `vite.config`. Sem `package.json`, publica a raiz como está.

Requisito: em **Settings > Pages**, a origem (Source) deve ser **GitHub Actions**.

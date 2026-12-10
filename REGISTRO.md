# Registro do projeto

## Status
v2: interface completa em React + TypeScript (Vite), rodando com dados de exemplo em memória (localStorage). Aguardando revisão e merge do PR.

## Histórico
- **2026-12-10** — Agenda para várias visitas por dia: o rótulo da semana abre o calendário do app (semana inteira destacada); no computador cada célula empilha as visitas do montador, com faixa de ocupação 07h–19h e botão "+ Agendar" para mais uma; cabeçalhos com total de visitas por dia e por montador. No celular, contagem de visitas em cada dia, faixa de ocupação e "Agendar mais uma" em cada montador. Conflito só no mesmo horário; o seletor de montador mostra "Livre às HH:MM" e as outras visitas do dia; ao agendar pela Agenda, o horário sugerido é o primeiro livre. Dados de exemplo com 2 visitas no mesmo dia (chave de dados `tpv.dados.v2`).
- **2026-12-10** — Fotos no celular: botões Galeria e Tirar foto (câmera traseira). Efeitos de passar o mouse só valem em aparelhos com mouse, para o botão sob o dedo não ficar escuro ao abrir a obra.
- **2026-12-10** — Visualizador de fotos abre na frente da janela da obra; no computador fica numa caixa menor e centralizada. Setas e Esc voltaram a funcionar com a obra aberta.
- **2026-12-10** — Seletores próprios de obra (com busca), tipo de visita (com a etapa) e montador (com a agenda de cada um no dia escolhido), em janela no estilo do calendário (`CampoEscolha`). Não sobra nenhum seletor do sistema nos formulários.
- **2026-12-10** — Seletor de horário próprio (janela no estilo do calendário, 07:00 a 19:00 de 30 em 30 min, agrupado em manhã/tarde/noite) em todos os formulários de visita; marca com ponto laranja os horários em que o montador já tem visita. Sai o seletor do sistema.
- **2026-12-10** — Aba Obras: no computador, grade de cartões em tela cheia com a obra abrindo em janela grande (sai o painel lista + obra); painel de filtros e ordenação no celular e no computador (status só dentro do painel); contagem de pendências abertas nos cartões.
- **2026-12-10** — Interface v2: acesso por senha, Obras (lista com filtros, busca e status), Obra (visitas, Visita feita, pendências, fotos por cômodo com fila de envio e visualizador), Nova obra (só computador), Agenda (dia no celular, grade da semana no computador), Ajustes (tema e cadastros de clientes e montadores). PWA com ícone do coração. Marca movida para `public/marca/`.

## Decisões
- Camada de dados única (`src/dados/`), trocável em `src/dados/index.ts`.
- Status da obra calculado por `statusDaObra` (com testes), nunca gravado.
- Rotas por hash para funcionar no GitHub Pages.
- No modo de exemplo, se o localStorage encher, as fotos enviadas ficam salvas só com a miniatura.

## Próximos passos
- Escolher o banco real e escrever `repositorioBanco.ts`.
- Autenticação real e envio de fotos para a nuvem.
- Busca de endereço por CEP (ponto de encaixe `buscarCep`).

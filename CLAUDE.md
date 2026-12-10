# Regras de Execução — Site Profissional da Todeschini

> Regras permanentes para qualquer trabalho neste projeto. Em caso de conflito, a instrução mais recente do Mateus prevalece; depois disso, atualize este arquivo.
> Última atualização: 2026-12-10

## 1. Fluxo de trabalho
1. No início de cada tarefa, ler `REGISTRO.md` e `REGRAS.md`.
2. Toda mudança vai por PR. Nunca fazer merge sem permissão explícita do Mateus; ele faz ou autoriza o merge.
3. Em caso de dúvida, perguntar ao Mateus antes de seguir.
4. Ao terminar, atualizar `REGISTRO.md`: status, histórico, decisões e próximos passos.
5. Se surgir regra nova, registrar aqui com a data.

## 2. Comunicação
- Responder em português, de forma direta.
- Evitar a construção "não X, mas Y".
- Economizar tokens: respostas curtas, sem repetir código inteiro quando só uma parte mudou, sem resumos desnecessários.
- Ler só os trechos de arquivo necessários.

## 3. Estrutura técnica
- **Frontend:** na v1.0, HTML, CSS e JS puro, sem frameworks. Na v2 (2026-12-10), a stack segue o prompt da nova interface (React + TypeScript com Vite); no Vite, `base: '/todeschini-pos-venda/'`.
- **Publicação (2026-12-10):** GitHub Pages pelo workflow `.github/workflows/pages.yml` a cada push no `main`. Com `package.json`, roda `npm run build` e publica `dist/`; sem ele, publica a raiz. Em Settings > Pages, a origem é GitHub Actions.
- **v2 em construção (2026-12-10):** o código da v1.0 saiu do repositório (fica no histórico, commit `e707ac0`, e no backup do Mateus). Primeiro vem a nova interface, depois o novo sistema de dados. As regras de back-end, dados e fotos abaixo descrevem a v1.0 e valem até serem revistas.
- **Interface v2 (2026-12-10):** React + TypeScript (Vite) com dados de exemplo. A marca fica em `public/marca/`. Toda leitura e gravação passa por `src/dados/` (interface `Repositorio`; implementação escolhida em `src/dados/index.ts`); regras de negócio em funções puras em `src/regras/`. Interface otimista. Rotas por hash.
- **Mobile-first**, pensado para uso no celular dos montadores. Todo efeito `:hover` fica dentro de `@media (hover: hover)`, para não grudar no toque (2026-12-10).
- **Back-end:** Google Apps Script publicado como Web App, na conta Google da empresa.
- **Dados (2026-12-10):** arquivo `obras.json` no Google Drive, com as listas `clientes`, `montadores`, `obras`, `fotos`. Sem planilha. O Apps Script é só ponte, com operações genéricas (listar, inserir, atualizar, excluir, enviarFoto).
- **Fotos:** Google Drive, em pastas `Cliente / Obra / Cômodo`; cada foto tem cômodo obrigatório. Comprimir no navegador antes do envio: lado maior 1600px, JPEG qualidade 0.7. No celular, botões Galeria (várias) e Tirar foto (câmera traseira) (2026-12-10).
- **Requisições:** POST para o Apps Script com `Content-Type: text/plain`, para evitar bloqueio de CORS.
- **Projeto piloto:** manter tudo simples e evitar dependências externas.
- **Interface (2026-12-10):** foco no celular; abas na parte de baixo; título da aba no topo à esquerda, em maiúsculas; cantos suaves (14px cartões, 10px botões e campos, selos em pílula; 2026-12-10); paleta vermelho, cinza chumbo e off-white/bege; estados das obras com cores próprias (azul, vermelho, verde-azulado, laranja, roxo, verde), fora da paleta; tema Sistema (padrão, segue o aparelho), Claro ou Escuro; ícone do app é o coração da logo Todeschini; abertura mostra a logo completa e some em menos de 1,1 s. Cadastro de obras só no computador (tela a partir de 900px), pelo botão "Nova obra" no topo à direita; no celular não aparece.
- **Cadastros (2026-12-10):** obra tem endereço próprio (vem do cliente, editável), cliente, quantidade de cômodos, data de fechamento do contrato, data da montagem, montador, status e observação. Clientes (nome, CPF, telefone, e-mail, CEP, rua e número, complemento, bairro, cidade) e montadores (nome, CPF, telefone, e-mail, endereço) são cadastrados e editados em Ajustes, só no computador, na coluna da direita (tema, dados e acesso à esquerda).
- **Visitas (2026-12-10):** coleção `visitas` (obra_id, tipo, data, hora, montador_id, observacao, feita). Tipos: vistoria pré-montagem, entrega dos ambientes, montagem dos ambientes, vistoria pós-montagem, entrega técnica. Painel de visitas na obra para agendar, alterar e excluir, também no celular; botão "Visita feita" registra a visita e as pendências encontradas. Nova obra já cria a primeira visita.
- **Status automático (2026-12-10):** ninguém muda status à mão. Calculado por visitas feitas e pendências abertas: Assistência (pendência de montagem) > Obra com pendência (pendência do cliente) > Concluída (entrega técnica feita) > Em montagem (montagem ou vistoria pós feita) > Liberada (vistoria pré ou entrega feita) > Aguardando vistoria. Seis cores próprias. Pendências na coleção `pendencias` (obra_id, visita_id, fase cliente/montagem, tipo, descricao, aberta_em, resolvida_em).
- **Filtros de obras (2026-12-10):** busca e botão de funil com painel (sem selos de status soltos na tela): ordenar por, próxima visita, status, montador e cidade; filtros ativos aparecem como etiquetas removíveis. No celular, cartões.
- **Datas (2026-12-10):** calendário próprio do site em todos os campos de data; nunca o seletor do sistema do aparelho. Horário em lista de 30 em 30 min (07:00 a 19:00), numa janela própria no estilo do calendário (`CampoHora`), com ponto nos horários em que o montador já tem visita (2026-12-10). Listas de escolha (obra, tipo de visita, montador) também em janela própria (`CampoEscolha`), nunca o `<select>` do sistema; obra com busca, montador mostrando a agenda do dia (2026-12-10).
- **Agenda (2026-12-10):** um montador pode ter várias visitas no mesmo dia; conflito só no mesmo horário. A semana se escolhe tocando no rótulo (calendário do app). Cada célula empilha as visitas, com faixa de ocupação 07h–19h e botão para agendar mais uma; no computador, dia sem visitas mostra só o "+" (o celular mantém o selo "Livre"); o horário sugerido é o primeiro livre.
- **Computador (2026-12-10):** a partir de 900px vira painel: menu lateral no lugar das abas; obras em grade de cartões ocupando toda a área, e a obra abre numa janela grande ao clicar (2026-12-10); "Nova obra" abre em janela. O celular não muda.

## 4. Repositório
- `mcbehnck/todeschini-pos-venda`
- Publicado em https://mcbehnck.github.io/todeschini-pos-venda/

## 5. A definir
- Identidade visual (logo, cores, tipografia) e tom dos textos
- Convenções de commits e branches
- Critérios para considerar uma entrega pronta

## 6. Histórico de alterações das regras
| Data | Alteração |
|---|---|
| 2026-12-09 | Criação do arquivo |
| 2026-12-10 | Regras de interface (abas inferiores, quinas retas, paleta, títulos em maiúsculas) |
| 2026-12-10 | Dados saem da planilha para `obras.json` no Drive; fotos por cômodo |
| 2026-12-10 | Layout de painel no computador |
| 2026-12-10 | Visual moderno: quinas retas viram cantos suaves |
| 2026-12-10 | Campos novos da obra; cadastro de clientes e montadores em Ajustes |
| 2026-12-10 | Painel de visitas na obra, calendário próprio, status automático e pendências |
| 2026-12-10 | Repositório limpo para a v2; código da v1.0 removido |
| 2026-12-10 | Publicação pelo GitHub Actions; v2 com React + TypeScript (Vite) |
| 2026-12-10 | Interface v2: camada de dados em `src/dados/`, regras em `src/regras/`, marca em `public/marca/` |
| 2026-12-10 | Obras: grade em tela cheia no computador; painel de filtros (status, montador, cidade, próxima visita, ordenação) |
| 2026-12-10 | Seletor de horário próprio em janela, com horários ocupados do montador |
| 2026-12-10 | Seletores próprios de obra, tipo e montador (`CampoEscolha`) |
| 2026-12-10 | Efeitos de hover só em `@media (hover: hover)`; fotos com Galeria e Tirar foto no celular |
| 2026-12-10 | Agenda com várias visitas por dia e escolha da semana pelo calendário |
| 2026-12-09 | Incluídas regras do Mateus: PR obrigatório e merge só com permissão, economia de tokens, estrutura técnica e repositório |

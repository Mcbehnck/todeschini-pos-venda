# Pós-venda de montagens (piloto)

App web para os montadores registrarem fotos e o andamento das obras de montagem de móveis planejados, direto do celular.

- **Site:** https://mcbehnck.github.io/todeschini-pos-venda/
- **Frontend:** HTML, CSS e JavaScript puro, sem frameworks, hospedado no GitHub Pages.
- **Back-end:** Google Apps Script publicado como Web App.
- **Dados e fotos:** Google Drive, numa pasta só. Os dados ficam no arquivo `obras.json` e as fotos em `Cliente / Obra / Cômodo`.

## O que o app faz

- Lista as obras com filtros por montador, cliente e status.
- Mostra a tela da obra com os dados do cliente, os botões Ligar e Abrir no mapa, o status, as observações e a galeria de fotos.
- Cadastra clientes, montadores e obras pelo botão **+**.
- Envia fotos pela câmera ou pela galeria, várias de uma vez, cada uma com o cômodo (Cozinha, Sala, Quarto etc. ou outro nome). Na tela da obra, as fotos aparecem agrupadas por cômodo. As fotos são comprimidas no celular antes do envio (lado maior até 1600px, JPEG 0.7).
- Altera o status da obra e adiciona observações com data e hora.
- Pede uma senha de acesso na primeira vez em cada celular.

Sem a URL do Web App no `config.js`, o app roda em **modo demonstração** com dados fictícios e mostra o selo "Demo".

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura das telas |
| `style.css` | Visual, pensado primeiro para o celular |
| `app.js` | Lógica do app e dados de exemplo do modo demo |
| `config.js` | URL do Web App |
| `Code.gs` | Back-end que fica no Apps Script (não roda no GitHub) |

## Passo a passo da instalação

Use a conta Google da empresa nos passos 1 a 4.

### 1. Criar o projeto do Apps Script

1. Acesse https://script.new e dê um nome ao projeto, por exemplo "Pós-venda".
2. Apague o código de exemplo e cole todo o conteúdo do arquivo [`Code.gs`](Code.gs) deste repositório.
3. Salve com **Ctrl+S**.

### 2. Autorizar e criar a pasta

1. No topo do editor, escolha a função **`configurarDrive`** e clique em **Executar**. Para começar com dados de exemplo, rode também **`popularExemplo`**.
2. Na primeira vez, o Google pede autorização: **Revisar permissões**, escolha a conta, depois **Avançado > Acessar (não seguro) > Permitir**. O aviso aparece porque o script é seu e não passou por verificação do Google.
3. No fim, o Drive terá a pasta **Pós-venda** com o arquivo `obras.json`.

### 3. Definir a senha de acesso

1. No editor do Apps Script, clique na engrenagem **Configurações do projeto**.
2. Em **Propriedades do script**, clique em **Adicionar propriedade do script**.
3. Use `CHAVE_ACESSO` como **Propriedade**. Como **Valor**, escolha a senha que os montadores vão digitar no app, de preferência com 10 caracteres ou mais.
4. Clique em **Salvar propriedades do script**.

Sem essa propriedade, o Web App recusa todas as requisições. A senha não vai para o repositório nem para o código do site.

### 4. Publicar o Web App

1. Clique em **Implantar > Nova implantação**.
2. Na engrenagem ao lado de "Selecione o tipo", escolha **App da Web**.
3. Preencha:
   - **Executar como:** eu
   - **Quem pode acessar:** qualquer pessoa
4. Clique em **Implantar** e copie a **URL do app da Web** (termina em `/exec`).

### 5. Colar a URL no config.js

No arquivo `config.js`, preencha:

```js
const CONFIG = {
  API_URL: 'https://script.google.com/macros/s/.../exec'
};
```

Faça a alteração por um PR e o merge no `main`.

### 6. Ativar o GitHub Pages

1. No repositório, vá em **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
3. Em 1 ou 2 minutos o site fica disponível no endereço do topo deste README.

### 7. Conferir

1. Abra o site no celular, digite a senha do passo 3 e toque em **Entrar**. O selo "Demo" não deve aparecer.
2. Cadastre uma obra e confira que ela aparece no app depois de tocar em atualizar.
3. Envie uma foto. Ela precisa aparecer na galeria da obra e na pasta `Cliente / Obra / Cômodo` do Drive.

## Atualizações

- **Mudou o `Code.gs`?** Cole o novo código no editor, salve e vá em **Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar**. A URL continua a mesma. Não use "Nova implantação", porque ela gera outra URL.
- **Mudou `app.js`, `style.css` ou `config.js`?** No `index.html`, aumente o número em `?v=` nas três linhas que carregam esses arquivos (por exemplo, de `?v=6` para `?v=7`). Assim os celulares baixam a versão nova na hora, em vez de usar a cópia guardada.
- **Passar o acesso a alguém:** mande o endereço do site e a senha por um canal privado, como o WhatsApp. A pessoa digita a senha uma vez e o celular dela lembra.
- **Trocar a senha** (por exemplo, quando alguém sai da equipe): altere a propriedade `CHAVE_ACESSO` no Apps Script. Não precisa publicar nova versão. Na próxima vez que alguém abrir o app, ele pede a senha nova.
- **Tirar o acesso de um celular:** no app, toque em **+** e depois em **Sair deste celular**.

## Dados no Drive

```
Pós-venda/
  obras.json
  Ana Souza (C1)/
    O3 - 2026-12-05/
      Cozinha/
        Cozinha 2026-12-05 10-02-11 x7k.jpg
```

O `obras.json` tem quatro listas: `clientes`, `montadores`, `obras` e `fotos`.

| Lista | Campos |
|---|---|
| `clientes` | id, nome, endereco, telefone |
| `montadores` | id, nome |
| `obras` | id, cliente_id, montador_id, data, status, observacao |
| `fotos` | id, obra_id, comodo, url_drive, data_hora, legenda |

- Os ids são gerados em sequência: C1, C2... para clientes, M1... para montadores, O1... para obras e F1... para fotos.
- `status` aceita: Agendada, Em montagem, Pendência, Concluída.
- Cada observação nova entra numa linha de `observacao`, no formato `[dd/mm/aaaa hh:mm] texto`.
- O Drive guarda versões anteriores do `obras.json` (botão direito > **Gerenciar versões**), o que serve de cópia de segurança.
- O app guarda uma cópia dos dados no celular e abre com ela na hora, atualizando em segundo plano. O script guarda o `obras.json` em cache por até 10 min; se editar o arquivo à mão no Drive, rode `limparCache` no Apps Script.
- O `Code.gs` só lê e grava o `obras.json` e as fotos. Campos novos no site não exigem mudar o script.

## Migrar da planilha antiga

Para quem já usava a versão com Planilha Google:

1. Abra a planilha e vá em **Extensões > Apps Script** (o mesmo projeto de antes, para a URL não mudar).
2. Cole o novo `Code.gs` e salve.
3. Rode **`migrarDaPlanilha`** e autorize se o Google pedir. Ela cria o `obras.json` na pasta das fotos e copia as quatro abas. A planilha não é alterada.
4. Publique a nova versão em **Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar**.

Não apague a planilha: o script está vinculado a ela e seria apagado junto. As fotos antigas continuam nas pastas de antes, sem cômodo.

## Limitações do piloto

- **A senha é a mesma para todos.** Ela não identifica quem fez cada alteração, e quem tiver a senha tem acesso completo. Para controle por pessoa, seria preciso login individual (por exemplo, com conta Google).
- **As fotos ficam com link público de leitura** para a miniatura aparecer no app. Se a conta Google da empresa bloquear o compartilhamento por link, as fotos são salvas, mas só aparecem para quem estiver logado com permissão.
- O Apps Script tem cotas diárias de uso. Para um piloto elas são suficientes.

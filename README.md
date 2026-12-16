# ClearFlow Plumbing — exemplo de landing page

Projeto demonstrativo de uma landing page para a **ClearFlow Plumbing**, uma empresa fictícia de serviços residenciais de encanamento em Austin, Texas. O site apresenta serviços, processo de atendimento, perguntas frequentes, avaliações de demonstração e um formulário de solicitação.

> **Este projeto é um exemplo para demonstração.** A empresa, os contatos, as redes sociais e as avaliações exibidas não representam um negócio real. Substitua esses dados e configure os serviços de recebimento antes de publicar para uma empresa.

## Tecnologias

- HTML semântico e acessível
- CSS responsivo
- JavaScript vanilla em módulos
- Vite para desenvolvimento e build

## Estrutura do projeto

```text
.
├── public/
│   ├── _headers              # Cabeçalhos de segurança para hosts compatíveis
│   └── images/               # Fotografias usadas pela landing page
├── src/
│   ├── integrations/
│   │   ├── config.js         # Lê configurações públicas do ambiente
│   │   ├── lead-submission.js# Valida e encaminha solicitações
│   │   ├── public-links.js   # Configura e valida links públicos
│   │   └── reviews.js        # Exibe avaliações de exemplo ou de um feed
│   ├── main.js               # Inicializa menu, formulário e interações
│   └── style.css              # Estilos, layout e responsividade
├── .editorconfig              # Padrões básicos para editores
├── .env.example               # Modelo de configuração das integrações
├── .prettierrc.json           # Padrões de formatação do Prettier
├── index.html                 # Conteúdo e estrutura da página
├── package.json               # Scripts e dependências do projeto
└── vite.config.js              # Configuração do Vite e política CSP
```

## Executar localmente

Requer Node.js e npm compatíveis com a versão do Vite declarada em `package.json`.

```bash
npm install
npm run dev
```

O Vite mostrará no terminal o endereço local para abrir no navegador. Para gerar e visualizar a versão de produção:

```bash
npm run build
npm run preview
```

## Configuração para uma empresa real

Copie `.env.example` para `.env.local` e substitua os valores de exemplo pelos dados e integrações autorizados:

```bash
cp .env.example .env.local
```

No PowerShell, também é possível copiar com `Copy-Item .env.example .env.local`. As variáveis `VITE_*` são incorporadas ao código enviado ao navegador e **são públicas**. Não coloque senhas, chaves privadas ou tokens nelas.

### Formulário

O formulário valida os campos no navegador. Sem `VITE_LEAD_ENDPOINT`, ele prepara uma mensagem `mailto:` para o aplicativo de e-mail do visitante; isso não envia a solicitação ao servidor por conta própria e depende de um aplicativo de e-mail configurado.

Para receber solicitações diretamente, configure `VITE_LEAD_ENDPOINT` com um endpoint HTTPS de backend ou serviço de formulários. Esse serviço deve validar os dados novamente, proteger contra abuso e encaminhar a solicitação ao CRM ou e-mail da empresa. A validação no frontend melhora a experiência, mas não substitui validação no servidor.

### Avaliações

Sem `VITE_REVIEW_FEED_URL`, a janela de avaliações mostra textos identificados como conteúdo de exemplo. Para apresentar avaliações reais, conecte um feed confiável em HTTPS e confirme que há autorização para exibir esses dados. O site não verifica por conta própria se quem avaliou contratou o serviço, nem oferece um fluxo de envio de avaliações.

`VITE_REVIEW_URL` pode apontar para a página externa onde clientes deixam avaliações. Não apresente conteúdo demonstrativo como depoimentos reais.

### Telefone, e-mail e redes sociais

Configure `VITE_CONTACT_EMAIL`, `VITE_WHATSAPP_URL`, `VITE_INSTAGRAM_URL`, `VITE_INSTAGRAM_LABEL` e `VITE_TELEGRAM_URL` com canais oficiais. Os valores preenchidos no modelo e os valores padrão do site são exemplos e precisam ser revisados antes da publicação.

## Segurança e publicação

- Use um serviço de backend confiável para receber formulários e integrar com CRM. Nunca exponha credenciais privadas no frontend.
- O projeto inclui cabeçalhos de segurança em `public/_headers` para plataformas que suportam esse formato e uma política CSP de fallback gerada pelo Vite. Ao integrar serviços externos, revise e permita somente as origens necessárias na CSP e nos cabeçalhos do host.
- Use HTTPS no site e nos endpoints externos.
- Antes de publicar, troque contatos, links, conteúdo demonstrativo e imagens que não tenham autorização para uso comercial.
- Configure política de privacidade e consentimento de cookies conforme os serviços efetivamente adicionados e os requisitos aplicáveis ao negócio.

## Formatação

O projeto contém configurações do EditorConfig e Prettier. Para verificar a formatação com Prettier disponível via `npx`:

```bash
npx prettier --check .prettierrc.json index.html src/main.js src/integrations src/style.css vite.config.js package.json
```


# R&L Finanças — Web (Vite + React)

Projeto gerado automaticamente como protótipo web para controle de despesas (Rickson & Lorraine).
Inclui:
- Controle de transações (localStorage)
- Metas por categoria (compartilhadas)
- Gráficos com Recharts
- PWA-ready manifest

## Como rodar localmente

1. Instale dependências:
```bash
npm install
```

2. Rode em modo dev:
```bash
npm run dev
```

3. Build para produção:
```bash
npm run build
```

## Publicar (Vercel / Netlify)

### Deploy no Vercel
- Faça login no Vercel, importe o repositório, a build command é `npm run build` e o output directory é `dist`.
- O Vercel detecta automaticamente projetos Vite em muitos casos.

### Deploy no Netlify
- Faça login no Netlify, crie um novo site a partir do Git, selecione o repositório.
- Build command: `npm run build`
- Publish directory: `dist`

## PWA / Instalação
- O projeto inclui `public/manifest.json`. Para PWA completa, recomenda-se adicionar um service worker (ex: Workbox) e registrar no `index.html` ou via plugin.
- Em hospedagem (Vercel/Netlify) o app será servível como PWA e pode ser instalado em dispositivos compatíveis.

## Observações
- Para funcionalidades avançadas (autenticação, backup em nuvem, PDF export), é preciso integrar serviços (Firebase, backend, etc).
- O protótipo salva dados no `localStorage`.


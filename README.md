# Site portfolio

Site pessoal de portfolio, projetos e posts, feito com Astro.

## Requisitos

- Node.js `24` (versão fixada em `.mise.toml`; rode `mise install` uma vez)
- npm

## Comandos

```bash
npm install     # instala dependências
npm run dev     # servidor de desenvolvimento em localhost:4322
npm run build   # gera o site estático em dist/
npm run check   # verificação de TypeScript/Astro
```

## Deploy

O site é publicado no GitHub Pages em `https://jvpazlu.github.io` por
`.github/workflows/deploy.yml`, a cada push na `main`.

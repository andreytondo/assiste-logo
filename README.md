# Assiste Logo

PWA (feito pensando no iPhone) pra marcar filmes e séries que queremos ver ou já vimos, dar nota e ver a média do grupo. Catálogo via TMDB, vibe Letterboxd.

## Stack
Vite + React + TypeScript + Tailwind v4 + vite-plugin-pwa. Backend previsto: Supabase (auth, Postgres, RLS) + Edge Function como proxy do TMDB.

## Rodar
```
npm install
npm run dev       # desenvolvimento
npm run build     # build de produção + service worker
npm run icons     # regera os ícones a partir de public/icon.svg
```

## Publicar
Qualquer host estático serve (Vercel, Cloudflare Pages, Netlify): build `npm run build`, saída `dist/`.
`vercel.json` e `public/_redirects` já cobrem o roteamento do app de página única.
As variáveis `VITE_SUPABASE_*` estão em `.env` (chaves públicas).

## Supabase
Auth por e-mail e senha. Pra dois amigos, desligue "Confirm email" em Authentication → Sign In / Providers → Email;
senão cada cadastro exige confirmação por e-mail (e o SMTP embutido do Supabase limita o envio).

## Catálogo (TMDB)
A busca, o "em alta" e os detalhes passam pela Edge Function `tmdb` (`supabase/functions/tmdb`), que guarda o token.
Configure o segredo uma vez: Supabase → Edge Functions → Secrets → `TMDB_TOKEN` = *API Read Access Token* do TMDB.
A função exige login e devolve tudo em pt-BR.

## Instalar no iPhone
Abrir no Safari → Compartilhar → "Adicionar à Tela de Início".

## Roadmap
1. Esqueleto PWA (feito) → login, busca no TMDB
2. Detalhe do título, status e nota (estrelas, 0–10 com passos de 0,5; séries por temporada)
3. Grupo único com convite, médias e feed
4. Importar a planilha atual, ranking e polimento

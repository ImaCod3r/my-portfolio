This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy com Nixpacks

O [Nixpacks](https://nixpacks.com) (Railway, Coolify, Dokploy, etc.) deteta o projeto sozinho:
`npm ci`, `npm run build` e `npm run start`. A versão do Node vem do `.nvmrc`.

Defina estas variáveis **antes do build**, porque o Next grava-as no build
(ao mudar uma delas, faça um novo deploy):

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave publicável do Supabase |
| `NEXT_PUBLIC_SITE_URL` | endereço público do site, com `https://` |
| `NEXT_PUBLIC_GA_ID` | ID do Google Analytics (opcional) |

O servidor escuta na porta da variável `PORT` (3000 por omissão).

O cache fica local ao contentor: use uma única instância. Com várias, as alterações
feitas no painel só chegam às outras quando o cache expira.

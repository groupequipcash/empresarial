# Destaque Empresarial

Site do Prêmio Destaque Empresarial em Next.js, preparado para publicação na Vercel.

## Desenvolvimento

```bash
npm install
npm run dev
```

O conteúdo da página é editado em `site.html`. O comando de desenvolvimento e o build geram `app/site-content.ts` a partir dele.

## Formulário

O endpoint `POST /api/interesse` grava as solicitações em Postgres (Neon). A integração da Vercel fornece `DATABASE_URL`, e a tabela é criada automaticamente no primeiro envio válido. `npm run db:migrate` também pode preparar a tabela e seu índice manualmente. Nenhuma credencial deve ser versionada.

## Publicação

O projeto Vercel `empresarial` está ligado ao repositório `groupequipcash/empresarial`. Um push na branch `main` publica a versão de produção.


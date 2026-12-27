# domVerone

Aplicacao web responsiva para organizacao financeira de familias e casais. Inclui espacos compartilhados isolados, lancamentos, contas, dividas e parcelas, analise de investimentos, relatorios, listas de compras, produtos, PWA e painel administrativo master.

## Requisitos

- Node.js 20 ou superior.
- MySQL 8 ou MariaDB compativel.
- O banco configurado deve existir antes da primeira inicializacao.

## Desenvolvimento local

1. Execute `npm install`.
2. Crie o banco configurado em `DB_NAME`.
3. Copie `.env.example` para `.env` e configure banco, `SESSION_SECRET`, administrador inicial e `MASTER_EMAIL`.
4. Execute `npm start` e abra `http://localhost:3000`.

O sistema aplica os esquemas idempotentes no inicio. O primeiro usuario administrador e criado quando `ADMIN_EMAIL` e `ADMIN_PASSWORD` estao preenchidos. `MASTER_EMAIL` atribui o papel master a uma conta existente; o master administra espacos e planos, sem acesso financeiro.

## Espacos e cadastro

- O master cria espacos e define o responsavel e plano.
- O cadastro publico aceita apenas planos de preco zero.
- O limite de membros vem de `plans.max_members`; o padrao e duas pessoas incluindo o responsavel.
- Convites e redefinicao de senha precisam de uma API de e-mail compativel configurada por `MAIL_API_URL`, `MAIL_API_KEY` e `MAIL_FROM`.
- A API generica de e-mail recebe `POST` com `Authorization: Bearer` e JSON `{from,to,subject,text}`. Configure um adaptador do provedor escolhido para este contrato.

## Seguranca e operacao

- Producao exige `SESSION_SECRET` com pelo menos 32 caracteres e HTTPS no proxy.
- A API aplica limite de corpo JSON, rate limiting em autenticacao, cookies HttpOnly/SameSite e validacao de origem em mutacoes.
- `GET /health` verifica a conexao com o banco sem retornar dados internos.
- `npm run db:backup` cria dump SQL em `backups/`; essa pasta e ignorada pelo Git. Configure MySQL client tools para que `mysqldump` esteja disponivel.
- Leia [OPERATIONS.md](OPERATIONS.md) antes de hospedar dados reais.

## PWA e push

Gere VAPID com `npm run keys:push`, configure as variaveis correspondentes e use HTTPS em producao. Push e opcional.

## Documentacao

- [Plano de conclusao e pendencias](plan.md)
- [Identidade visual DomVerone](DomVerone-identidade-visual.md)
- [Previa visual](public/domverone-preview.html)

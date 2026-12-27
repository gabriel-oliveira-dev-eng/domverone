# Operacao e preparacao de producao

## Ambientes

- Use banco e segredos diferentes em desenvolvimento, staging e producao.
- Defina `NODE_ENV=production`, `SESSION_SECRET` aleatorio com 32+ caracteres, TLS no proxy e `PUBLIC_APP_URL` com URL publica HTTPS.
- Restrinja acesso de rede ao banco e nao publique `.env`, dumps SQL ou logs.
- Configure monitoramento externo para `GET /health`; a resposta e `200 {"status":"ok"}` quando a conexao ao MySQL funciona.

## Backup e recuperacao

Execute `npm run db:backup` em tarefa agendada. O comando precisa de `mysqldump` e usa `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`. Os dumps ficam em `backups/`.

Operacao deve copiar os dumps para armazenamento privado, criptografado, fora do host da aplicacao, e definir retencao conforme politica da empresa. O script nao apaga backups antigos.

Ensaio de recuperacao deve restaurar um dump em um banco isolado, verificar contagem de usuarios/espacos e abrir os principais fluxos sem conectar a producao. Uma copia de seguranca sem ensaio de restauracao nao comprova recuperabilidade.

## E-mail transacional

`MAIL_API_URL` deve apontar para um adaptador HTTPS de confianca. O servidor envia um POST JSON `{from,to,subject,text}` e um header Bearer. Configure `MAIL_API_KEY` no gestor de segredos e `MAIL_FROM` em um dominio validado. O adaptador nao deve gravar tokens completos em logs.

## Deploy e rollback

1. Fazer backup e confirmar que o ensaio de restauracao recente passou.
2. Implantar a revisao em staging com copia anonimizadora ou dados sinteticos.
3. Aplicar/verificar alteracoes do schema e testar login, acesso entre espacos, convite, reset e exportacao.
4. Promover a mesma revisao para producao.
5. Monitorar erros e `GET /health`.
6. Em rollback, reverter codigo e seguir o procedimento de schema correspondente; nao reverter um banco compartilhado sem backup e plano de recuperacao.

## Pendencias de operacao

- O schema atual ainda e inicializado por DDL idempotente dentro de `init()`; separar todo o historico em migracoes numeradas com registro de versao e rollback documentado.
- Adicionar logger estruturado com correlacao de requisicao, filtros de PII e destino centralizado.
- Configurar alertas para indisponibilidade, erros 5xx, saturacao de pool e falhas de envio de e-mail/push.
- Definir dono de incidente, canal de suporte, rotacao de credenciais e janela de manutencao.
- Definir politica de retencao e exclusao de dados e textos legais antes de receber clientes.

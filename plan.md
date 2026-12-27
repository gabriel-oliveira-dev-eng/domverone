# Plano de conclusão — domVerone

Atualizado em 23/12/2026. Este registro acompanha a implementação autorizada e distingue código disponível de serviços externos ainda não configurados.

## Implementado

### Produto e identidade
- Aplicação de finanças compartilhadas com lançamentos, filtros, resumo mensal, dívidas e BI, investimentos, relatórios, produtos, compras e listas de compras.
- Administração master separada do módulo financeiro, com visão de espaços, bloqueio/reativação e catálogo de planos.
- Identidade domVerone com tema claro branco/ameixa/lavanda/cobre e tema escuro; prévia visual responsiva em `public/domverone-preview.html`.
- Plano cadastral inclui nome, descrição, valor e limite de membros. Novos espaços iniciam com limite de 2 pessoas.

### Acesso e ciclo de conta
- Cadastro público de espaço gratuito, com criação de responsável e dados iniciais.
- Convites por token aleatório de uso único, armazenamento por hash, validade de sete dias, revogação e aceite; o limite do plano conta membros e convites pendentes.
- Recuperação de senha com token temporário, uso único e resposta que não revela se um e-mail existe.
- Transferência de responsabilidade, remoção de membro, exportação JSON dos dados acessíveis pela conta e exclusão autenticada da conta.
- Adaptador de e-mail por REST configurável por `MAIL_API_URL`, `MAIL_API_KEY` e `MAIL_FROM`; nenhum serviço foi escolhido nem ativado.
- Controles básicos de sessão, segredo obrigatório em produção, limites de requisições de autenticação, validação de origem em mutações e resposta de saúde `/health`.

### Operação
- Migrações aditivas versionadas para campos de catálogo e tabelas do ciclo de conta.
- Exemplo de ambiente, documentação de operação e comando de backup SQL local com `npm run db:backup`.

## Pendências para produto público

1. **E-mail:** configurar serviço e domínio, testar entrega, SPF/DKIM/DMARC, links HTTPS e política de retentativa. Até isso ocorrer, convites e recuperação não enviam mensagens.
2. **Cobrança:** escolher provedor e regras comerciais. O catálogo de planos existe, mas não há assinatura, checkout, webhook, renovação ou inadimplência; cobrança permanece desativada.
3. **Privacidade e conta:** decidir política de retenção, exclusão de espaços e backups; preparar termos, aviso de privacidade, contato e suporte.
4. **Segurança:** executar auditoria específica da domVerone, validar isolamento entre espaços, controles CSRF/XSS, fluxo de redefinição, concorrência de convites e autorização das rotas. O relatório `FINAL-REPORT.md` visto no IDE pertence a outro projeto e não é evidência sobre este código.
5. **Interface:** revisar manualmente todas as telas nos dois temas e em celular/tablet/desktop, corrigir textos e contraste e verificar acessibilidade por teclado/leitor de tela.
6. **Produção:** separar desenvolvimento/staging/produção, configurar HTTPS e segredos, backup criptografado com retenção e ensaio de restauração, logs/alertas, deploy/rollback e resposta a incidentes.
7. **Migrações:** mover gradualmente também o schema legado criado no boot para migrações versionadas, ensaiar upgrade em cópia e definir rollback. As migrações atuais cobrem as novas tabelas/campos deste ciclo.

## Verificação desta rodada

- Verificações sintáticas (`node --check`) e testes unitários executados individualmente devem ser registrados no relatório final desta rodada.
- O runner `npm test` pode ser bloqueado pelo ambiente Windows restrito ao tentar criar subprocessos (`EPERM`); executar arquivos de teste diretamente é a alternativa usada.
- Antes de publicar, fazer validação funcional com banco de staging e serviços de e-mail configurados. Não considerar esse documento como aprovação de produção.

## Próxima sequência

1. Revisar e validar cadastro, convite, recuperação, limite de membros e exportação em staging.
2. Fazer inspeção visual responsiva e auditoria de segurança dedicada.
3. Configurar e testar o adaptador de e-mail quando houver provedor/domínio.
4. Definir termos, privacidade, backups, monitoramento e deploy.
5. Decidir cobrança e integrar o provedor após escolha comercial.

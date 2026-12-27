# Relatório completo de análise — DomVerone

**Data:** 26 de dezembro de 2026  
**Escopo:** análise do repositório, benchmark brasileiro, curadoria técnica, personas, auditoria responsiva e aderência de marca.  
**Método:** revisão estática de código/documentação, execução dos testes unitários e pesquisa pública. Não houve sessão completa contra um MySQL configurado, nem captura automatizada em navegador; os achados visuais devem ser validados nos dispositivos indicados antes de publicação.

## 1. Premissa corrigida

Embora o nome possa sugerir outro segmento, o código e a documentação definem a DomVerone como uma aplicação/PWA de **gestão financeira compartilhada para casais e famílias**, não como empresa ou loja de calçados. Este relatório usa esse posicionamento. Benchmark, personas e recomendações foram ajustados para evitar conclusões fora do escopo.

## 2. Síntese executiva

A DomVerone já tem uma base funcional ampla: espaços compartilhados com membros, controle financeiro, dívidas, listas, produtos/NFC-e, relatórios, PWA, notificações e administração de planos. A arquitetura oferece controles de segurança razoáveis e os 15 testes unitários existentes passaram.

O principal risco para colocar o produto em operação comercial não é falta de funcionalidades: é maturidade de produção e experiência móvel. Faltam testes ponta a ponta, migrações completas/versionadas, observabilidade, política LGPD e validação em dispositivos reais. No layout, há defeitos concretos de texto corrompido na prévia, navegação mobile com rolagem horizontal e ações de tabelas escondidas em telas estreitas.

No mercado, a oportunidade mais clara não é tentar construir uma conta bancária: é reforçar o que diferencia o produto de uma planilha — privacidade por pessoa, rateio/acerto, metas compartilhadas, importação de dados e automações de rotina. Open Finance e recursos transacionais exigem parceiro regulado, revisão jurídica e outra ordem de complexidade.

## 3. Produto atual: recursos confirmados

| Área | Capacidades verificadas |
| --- | --- |
| Acesso | Login/logout, cadastro em plano gratuito, recuperação de senha, convite por e-mail e aceite de convite. |
| Espaços | Isolamento por workspace, alternância de espaço, papéis de responsável/membro, limites por plano, remoção de membro e transferência de responsabilidade. |
| Financeiro | Contas, saldo inicial, receitas/despesas, categorias, busca, filtros, paginação e exclusão de lançamentos. |
| Dívidas | Cadastro, parcelas, pagamentos atômicos, previsão de quitação e gráficos. |
| Investimentos | Estimativa conservadora de valor disponível baseada em histórico, reserva e parcelas; não recomenda ativos. |
| Compras e produtos | Listas compartilhadas, itens, arquivamento, catálogo, histórico de compras, comparação de preços e leitura de QR de NFC-e. |
| Relatórios | Período/mensal, fluxo de caixa, categorias, contas, dívidas, PDF e Excel. |
| Plataforma | Manifesto, service worker, instalação PWA, push opcional via VAPID e painel master para planos/espaços. |
| Privacidade | Exportação JSON de dados e exclusão de conta. |

Evidências centrais: `server.js`, `public/app.js`, `public/styles.css`, `README.md`, `OPERATIONS.md` e `test/`.

### Controles positivos

- Filtro de dados por `workspace_id` e controle de papel; a conta master é impedida de acessar APIs financeiras.
- Pagamentos de dívida são transacionais, mantendo lançamento, saldo e dívida consistentes.
- Tokens de convite e redefinição são opacos/hasheados e expiram.
- `Helmet`, cookie HttpOnly/SameSite, validação de origem nas mutações, rate limit de autenticação e limite de JSON estão presentes.
- O leitor de NFC-e rejeita URLs arbitrárias, reduzindo o risco de SSRF.
- `npm test` passou: 15 testes, 0 falhas.

## 4. Lacunas de produto, técnica e operação

| Prioridade | Achado | Consequência | Próximo passo |
| --- | --- | --- | --- |
| Alta | Não há E2E para login, autorização entre workspaces, convite, exclusão, dívida, exportação e NFC-e. | Regressões financeiras/autorização podem chegar à produção. | Criar suíte E2E com banco efêmero e cenários multiworkspace. |
| Alta | Grande parte do schema ainda é alterada no `init()` de `server.js`. | Deploy/rollback e auditoria de banco frágeis. | Mover tudo para migrações versionadas, com tabela de versão e rollback documentado. |
| Alta | Produção depende de e-mail, VAPID, HTTPS, banco, backup e monitoramento externos. | Fluxos podem falhar silenciosamente; operação não está comprovada. | Staging, monitoramento, alertas e ensaio de restauração. |
| Alta | LGPD, retenção, termos, base legal e resposta a incidente não estão definidos. | Risco jurídico e de confiança com dados financeiros. | Definir política, DPA/fornecedores, canal de privacidade e governança de acesso master. |
| Média | Monólito em `server.js`/`app.js`; geração de PDF manual. | Evolução e regressão visual/funcional mais caras. | Separar domínio, persistência, API e relatórios; testar PDFs. |
| Média | Sem edição/auditoria de contas e lançamentos. | Corrigir exige apagar e recriar; não há trilha clara de quem mudou o quê. | Edição com histórico imutável/audit trail. |
| Média | NFC-e depende de páginas fiscais e tem cobertura operacional limitada. | CAPTCHA/mudança de HTML/UF podem quebrar importação. | Monitorar falhas, expor limitação por UF e oferecer importação alternativa. |
| Média | “Receita mensal estimada” não é cobrança real. | Painel pode induzir leitura financeira equivocada. | Rotular como estimativa e só integrar billing após definição de negócio. |

## 5. Benchmark competitivo no Brasil

| Referência | O que fazem | Lacuna/oportunidade para DomVerone |
| --- | --- | --- |
| [Noh](https://www.noh.com.br/) | Conta conjunta, Pix/boletos, cartões, Open Finance, categorias e metas. | Não tentar replicar infraestrutura bancária sem parceiro; priorizar organização e objetivos. |
| [Coupe](https://usecoupe.com.br/) | Visões individual/do par/conjunta, privacidade, Open Finance, entrada por texto/áudio e alertas. | Tornar explícitas privacidade e visões pessoal/compartilhada. |
| [dividi](https://dividiapp.com/br) | Rateio 50/50 ou proporcional, pagador e acerto mensal. | Implementar divisão configurável, “quem pagou” e saldo de acerto. |
| [Balizar](https://www.balizar.com.br/) | Grupos, permissões, cobrança/Pix, Telegram/voz/foto, exportação e IA. | Avaliar permissões além de owner/member e captura de comprovantes. |
| [DosDois](https://dosdoisapp.com.br/) | Individual/coletivo, metas e atendimento via WhatsApp. | Autonomia e individualidade são diferenciais de comunicação essenciais. |
| [Organizze](https://www.organizze.com.br/lp/controle-financeiro/) | Open Finance, cartões, limites, relatórios e alertas. | DomVerone ganha conceitualmente com usuários/convites separados; faltam automações. |
| [Minhas Economias](https://minhaseconomias.com.br/) | Open Finance, regras, tags, família, orçamento, objetivos e investimentos. | Priorizar importação, regras de categoria, tags e metas estruturadas. |

### Prioridades competitivas recomendadas

1. **Curto prazo:** rateio e acerto; metas compartilhadas; privacidade/permissões; importação OFX/CSV.
2. **Médio prazo:** recorrências, regras de categorização, alertas de vencimento/orçamento; Open Finance por parceiro autorizado.
3. **Longo prazo:** mensageria, IA e captura assistida. Conta conjunta, cartões e pagamentos só após definição regulatória e jurídica.

As capacidades acima foram verificadas nas páginas públicas em 26/12/2026. Declarações de segurança/cobertura pertencem aos fornecedores e exigem validação antes de comparação comercial.

## 6. Repositórios úteis para expansão

| Repositório | Licença/estado | Uso recomendado | Cuidado |
| --- | --- | --- | --- |
| [Actual Budget](https://github.com/actualbudget/actual) | MIT; ativo | Referência para recorrências, importação, sincronização e orçamento. | Arquitetura grande/diferente; não integrar o produto inteiro. |
| [Chart.js](https://github.com/chartjs/Chart.js) | MIT; consolidado | Padronizar gráficos responsivos, tooltips e exportação. | Carregar sob demanda e conter impacto no bundle. |
| [Workbox](https://github.com/GoogleChrome/workbox) | Apache-2.0 | Evoluir cache/offline/update de PWA. | Nunca cachear API privada ou respostas com sessão. |
| [NFePHP/sped-nfe](https://github.com/nfephp-org/sped-nfe) | LGPLv3/MIT conforme componente | Serviço fiscal separado caso emissão/SEFAZ entre no escopo. | Não é Node; requer certificados, homologação e operação fiscal. |
| [Firefly III](https://github.com/firefly-iii/firefly-iii) | AGPL-3.0 | Referência funcional para orçamento, metas e conciliação. | Não copiar/integrar em produto proprietário sem análise jurídica. |
| [Metabase](https://github.com/metabase/metabase) | AGPL/comercial | Painel interno, em réplica de leitura isolada. | Rever licença e segregação de workspaces. |
| [Maybe](https://github.com/maybe-finance/maybe) | AGPL-3.0; arquivado | Somente referência de UX. | Não adotar: sem manutenção. |

Sequência sugerida: Chart.js, Workbox, padrões de Actual/Firefly implementados do zero, e apenas então avaliar serviço fiscal.

## 7. Personas nacionais

As personas são arquétipos de produto, não estimativas de mercado. A base nacional inclui: rendimento domiciliar per capita médio de R$ 2.069 em 2024, com R$ 1.341 no Nordeste e R$ 3.444 no DF ([IBGE](https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/43504-ibge-divulga-o-rendimento-domiciliar-per-capita-e-o-coeficiente-de-desequilibrio-regional-de-2024)); 84% de usuários de internet e 60% de acesso exclusivamente por celular, que sobe a 86% nas classes DE ([Cetic.br](https://www.cetic.br/pt/noticia/em-duas-decadas-proporcao-de-lares-urbanos-brasileiros-com-internet-passou-de-13-para-85-aponta-tic-domicilios-2024/)); e 948.925 casamentos em 2024 ([IBGE](https://www.ibge.gov.br/estatisticas/sociais/populacao/9110-estatisticas-do-registro-civil)).

### 7.1 Camila e Diego — Nossa casa sem sustos

Casal hipotético de 27–30 anos, Recife ou cidade média do Nordeste, uma criança, renda formada por emprego/autônomo/extras, Android e Pix. Querem não atrasar contas, saber o valor disponível e criar reserva. Dores: entradas em datas distintas, pequenos gastos Pix, pouco tempo, dados móveis/telas pequenas e receio de exposição. Prioridades: lançamento em poucos toques, contas da semana, saldo projetado, alertas, categorias simples e convite claro. Mensagem: **“As contas da casa, claras para os dois — sem planilha e sem surpresa.”**

### 7.2 Marina e Rafael — Começar juntos com autonomia

Casal hipotético de 25–35 anos em capitais do Sul/Sudeste, ambos empregados, com despesas pessoais e comuns, uso de celular e notebook. Quer divisão justa sem fusão total, metas de mudança/viagem/imóvel e histórico confiável. Dores: “quem pagou?”, reembolsos informais, planilhas e medo de perda de privacidade. Prioridades: separação pessoal/compartilhada, rateio proporcional, metas, recorrências, calendário e onboarding orientado ao primeiro resultado. Mensagem: **“Construam planos juntos sem deixar de ter autonomia.”**

### 7.3 Lúcia e André — Patrimônio e previsibilidade da família

Casal hipotético de 38–52 anos, Sul/Centro-Oeste/Sudeste, filhos/dependentes, salários/prestação de serviço/pequeno negócio, uso multidevice. Querem consolidar compromissos, visualizar parcelas/reserva/patrimônio e delegar rotina com segurança. Dores: informação dispersa, futuro pouco visível, receio de centralizar dados e de promessas financeiras impróprias. Prioridades: painel consolidado, cenários, exportação, trilha de alterações, controle de acesso e relatórios. Mensagem: **“Transforme contas, parcelas e planos em uma visão segura do futuro da família.”**

Validar com 5–8 entrevistas por arquétipo, teste de protótipo e funil por região/dispositivo antes de segmentar mídia ou preço.

## 8. Auditoria de layout e responsividade

| Severidade | Achado comprovado | Impacto |
| --- | --- | --- |
| Alta | `public/domverone-preview.html` contém textos/ícones corrompidos, como `FINAN?AS` e `espa?o`. | Prévia indicada no README parece quebrada. |
| Alta | `.mobile-nav` usa rolagem horizontal para cinco ou mais destinos. | Em 320–375 px, itens e contexto ficam ocultos. |
| Alta | Tabelas dependem de `.table-wrap { overflow-x:auto }`. | Ações críticas podem ficar fora do campo visível em celular. |
| Média | Mudança estrutural ocorre sobretudo em 720 px. | Tablet de 768 px fica com sidebar/grids comprimidos. |
| Média | CSS tem regras duplicadas/conflitantes. | Ex.: dois tamanhos para `.hero h1` no mesmo breakpoint; regressões são difíceis de prever. |
| Média | Botão de tema e modais têm semântica/foco inconsistentes. | Acessibilidade por leitor de tela e teclado é incompleta. |
| Média | Tipos de 9–11 px e texto dourado/cinza auxiliar são frequentes. | Leitura e contraste frágeis, sobretudo mobile/baixa visão. |
| Média | Cabeçalhos com múltiplas ações podem apertar em 320–375 px. | CTAs competem com título e descrição. |
| Baixa | Alvos de toque de 34–37 px e login remove painel de contexto no mobile. | Ergonomia e confiança podem cair. |
| Baixa | Prévia e landing real têm HTML/CSS paralelos. | Há risco de divergência de marca entre as duas. |

Pontos positivos: há tema escuro, preferência por transparência reduzida, grids com regras mobile e troca de sidebar por navegação inferior.

## 9. Plano de correção do layout

| Ordem | Intervenção | Critério de aceite |
| --- | --- | --- |
| P0 | Corrigir conteúdo `?` e salvar a prévia/landing em UTF-8; usar SVG/entidades confiáveis para ícones. | Busca estática sem texto corrompido; acentos/ícones corretos. |
| P0 | Em mobile, exibir Início, Lançamentos, Contas e Mais; abrir os demais destinos em folha/modal acessível. | 320 px sem rolagem horizontal; navegação ativa e teclado funcionam. |
| P0 | Trocar tabelas prioritárias por cartões/resumos no máximo até 720 px, mantendo ações explícitas. | Excluir, editar e mudar status sem rolagem lateral em 320/375 px. |
| P1 | Criar faixa tablet 721–1024 px: sidebar recolhível/ícones, grids densos em coluna e cabeçalhos quebráveis. | Sem corte, sobreposição ou CTA comprimido em 768×1024 e 1024×768. |
| P1 | Consolidar CSS por componente/breakpoint e tokens de cor/espaço/tipo. | Cada seletor crítico tem regra final única e capturas de regressão aprovadas. |
| P1 | Unificar diálogos com `role=dialog`, `aria-modal`, título, foco inicial/trap, Escape e restauração de foco. | Tab não escapa do modal; leitor de tela anuncia título. |
| P1 | Atualizar estado/nome acessível do tema; rotular botões somente-ícone. | Estado do tema e todos os controles são anunciados corretamente. |
| P1 | Elevar áreas de toque a 44×44 px. | Sem colisão e com alvo mínimo em 320 px. |
| P2 | Fonte mínima auxiliar de 12–14 px e contraste AA (4,5:1). | Zoom 200% e contraste aprovados. |
| P2 | Padronizar cabeçalhos/filtros responsivos e decidir se a prévia será mantida/reutilizará componentes. | Título e CTAs não colidem; paridade landing/prévia documentada. |

Matriz de validação: 320×568, 375×812, 412×915, 768×1024, 1024×768, 1366×768 e 1440×900, em temas claro/escuro, zoom 200%, redução de transparência, teclado e leitor de tela.

## 10. Aderência da marca às personas

**O que funciona:** branco/preto/dourado e superfícies opacas passam sobriedade; DM Sans é adequada para interface; Cormorant Garamond, restrita a marca/títulos, diferencia sem prejudicar dados. A linguagem atual — clareza, cuidado, decisão em conjunto, sem culpa — serve às três personas e é mais forte para as personas 2 e 3. Desktop com KPIs/tabelas atende especialmente a revisões familiares mensais.

**O que ajustar:**

- Para Camila/Diego: substituir `prompt()` de troca de espaço por bottom sheet/modal; abrir a landing com contas da semana, saldo projetado, Pix e registro rápido; aumentar fonte e toque.
- Para Marina/Rafael: explicar logo no hero/onboarding o que é pessoal, compartilhado e visível; criar linguagem e jornada de rateio/acerto; substituir “espaço familiar” por “espaço compartilhado” quando aplicável.
- Para Lúcia/André: incluir seção pública verificável de privacidade, exportação, controle de acesso e recuperação; oferecer legibilidade/densidade configuráveis; trocar caracteres Unicode por biblioteca de ícones com rótulos.

Preservar a paleta, mas validar contraste de dourado/cinza; manter serifas fora de tabelas, números e formulários; preferir benefícios concretos a abstrações como “inteligente” ou “pontos cegos”.

## 11. Roadmap integrado

### Próximas 2–4 semanas

1. Corrigir texto corrompido, navegação/tabelas mobile e controles acessíveis.
2. Definir operação mínima: staging, segredos, e-mail, HTTPS, backup externo/restauração e monitoramento.
3. Criar E2E de autenticação, isolamento de workspace, convite, dívida e exportação.
4. Publicar bases de confiança: privacidade, exclusão/retenção, papéis e limites do produto.

### Próximos 1–2 ciclos

1. Migrar schema para histórico versionado e implementar auditoria de alterações.
2. Entregar rateio/acerto, metas compartilhadas, recorrências e importação OFX/CSV.
3. Testar três jornadas: lançamento rápido no Android, divisão/autonomia e revisão familiar no desktop.
4. Padronizar gráficos com Chart.js e evoluir PWA com Workbox, sem cache de dados privados.

### Posterior

1. Open Finance somente com parceiro adequado, consentimento/revogação e revisão jurídica.
2. Automação/IA/mensageria apenas após confirmar uso recorrente e custo de suporte.
3. Qualquer produto transacional (conta, cartão, cobrança) precisa de estratégia regulatória separada.

## 12. Limitações desta análise

- A auditoria visual foi estática; não substitui testes reais nos aparelhos/zoom/leitor de tela listados.
- Não foi possível executar um fluxo completo com banco MySQL e provedor de e-mail configurados.
- Benchmark público descreve ofertas declaradas pelos concorrentes na data da consulta, não constitui avaliação de segurança, preço ou qualidade operacional.
- Personas são hipóteses fundamentadas em dados nacionais; não devem ser tratadas como segmentação validada sem pesquisa com usuários.

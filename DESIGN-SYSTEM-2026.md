# DomVerone — sistema visual 2026

## Direção

Interface financeira clara e profissional: fundos brancos, texto preto e uso pontual do roxo para orientação e do laranja para ações. A distribuição desejada é predominantemente branca, sem blocos decorativos dominantes ou gradientes.

## Tokens centrais

Os tokens estão em `public/redesign.css` e são a fonte de verdade da camada visual.

| Papel | Token | Valor |
| --- | --- | --- |
| Superfície principal | `--dv-white` | `#FFFFFF` |
| Texto | `--dv-ink` | `#171717` |
| Marca e navegação | `--dv-purple` | `#432C9B` |
| Ação principal | `--dv-orange` | `#FA6D21` |
| Fundo secundário | `--dv-surface` | `#F5F5F7` |
| Texto auxiliar | `--dv-muted` | `#777777` |
| Divisores | `--dv-line` | `#E8E8ED` |

Também foram definidos tokens para espaçamento, raios, sombras e cores semânticas de sucesso/erro. DM Sans segue como fonte funcional já utilizada pelo projeto.

## Regras de uso

- Botões primários usam laranja; ações secundárias permanecem neutras.
- Roxo identifica navegação ativa, foco, seleção e informações auxiliares.
- Cartões, tabelas e formulários usam superfícies brancas, bordas suaves e sombra mínima.
- Verde e vermelho são reservados para resultados financeiros positivos e negativos.
- O tema escuro permanece opcional por compatibilidade, mas o tema padrão é claro.

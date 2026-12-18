# 🎨 Front-end Roadmap & TODO List — Financial Manager Client

Este documento detalha o plano de ação técnico para o **Financial Manager** (Vite + React + Tailwind), totalmente alinhado aos endpoints, schemas Zod e contratos da `gest-api`.

---

## 🔧 Fase 0: Hotfixes de Contrato & Infraestrutura Base

> **Objetivo:** Corrigir incompatibilidades atuais entre o front e o back antes de expandir novas telas.

- **Variáveis de Ambiente e TypeScript**
  - [ ] Substituir a `baseURL` fixa em `src/services/api.js` por `import.meta.env.VITE_API_URL` (apontando para `http://localhost:3000` em dev e Render em prod) e migrar `api.js` para `api.ts`.
  - [ ] Criar tipagens centralizadas (`src/types/`) espelhando os modelos do Prisma (`User`, `Account`, `CreditCard`, `Invoice`, `Expense`, `Investment`, `Signature`, `Category`, `Budget` e `PaginatedResponse<T>`).

- **Correções de Payload e Resposta nas Telas Existentes**
  - [ ] **Paginação (`{ data, meta }`):** Ajustar `GastosPage`, `InvestmentsPage` e `AssinaturasPage` para ler `response.data.data` e `response.data.meta` (hoje quebram tentando dar `.reduce()` e `.map()` no objeto paginado).
  - [ ] **Dashboard (`HomePage`):** Mapear corretamente o retorno de `GET /resumo` (`signature`, `investment`, `expense`, `totalGeral`, `income`).
  - [ ] **Assinaturas (`AssinaturasPage`):** Enviar `billing_day` (snake_case) em vez de `billingDay` no `POST /assinaturas` e exibir `signature.active`.
  - [ ] **Investimentos (`InvestmentsPage`):** Remover o campo inexistente `billingDay` do formulário, enviar `date` em ISO string (`new Date().toISOString()`) e corrigir a exibição da data do card (atualmente renderizando `formatCurrency(investment.date)`).

---

## 🚀 Fase 1: Autenticação Completa, Sessão e UX

> **Objetivo:** Fechar o ciclo de sessão JWT com rotação de tokens, recuperação de senha e feedback visual consistente.

- **Interceptors do Axios & Gestão de Sessão**
  - [x] Redirecionar para `/login` ao receber `401 Unauthorized` em rotas privadas.
  - [ ] Salvar também o `refreshToken` no storage durante `/login` e `/register`.
  - [ ] Implementar fila/interceptor de renovação automática via `POST /refresh-token` ao receber `401` (atualizando ambos `token` e `refreshToken` devido à rotação no backend).
  - [ ] Chamar `POST /logout` enviando `{ refreshToken }` antes de limpar o storage ao sair do sistema.

- **Recuperação de Senha**
  - [ ] Criar página `/forgot-password` conectada a `POST /forgot-password` e vincular o link _"Esqueci minha senha"_ da tela de login.
  - [ ] Criar página `/reset-password` lendo `?token=...` da URL e enviando `{ token, password }` para `POST /reset-password`.

- **Notificações (Toasts), Loaders e Validação**
  - [ ] Integrar biblioteca de toasts (`sonner` ou `react-hot-toast`) exibindo mensagens de sucesso e o `message` / `errors` retornados pela API.
  - [ ] Adicionar estados de `loading` nos botões de submit e _Skeleton Screens_ nas listagens e cards.
  - [ ] Integrar `React Hook Form` + `Zod` alinhados aos schemas do backend (`loginSchema`, `registerSchema`, `createExpenseSchema`, `createSignatureSchema`, `createInvestimentSchema`) com máscaras de moeda (`R$`) e data (`DD/MM/AAAA`).

---

## 📊 Fase 2: Dashboard Analítico & Visualização de Dados

> **Objetivo:** Consumir os endpoints consolidados de inteligência financeira do backend.

- **Filtro Global de Período**
  - [ ] Adicionar seletor de **Mês / Ano** no topo da `HomePage` sincronizado com as requisições do dashboard.

- **Cards de Resumo Analítico (`GET /resumo/analitico`)**
  - [ ] Exibir **Taxa de Investimento** (`totals.investmentRate` em `%`).
  - [ ] Exibir **Variação de Gastos vs. Mês Anterior** (`comparison.expenseVariationPercentage` com indicador verde/vermelho).
  - [ ] Exibir card de **Assinaturas Ativas** (`totals.activeSubscriptions` e `totals.activeSubscriptionsCount`).
  - [ ] Exibir barra de **Orçamento Planejado vs. Realizado** (`budgetsOverview.totalPlanned` e `budgetsOverview.remainingOverall`).

- **Gráficos Interativos (`Recharts`)**
  - [ ] **Gráfico de Rosca (`GET /resumo/categorias`):** Distribuição de gastos por categoria usando `name`, `value`, `color` e `percentage`.
  - [ ] **Gráfico de Evolução 6 Meses (`GET /resumo/evolucao`):** Comparativo mensal de `invested` vs. `expenses` e linha de `accumulatedPatrimony`.

---

## 💳 Fase 3: Contas, Cartões de Crédito & Faturas

> **Objetivo:** Expor na interface toda a arquitetura bancária já implementada nas Fases 5 e 6 do backend.

- **Gestão de Contas (`Account`)**
  - [ ] Criar página/seção `/contas` (`GET`, `POST`, `PUT`, `DELETE /contas`) exibindo o saldo consolidado (`totalBalance`) e os cards por tipo (`CHECKING`, `SAVINGS`, `WALLET`, `INVESTMENT`) com cor personalizada.
  - [ ] Adicionar seletor opcional de **Conta (`account_id`)** nos formulários de Gastos, Investimentos e Assinaturas (refletindo o impacto automático no saldo).

- **Gestão de Cartões de Crédito (`CreditCard`)**
  - [ ] Criar página `/cartoes` (`GET`, `POST`, `PUT`, `DELETE /cartoes`) com cadastro de nome, limite, `closing_day` (1–31), `due_day` (1–31), cor hexadecimal e conta vinculada opcional (`account_id`).
  - [ ] Exibir barra de limite utilizado com base na fatura `OPEN` atual retornada em `GET /cartoes`.

- **Faturas e Compras Parceladas (`Invoice` & `Installments`)**
  - [ ] Criar visualização de faturas por cartão (`GET /cartoes/:cardId/faturas`) e detalhamento de itens (`GET /faturas/:id`) com badges de status (`OPEN`, `CLOSED`, `PAID`).
  - [ ] Adicionar botão **"Marcar Fatura como Paga"** (`PATCH /faturas/:id/pagar`).
  - [ ] No formulário de **Novo Gasto (`POST /gastos`)**, permitir alternar entre _Débito/Conta (`account_id`)_ e _Cartão de Crédito (`credit_card_id`)_, habilitando o seletor de parcelas (`installments` de 1x a 48x) quando for cartão.
  - [ ] Nas despesas parceladas (`installment_group_id`), adicionar opção de **"Cancelar parcelamento completo"** (`DELETE /gastos/parcelamento/:groupId`), bloqueando quando houver fatura `PAID`.

---

## 📂 Fase 4: Categorias, Orçamentos e Listagens Avançadas

> **Objetivo:** Dar controle granular de organização, edição e consulta histórica.

- **Gestão de Categorias (`GET`, `POST`, `PUT`, `DELETE /categorias`)**
  - [ ] Criar modal ou página `/categorias` com cadastro de nome, seletor de cor (`color`) e ícone (`icon`).
  - [ ] Adicionar seletor de categoria (`category_id`) nos formulários de Gastos, Investimentos e Assinaturas.

- **Orçamentos Mensais (`POST /budgets` & `GET /budgets/status`)**
  - [ ] Criar página `/orcamentos` para definir/atualizar o teto mensal (`amount`) por categoria, mês e ano.
  - [ ] Exibir barras de progresso (`percentageUsed`, `spent`, `limit`, `remainig`) com alertas visuais em amarelo (≥ 80%) e vermelho (≥ 100%).

- **Edição, Filtros e Paginação Real**
  - [ ] Adicionar modal/formulário de **edição (`PUT`)** para Gastos, Investimentos e Assinaturas (hoje só existe criação e exclusão).
  - [ ] Conectar controles de paginação (`page`, `limit`), filtro por categoria (`category_id`), período (`startDate`, `endDate`) e ordenação (`sortBy`, `order`) nas listagens.

---

## 🤖 Fase 5: Captura Automática, Perfil, Exportação e PWA

> **Objetivo:** Habilitar os fluxos de automação de lançamentos, relatórios e experiência mobile.

- **Importação de Fatura por Arquivo (`POST /gastos/importar`)**
  - [ ] Criar modal de upload (`.csv` ou `.ofx`, máx. 5MB) selecionando o `credit_card_id` de destino e exibindo resumo de `imported_count`, `skipped_duplicates` e `total_imported_amount`.

- **Perfil, Preferência de Captura e API Key**
  - [ ] Criar página `/perfil` carregando dados de `GET /usuarios/me` (nome, e-mail, renda atual, `capture_method` e `api_key_prefix`).
  - [ ] Permitir alterar o método preferido (`PATCH /usuarios/preferencia-captura`: `MANUAL`, `STATEMENT_IMPORT`, `NOTIFICATION_WEBHOOK`, `EMAIL_FORWARD`).
  - [ ] Criar painel de **Automação via Notificação (Webhook)**: botão para gerar/rotacionar chave (`POST /usuarios/api-key`) exibindo o token `gf_live_...` uma única vez com botão de copiar, botão de revogar (`DELETE /usuarios/api-key`) e instruções de payload para MacroDroid/Atalhos iOS (`POST /webhooks/notificacao`).

- **Exportação de Relatórios & PWA**
  - [ ] Adicionar botões **"Exportar CSV"** (`GET /export/csv`) e **"Exportar PDF"** (`GET /export/pdf`) respeitando o filtro de mês/ano ou intervalo de datas selecionado.
  - [ ] Implementar alternância de tema (**Dark / Light Mode**) persistida no `localStorage`.
  - [ ] Configurar `manifest.json` e Service Worker para instalação como **PWA** no celular.

```[cite: 13, 14, 15]

Se quiser, já podemos partir direto para a **Fase 0**, começando pela atualização do `src/services/api.ts` (com a rotação do `refreshToken` e `VITE_API_URL`) e a correção das páginas paginadas.
```

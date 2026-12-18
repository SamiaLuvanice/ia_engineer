# Plano: Feedback

## Feature
`feedback` — avaliações em produtos (página de detalhes + formulário autenticado)

## Spec de origem
`spec/feedback.md`

## Estado atual (baseline)
| Área | Situação |
|------|----------|
| Página `/products/[id]` | **Não existe** |
| Tabela `products_feedbacks` | **Não existe** |
| Endpoint de comentários | **Não existe** |
| Sessão / login | **Não existe** (só sign-up cria conta) |
| Tabela `products` / listagem | Entregue pela feature **Home** (dependência) |

## Objetivo do plano
Entregar detalhes do produto com lista de avaliações e formulário (nota 1–5 + comentário) **somente para usuário autenticado**; visitantes veem bloqueio pedindo autenticação para avaliar. Visualização do produto e dos comentários permanece pública.

## Decisões propostas (para aprovação)

1. **Auth mínima (necessária):** a spec exige “pessoa logada”, mas não há spec de login. Incluir **login mínimo** só o suficiente para Feedback:
   - `POST /api/v1/sign-in` (ou tRPC `auth.signIn`) com email + senha
   - Sessão via cookie HTTP-only (ou padrão simples já usado no ecossistema Next do projeto)
   - Helper server-side `getCurrentAccount()` para gate do form e `created_by`
   - Página leve `/auth/sign-in` (ou CTA no bloco “precisa autenticar”)
2. **Sem auth completa:** sem reset de senha, sem OAuth, sem e-mail.
3. **Rotas de API:**
   - `GET` produto por id (detalhe) — público
   - `GET` feedbacks por `product_id` — público
   - `POST` novo feedback — autenticado (`score` 1–5, `comment`, `product_id`)
4. **Página:** `/products/[id]` lista dados do produto + comentários existentes + form (ou bloco de auth).
5. **Tabela `products_feedbacks`:** conforme spec (`id`, `score`, `comment`, `created_at`, `created_by`, `product_id`); FKs lógicas para `accounts.id` e `products.id`.
6. **Texto “Você não deve” da spec:** copy-paste de sign-up; escopo real = detalhes + feedbacks (+ auth mínima acima).

## Escopo de execução

### 1. Banco de dados
- [ ] Migration `003_create_products_feedbacks.sql`:
  - `id` text PK (nanoid)
  - `score` int not null check (1–5)
  - `comment` text not null (ou nullable se quisermos só nota — spec pede comentário)
  - `created_at` timestamptz
  - `created_by` text not null
  - `product_id` text not null
  - índice por `product_id`
- [ ] Não alterar schema de `accounts`/`products` além do necessário para FKs (se Home ainda não tiver migration, coordenar com orquestrador)

### 2. Back-end — auth mínima
- [ ] Service `signIn` (bcrypt compare contra `accounts.password_hash`)
- [ ] Criar/ler sessão (cookie)
- [ ] Helper `requireAccount` / `getSessionAccount`
- [ ] Expor mutation/procedure de sign-in + logout simples se útil ao CTA

### 3. Back-end — feedback + detalhe
- [ ] Service `getProductById`
- [ ] Service `listFeedbacksByProduct`
- [ ] Service `createFeedback` (valida sessão, score 1–5, comment, product existe)
- [ ] REST e/ou tRPC alinhados ao padrão do projeto
- [ ] Registrar no `appRouter` namespaces `feedback` (e `auth.signIn` se aplicável) **sem** reescrever `auth.signUp` / `products.list`

### 4. Front-end
- [ ] Página `src/app/products/[id]/page.tsx`
- [ ] Bloco de dados do produto (nome, imagem, descrição, link externo se fizer sentido)
- [ ] Lista de avaliações existentes
- [ ] Se **não** autenticado: bloco exigindo autenticação (CTA para sign-in / sign-up)
- [ ] Se autenticado: formulário (score 1–5 + comentário) com RHF + Zod
- [ ] Após sucesso: invalidar query e atualizar lista
- [ ] UI alinhada à skill frontend-design e ao visual já existente

### 5. Critérios de aceitação (checklist final)
- [ ] `/products/[id]` mostra produto + avaliações + form (ou gate de auth)
- [ ] Visitante vê comentários mas **não** envia novos sem login
- [ ] Usuário autenticado consegue criar avaliação persistida em `products_feedbacks`
- [ ] `created_by` preenchido com id da conta da sessão

## Fora de escopo
- Infinite scroll da home / CRUD amplo de produtos
- Alterar fluxo de sign-up além do estritamente necessário para sessão
- E-mail / notificações
- Moderação de comentários

## Arquivos esperados (ownership deste subagent)
- `src/app/products/[id]/**`
- `src/components/products/detail/**` ou `src/components/feedback/**`
- `src/app/auth/sign-in/**` (se criado)
- `src/app/api/v1/**` relacionados a feedback / sign-in / product-by-id
- `src/server/services/feedback/**` + `src/server/services/auth/signIn.ts` / session helpers
- `supabase/migrations/003_create_products_feedbacks.sql`
- `appRouter`: namespaces `feedback` + extensão mínima `auth.signIn` (não mexer em `products.*` nem reformatar `auth.signUp`)

## Dependências / risco em paralelo

| Dependência | Impacto |
|-------------|---------|
| **Home** (`products` + migration `002`) | Bloqueante para detalhe real; se Home atrasar, stub de product read falha |
| **Sign-up** (`accounts` + hash) | Necessário para sign-in |
| `appRouter.ts` / migrations | Conflito de merge — ownership por namespace / `003_` |

**Orquestração sugerida na execução paralela:**
- Agents podem começar em paralelo (UI + services + migrations próprias).
- Integração final: orquestrador resolve conflitos em `appRouter` e valida ordem `001 → 002 → 003`.
- Se product GET ainda não existir, Feedback pode incluir `getProductById` mínimo **somente leitura** sem duplicar POST/list da Home.

## Definição de pronto
Qualquer pessoa vê o produto e as avaliações em `/products/[id]`; só quem está autenticado consegue adicionar nota 1–5 + comentário, persistido em `products_feedbacks`.

# Plano: Home

## Feature
`home` — listagem pública de produtos com infinite scroll

## Spec de origem
`spec/home.md`

## Estado atual (baseline)
| Área | Situação |
|------|----------|
| `src/app/page.tsx` | Placeholder “Bem-vindo” + link para sign-up — **não** lista produtos |
| Tabela `products` | **Não existe** |
| GET `/api/v1/products` | **Não existe** |
| POST inserção manual de produtos | **Não existe** |
| Página de detalhes | Fora desta feature (Feedback cria `/products/[id]`) |

## Objetivo do plano
Entregar home pública paginada (infinite loading), migration `products`, GET de listagem e POST manual de criação — sem autenticação.

## Decisões propostas (para aprovação)

1. **Campo `image`:** a spec lista colunas sem `image`, mas o POST pede “imagem”. Incluir `image_url text` (nullable ou not null conforme payload) na tabela `products`.
2. **Campo `score` (boolean):** manter como na spec (`score boolean`), mesmo sendo semanticamente estranho; não reinventar para number/float nesta feature.
3. **Paginação:** cursor ou `page`/`limit` no GET; front com infinite scroll (Intersection Observer ou React Query `useInfiniteQuery` via tRPC/React Query já no projeto).
4. **Rotas:**
   - `GET /api/v1/products` — listagem paginada (`200` + array, inclusive vazio)
   - `POST /api/v1/products` — inserção manual (`name`, `external_link`, `image` → `image_url`)
   - Espelhar em tRPC (`products.list` / `products.create`) para a UI, no mesmo padrão do sign-up
5. **Navegação:** clique no **nome** do produto → `/products/[id]` (página pode ainda não existir até Feedback; link mesmo assim).
6. **Texto “Você não deve” da spec:** tratar como copy-paste errado de sign-up; escopo real = **somente produtos/home**, sem tocar em auth/sign-up.

## Escopo de execução

### 1. Banco de dados
- [ ] Criar migration `002_create_products.sql` com:
  - `id` text PK (nanoid na API)
  - `name` text not null
  - `description` text null
  - `image_url` text null (ou not null se POST sempre enviar)
  - `external_link` text not null (ou null — alinhar ao POST obrigatório)
  - `score` boolean not null default false
  - `created_at` / `updated_at` timestamptz
- [ ] Índices úteis para listagem (`created_at desc`, etc.)

### 2. Back-end
- [ ] Service `listProducts` (paginação + retorno estável)
- [ ] Service `createProduct` (`nanoid`, validação Zod: name, external_link, image; description opcional se útil)
- [ ] REST: `GET` + `POST` em `/api/v1/products`
- [ ] tRPC router `products` (list infinite-friendly + create)
- [ ] Registrar no `appRouter` sob namespace `products` apenas

### 3. Front-end
- [ ] Substituir/ enriquecer `src/app/page.tsx` para listar produtos
- [ ] Card/item de produto: **título**, **imagem**, **descrição** simples (sem card-spam genérico; seguir skill frontend-design e identidade do projeto)
- [ ] Infinite scroll / infinite loading
- [ ] Clique no nome → `Link` para `/products/[id]`
- [ ] Estado vazio quando API retornar `[]`
- [ ] Acesso público (sem gate de auth)

### 4. Critérios de aceitação (checklist final)
- [ ] Home lista produtos existentes
- [ ] Scroll infinito carrega próximas páginas
- [ ] GET `/api/v1/products` retorna `200` (array ou vazio)
- [ ] POST manual cria produto no banco
- [ ] Migration aplicada/versionada no repo

## Fora de escopo
- Página de detalhes completa (Feedback)
- Avaliações / feedbacks
- Sign-up / login
- Envio de e-mail
- Autenticação na listagem

## Arquivos esperados (ownership deste subagent)
- `src/app/page.tsx`
- `src/components/products/**` (lista, item, infinite scroll)
- `src/app/api/v1/products/**`
- `src/server/services/products/**`
- `src/lib/validation/product*.ts`
- `supabase/migrations/002_create_products.sql`
- `src/server/trpc/appRouter.ts` — **somente** adicionar router `products` (não editar `auth`)

## Dependências / risco em paralelo
- **Conflito potencial** em `appRouter.ts` com Sign-up/Feedback → ownership: só namespace `products`.
- Feedback depende desta tabela e do link `/products/[id]`.
- Numeração de migration: este agent usa **`002_`**; Feedback usa **`003_`**.

## Definição de pronto
Visitantes não autenticados veem produtos na home com infinite scroll; API lista e permite inserção manual; clique no nome aponta para detalhes.

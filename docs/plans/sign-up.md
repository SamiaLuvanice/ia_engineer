# Plano: Sign-up

## Feature
`sign-up` — criação de contas na plataforma

## Spec de origem
`spec/sign-up.md`

## Estado atual (baseline)
A feature **já está parcialmente implementada** no repositório. O plano abaixo é de **auditoria + fechamento de gaps**, não de greenfield.

| Área | Situação |
|------|----------|
| Página `/auth/sign-up` | Existe (`src/app/auth/sign-up/page.tsx` + `SignUpForm`) |
| Sucesso `/auth/sign-up/success` | Existe |
| Validação client (RHF + Zod) | Existe (`src/lib/validation/signUp.ts`) |
| POST `/api/v1/sign-up` | Existe (`src/app/api/v1/sign-up/route.ts`) → `201` / `400` / `409` / `500` |
| tRPC `auth.signUp` | Existe (`src/server/trpc/appRouter.ts`) |
| Service + bcrypt + nanoid | Existe (`src/server/services/auth/signUp.ts`) |
| Migration `accounts` | Existe (`supabase/migrations/001_create_accounts.sql`) |
| Alert de erro vermelho | Existe (`FormAlert`) |
| Shadcn (stack da spec) | **Não instalado** no `package.json` atual |
| Coluna `salt` separada | Spec pede; implementação atual usa `password_hash` (bcrypt embute salt) — alinhado a `docs/ARCHITECTURE.md` |

## Objetivo do plano
Garantir que os critérios de aceitação da spec estejam 100% atendidos, sem expandir escopo (sem e-mail, sem login, sem outras features).

## Decisões propostas (para aprovação)

1. **Senha:** manter `password_hash` com bcrypt (saltRounds configurável via `BCRYPT_SALT_ROUNDS`). **Não** criar coluna `salt` separada — bcrypt já embute o salt; `ARCHITECTURE.md` confirma bcrypt.
2. **API dual:** manter REST `POST /api/v1/sign-up` **e** mutation tRPC (UI usa tRPC; REST cumpre a spec).
3. **Shadcn:** só adicionar se faltar componente necessário ao formulário; não refatorar UI só para “ter Shadcn”.
4. **Escopo fechado:** não implementar login/sessão nesta feature (necessário para Feedback — ver dependências).

## Escopo de execução

### 1. Banco de dados
- [ ] Revisar migration `001_create_accounts.sql` vs spec (`id`, `first_name`, `last_name`, `email`, `password_hash`, `active`, `created_at`, `updated_at`).
- [ ] Confirmar índice/unique em `email`.
- [ ] Documentar no PR/comentário a decisão de **não** ter coluna `salt` isolada.

### 2. Back-end
- [ ] Auditar validação Zod (nome, sobrenome, email, senha, confirmação).
- [ ] Auditar hash bcrypt e insert via Supabase.
- [ ] Garantir respostas: `201` sucesso; `400` má formatação / validação; conflito de email tratado.
- [ ] Garantir que o body JSON da REST route aceite o mesmo shape da UI.

### 3. Front-end
- [ ] Confirmar formulário com campos separados: primeiro nome, sobrenome, email, senha, confirmação.
- [ ] Confirmar validação client antes do submit.
- [ ] Confirmar alert vermelho em erro de API.
- [ ] Confirmar redirect para `/auth/sign-up/success` no sucesso.
- [ ] Revisar UI contra skill de frontend-design / padrões já usados em `auth-shell` (manter identidade visual existente).

### 4. Critérios de aceitação (checklist final)
- [ ] Página em `/auth/sign-up` com formulário validado
- [ ] Comunicação com API e feedback de erro/sucesso
- [ ] Conta persistida em `accounts`
- [ ] Sem envio de e-mail
- [ ] Sem código de Home/Feedback nesta execução

## Fora de escopo
- Login / sessão / cookies JWT
- Envio de e-mail
- Qualquer UI ou endpoint de produtos/feedback
- Alterações em `src/app/page.tsx` (home de produtos)

## Arquivos esperados (ownership deste subagent)
- `src/app/auth/sign-up/**`
- `src/components/auth/**`
- `src/app/api/v1/sign-up/**`
- `src/server/services/auth/**`
- `src/lib/validation/signUp.ts`
- `supabase/migrations/001_create_accounts.sql` (somente se gap real)
- Toques mínimos em `appRouter` **somente** no namespace `auth` (coordenar com outros agents)

## Dependências / risco em paralelo
- **Baixo risco** de conflito com Home/Feedback se o agent não tocar em `page.tsx` home nem em routers de products.
- Feedback precisará de **login** depois — fora deste plano; registrar como follow-up.

## Definição de pronto
Pessoas conseguem criar conta em `/auth/sign-up`, ver erro em alert vermelho ou ir para `/auth/sign-up/success`, com registro em `accounts` e senha hasheada.

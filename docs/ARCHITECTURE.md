# Arquitetura do Projeto

## Front-End
- Next.js: Framework para criação e gestão de interfaces
- React.js: Biblioteca para criação e componentização de interfaces
- Biome: Validação/formatação/correção de código (lint)
- TailwindCSS: Estilização
- Date-FNS: Manipulação de data/hora
- Shadcn: Componentização base (design system)
- React Query: Criação e gestão de queries para ler dados da API e mutations para alterar dados.

## Back-End
Vamos utilizar as seguintes bibliotecas principais:
- TypeScript: Linguagem principalmente de desenvolvimento com tipagem
- Next.js: Framework para criação APIs
- bcrypt (npm, https://www.npmjs.com/package/bcrypt): geração de salt + hash de senha usando bcrypt com saltRounds/cost definido no projeto (ex.: 10–12, ajustar por ambiente). Não usar crypto nativo do Node.
- Mastra.ai: Criação e customização de agentes internos
- tRPC: gestão de endpoints

## Banco de dados
Supabase: PostgreSQL

## Infraestrutura
Vercel: Hospedar tanto o servidor (API) quanto cliente (SPA)

## Automação
n8n: Criação de fluxos automatizados

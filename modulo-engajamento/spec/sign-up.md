# Sign-up

## Escopo
Front-End, Back-End, Banco de Dados

## Contexto
Precisamoplementar um fluxo de criação de contas na plataform, as pessoas precisarão fornecer:
- Primeiro nome
- Sobrenome
- Email
- Senha
- Confirmação de senha

## Requisitos funcionais
1. Precisamos adicionar validação no formulário na camam de cliente
    1.1. caso o formulário esteja válido podemos enviar a requisição para a API
2. Os campos de nome e sobrenome devem ser separados
3. Precisamos criar uma nova conta no banco de dados na tabela de `accounts`
    3.1. `id`: nanoid (gerado com `nanois` na camada de API)
    3.2. `first_name`: text
    3.3. `last_name`: text
    3.4. `created_at`: timestamp
    3.5. `updated_at`: timestamp
    3.6. `active`: boolean
    3.7. `email`: text
    3.8. `password`: text (hashed)
    3.98. `salt`: text (hashed)
4. A requisição deve ser um `POST` para `/api/v1/sign-up` e receber os dados como JSON no `body`.
5. Caso tudo dê certo retornar `201` ou erros de acordo com a validação:
    5.1. `400`: Má formatação de dados

## Requisitos não funcionais 
- Segurança: precisamos salvar as senhas do forma segura no banco de dados
  - Precisamos receber os dados do cliente de forma segura usando HTTPS (para previnir network sniff)
- UI/UX: Boa experiência de uso através de uma interface bonita, elegante, moderna 
- Performace: O processo de criação de conta precisa ser rápido

## Você deve
- Criar a base do projeto com um endpoint inicial para criação de conta
- Criar a base do projeto com uma página inicial para a interface de criação de conta
- Configurar as bibliotecas base
- 

## Você não deve 
- Implementar qualquer outra funcionalidade que não esteja relacionada com sign-up (criação de contas)
- Não vamos realizar nenhuma envio de email no momento, apenas processar a requisição, salvar no banco de dados e retornar um sucesso

# Tecnologias (Stack)
React.js, Next.js, React-Hook-Form, Shandcn, Tailwind, Supabase, TRPC, Bun.js

## Critérios de aceitação
- Temos uma página para criar a nova conta em `/auth/sign-up`
- A página contém um formulário com validação
- A plataforma consegue se comunicar com a API para enviar os dados e receber uma resposta
- Estamos informando possíveis erros:
 - Mostrar um alert em vermelho no formulário
- Estamos informando o sucesso de criação da conta:
 - Navegador para `/auth/sign-up/success`

## Resultado
Pessoas conseguem criar uma nova conta na plataforma
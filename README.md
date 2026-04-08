# Sistema Escolar

Sistema web escolar desenvolvido com **Next.js 16**, **React 19**, **TypeScript** e **Tailwind CSS 4**. Permite que alunos façam login, consultem notas, visualizem professores e acompanhem o calendário de aulas.

## Funcionalidades

### Login do Aluno
- O aluno informa sua **matrícula** (6 dígitos numéricos) e seu **nome** para acessar o sistema.
- Validações são feitas antes do login: a matrícula precisa ter exatamente 6 números e o nome não pode estar vazio.

### Painel do Aluno
Após o login, o aluno acessa um painel com menu lateral (sidebar) contendo três seções:

#### Notas
- O aluno pode **lançar notas** informando a matéria e um valor de 0 a 10.
- As notas são exibidas em uma tabela com o status automático:
  - **Aprovado** (nota >= 7)
  - **Reprovado** (nota < 7)

#### Professores
- Lista dos professores disponíveis com seus respectivos nomes e matérias:
  - Prof. Ana Silva — Matemática
  - Prof. Carlos Lima — Português
  - Prof. Beatriz Souza — História
  - Prof. Diego Rocha — Física

#### Calendário de Aulas
- Grade semanal com os horários das aulas de segunda a sexta-feira.

### Logout
- O aluno pode sair do sistema a qualquer momento pelo botão "Sair" no menu lateral.

## Tecnologias Utilizadas

- [Next.js 16](https://nextjs.org/) — Framework React para aplicações web
- [React 19](https://react.dev/) — Biblioteca para interfaces de usuário
- [TypeScript](https://www.typescriptlang.org/) — Tipagem estática para JavaScript
- [Tailwind CSS 4](https://tailwindcss.com/) — Framework CSS utilitário

## Como Rodar o Projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- npm (incluso com o Node.js)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/tiagostnz/sistema-escolar.git

# Entre na pasta do projeto
cd sistema-escolar

# Instale as dependências
npm install
```

### Executando

```bash
# Modo de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

### Outros Comandos

```bash
# Gerar build de produção
npm run build

# Rodar build de produção
npm start

# Verificar erros de código
npm run lint
```

## Estrutura do Projeto

```
sistema-escolar/
├── app/
│   ├── favicon.ico        # Ícone da aba do navegador
│   ├── globals.css        # Estilos globais (Tailwind CSS)
│   ├── layout.tsx         # Layout principal da aplicação
│   └── page.tsx           # Página principal (login + painel)
├── public/                # Arquivos estáticos
├── next.config.ts         # Configuração do Next.js
├── package.json           # Dependências e scripts
├── tsconfig.json          # Configuração do TypeScript
└── postcss.config.mjs     # Configuração do PostCSS
```

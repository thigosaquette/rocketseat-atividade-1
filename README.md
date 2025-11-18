# API de Gerenciamento de Tarefas

API REST desenvolvida em Node.js para gerenciamento de tarefas, implementando operações CRUD completas.

## 🚀 Funcionalidades

- ✅ Criar tarefas (POST /tasks)
- ✅ Listar tarefas com busca (GET /tasks)
- ✅ Atualizar tarefas (PUT /tasks/:id)
- ✅ Deletar tarefas (DELETE /tasks/:id)
- ✅ Marcar tarefas como completa/pendente (PATCH /tasks/:id/complete)
- ✅ Importação de tarefas via CSV

## 📋 Estrutura de uma Tarefa

```json
{
  "id": 1,
  "title": "Título da tarefa",
  "description": "Descrição da tarefa",
  "completed_at": null,
  "created_at": "2025-01-27T10:00:00.000Z",
  "updated_at": "2025-01-27T10:00:00.000Z"
}
```

## 📁 Estrutura do Projeto

```
rocketseat-atividade-1/
├── src/
│   ├── server.js          # Servidor HTTP principal com todas as rotas
│   └── import-csv.js      # Script para importar tarefas do CSV
├── tasks.csv              # Arquivo CSV de exemplo para importação
├── package.json           # Configuração do projeto e dependências
└── README.md              # Documentação
```

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone https://github.com/thigosaquette/rocketseat-atividade-1.git
cd rocketseat-atividade-1
```

2. Instale as dependências:
```bash
npm install
```

## 🎯 Como Usar

### Iniciar o servidor

```bash
npm start
# ou
npm run dev
```

O servidor estará rodando em `http://localhost:3333`

### Importar tarefas do CSV

1. Certifique-se de que o servidor está rodando
2. Execute o script de importação:

```bash
npm run import
```

O script irá ler o arquivo `tasks.csv` e criar as tarefas via API.

## 📡 Rotas da API

### POST /tasks
Cria uma nova tarefa.

**Request Body:**
```json
{
  "title": "Minha tarefa",
  "description": "Descrição da minha tarefa"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "title": "Minha tarefa",
  "description": "Descrição da minha tarefa",
  "completed_at": null,
  "created_at": "2025-01-27T10:00:00.000Z",
  "updated_at": "2025-01-27T10:00:00.000Z"
}
```

### GET /tasks
Lista todas as tarefas. Suporta busca opcional por `title` e `description`.

**Query Parameters:**
- `search` (opcional): Busca tarefas que contenham o termo no título ou descrição

**Exemplo:**
```
GET /tasks?search=Task 01
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "title": "Task 01",
    "description": "Descrição da Task 01",
    "completed_at": null,
    "created_at": "2025-01-27T10:00:00.000Z",
    "updated_at": "2025-01-27T10:00:00.000Z"
  }
]
```

### PUT /tasks/:id
Atualiza uma tarefa existente.

**Request Body:**
```json
{
  "title": "Título atualizado",
  "description": "Descrição atualizada"
}
```

**Response:** `200 OK` (tarefa atualizada) ou `404 Not Found` (tarefa não encontrada)

### DELETE /tasks/:id
Remove uma tarefa.

**Response:** `204 No Content` (sucesso) ou `404 Not Found` (tarefa não encontrada)

### PATCH /tasks/:id/complete
Alterna o status de uma tarefa entre completa e pendente.

**Response:** `200 OK` (tarefa atualizada) ou `404 Not Found` (tarefa não encontrada)

## 📝 Formato do CSV

O arquivo `tasks.csv` deve seguir o formato:

```csv
title,description
Task 01,Descrição da Task 01
Task 02,Descrição da Task 02
Task 03,Descrição da Task 03
```

## 🔍 Validações Implementadas

- ✅ Validação de campos obrigatórios (`title` e `description`) nas rotas POST e PUT
- ✅ Validação de existência do `id` nas rotas PUT, DELETE e PATCH
- ✅ Mensagens de erro descritivas quando o registro não existe

## 📦 Dependências

- `csv-parse`: Biblioteca para parsing de arquivos CSV

## 🎓 Conceitos Aplicados

- CRUD completo (Create, Read, Update, Delete)
- Manipulação de arquivos CSV
- Streams e iteradores assíncronos
- Validação de dados
- Tratamento de erros
- HTTP nativo do Node.js

## 📄 Licença

ISC


import http from 'http';
import { URL } from 'url';

// Banco de dados em memória
let tasks = [];
let nextId = 1;

// Função para parse do body JSON
async function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    
    req.on('error', reject);
  });
}

// Função para enviar resposta JSON
function sendJSON(res, statusCode, data) {
  if (statusCode === 204) {
    // 204 No Content não deve ter body
    res.writeHead(statusCode);
    res.end();
  } else {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  }
}

// Função para encontrar tarefa por ID
function findTaskById(id) {
  return tasks.find(task => task.id === id);
}

// Função para validar se title e description estão presentes
function validateTaskBody(body) {
  if (!body.title || !body.description) {
    return { valid: false, message: 'Os campos title e description são obrigatórios' };
  }
  return { valid: true };
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  const parsedUrl = new URL(url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;
  const searchParams = parsedUrl.searchParams;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  try {
    // POST /tasks - Criar nova tarefa
    if (method === 'POST' && pathname === '/tasks') {
      const body = await parseJSONBody(req);
      
      const validation = validateTaskBody(body);
      if (!validation.valid) {
        return sendJSON(res, 400, { error: validation.message });
      }

      const now = new Date().toISOString();
      const task = {
        id: nextId++,
        title: body.title,
        description: body.description,
        completed_at: null,
        created_at: now,
        updated_at: now
      };

      tasks.push(task);
      return sendJSON(res, 201, task);
    }

    // GET /tasks - Listar todas as tarefas (com busca opcional)
    if (method === 'GET' && pathname === '/tasks') {
      const search = searchParams.get('search');
      
      let filteredTasks = tasks;
      
      if (search) {
        const searchLower = search.toLowerCase();
        filteredTasks = tasks.filter(task => 
          task.title.toLowerCase().includes(searchLower) ||
          task.description.toLowerCase().includes(searchLower)
        );
      }

      return sendJSON(res, 200, filteredTasks);
    }

    // PUT /tasks/:id - Atualizar tarefa
    if (method === 'PUT' && pathname.startsWith('/tasks/')) {
      const id = parseInt(pathname.split('/')[2]);
      
      const task = findTaskById(id);
      if (!task) {
        return sendJSON(res, 404, { error: 'Tarefa não encontrada' });
      }

      const body = await parseJSONBody(req);
      
      const validation = validateTaskBody(body);
      if (!validation.valid) {
        return sendJSON(res, 400, { error: validation.message });
      }

      task.title = body.title;
      task.description = body.description;
      task.updated_at = new Date().toISOString();

      return sendJSON(res, 200, task);
    }

    // DELETE /tasks/:id - Remover tarefa
    if (method === 'DELETE' && pathname.startsWith('/tasks/')) {
      const id = parseInt(pathname.split('/')[2]);
      
      const taskIndex = tasks.findIndex(task => task.id === id);
      if (taskIndex === -1) {
        return sendJSON(res, 404, { error: 'Tarefa não encontrada' });
      }

      tasks.splice(taskIndex, 1);
      return sendJSON(res, 204, null);
    }

    // PATCH /tasks/:id/complete - Marcar tarefa como completa/pendente
    if (method === 'PATCH' && pathname.includes('/tasks/') && pathname.endsWith('/complete')) {
      const id = parseInt(pathname.split('/')[2]);
      
      const task = findTaskById(id);
      if (!task) {
        return sendJSON(res, 404, { error: 'Tarefa não encontrada' });
      }

      // Alterna entre completa e pendente
      task.completed_at = task.completed_at ? null : new Date().toISOString();
      task.updated_at = new Date().toISOString();

      return sendJSON(res, 200, task);
    }

    // Rota não encontrada
    sendJSON(res, 404, { error: 'Rota não encontrada' });

  } catch (error) {
    console.error('Erro no servidor:', error);
    sendJSON(res, 500, { error: 'Erro interno do servidor' });
  }
});

const PORT = 3333;

server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});


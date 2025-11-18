import { parse } from 'csv-parse';
import { createReadStream } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import http from 'http';

// Obtém o diretório do arquivo atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Caminho do CSV relativo à raiz do projeto
const CSV_FILE = join(__dirname, '..', 'tasks.csv');

// Função para fazer requisição POST
function createTask(title, description) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ title, description });
    
    const options = {
      hostname: 'localhost',
      port: 3333,
      path: '/tasks',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, async (res) => {
      const buffers = [];

      // Usa o iterador async, similar ao exemplo da aula
      for await (const chunk of res) {
        buffers.push(chunk);
      }

      const fullStreamContent = Buffer.concat(buffers).toString();

      if (res.statusCode >= 200 && res.statusCode < 300) {
        resolve(JSON.parse(fullStreamContent));
      } else {
        reject(new Error(`Erro ao criar tarefa: ${res.statusCode} - ${fullStreamContent}`));
      }
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

// Função principal de importação
async function importCSV() {
  try {
    const fileStream = createReadStream(CSV_FILE);
    
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    let importedCount = 0;
    let isFirstLine = true;

    // Usa o iterador async do csv-parse, similar ao exemplo da aula
    // fileStream.pipe(parser) cria uma stream transformada
    for await (const record of fileStream.pipe(parser)) {
      // Pula a primeira linha (cabeçalho)
      if (isFirstLine) {
        isFirstLine = false;
        continue;
      }

      const { title, description } = record;
      
      if (title && description) {
        try {
          await createTask(title, description);
          importedCount++;
          console.log(`✓ Tarefa importada: ${title}`);
        } catch (error) {
          console.error(`✗ Erro ao importar tarefa "${title}":`, error.message);
        }
      }
    }

    console.log(`\n✅ Importação concluída! ${importedCount} tarefa(s) importada(s).`);

  } catch (error) {
    console.error('Erro ao importar CSV:', error.message);
    process.exit(1);
  }
}

// Verifica se o servidor está rodando antes de importar
console.log('🔄 Iniciando importação do CSV...\n');
importCSV();


// Task-2: Simple Backend API using Node.js built‑in http module
// Provides endpoints: GET /api/hello, POST /api/echo, GET /api/items, POST /api/items, PUT /api/items/:id, DELETE /api/items/:id
// Data is stored in memory for demonstration purposes.

const http = require('http');
const url = require('url');
let items = [];
let nextId = 1;

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(payload);
}

function notFound(res) {
  sendJson(res, 404, { error: 'Not Found' });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
    });
    req.on('error', err => reject(err));
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Basic health check
  if (pathname === '/' && method === 'GET') {
    return sendJson(res, 200, { message: 'Task‑2 API running' });
  }

  // Example hello endpoint
  if (pathname === '/api/hello' && method === 'GET') {
    return sendJson(res, 200, { greeting: 'Hello from Decode Labs API' });
  }

  // Echo endpoint – returns posted JSON
  if (pathname === '/api/echo' && method === 'POST') {
    try {
      const data = await parseBody(req);
      return sendJson(res, 200, { echo: data });
    } catch (e) {
      return sendJson(res, 400, { error: 'Invalid JSON' });
    }
  }

  // Items collection
  if (pathname === '/api/items') {
    if (method === 'GET') {
      return sendJson(res, 200, items);
    }
    if (method === 'POST') {
      try {
        const data = await parseBody(req);
        const newItem = { id: nextId++, ...data };
        items.push(newItem);
        return sendJson(res, 201, newItem);
      } catch (e) {
        return sendJson(res, 400, { error: 'Invalid JSON' });
      }
    }
  }

  // Item by id routes
  const idMatch = pathname.match(/^\/api\/items\/(\d+)$/);
  if (idMatch) {
    const id = parseInt(idMatch[1], 10);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return notFound(res);

    if (method === 'GET') {
      return sendJson(res, 200, items[idx]);
    }
    if (method === 'PUT') {
      try {
        const data = await parseBody(req);
        items[idx] = { id, ...data };
        return sendJson(res, 200, items[idx]);
      } catch (e) {
        return sendJson(res, 400, { error: 'Invalid JSON' });
      }
    }
    if (method === 'DELETE') {
      items.splice(idx, 1);
      return sendJson(res, 204, null);
    }
  }

  // Fallback
  notFound(res);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Task‑2 API listening on http://localhost:${PORT}`);
});

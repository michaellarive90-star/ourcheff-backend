const http = require('http');
const url = require('url');

let recipes = [];
let menus = [];
let recipeIdCounter = 1;
let menuIdCounter = 1;

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req, cb) {
  let body = '';
  req.on('data', chunk => {
    body += chunk;
  });
  req.on('end', () => {
    try {
      cb(JSON.parse(body || '{}'));
    } catch (err) {
      cb({});
    }
  });
}

const server = http.createServer((req, res) => {
  const { pathname } = url.parse(req.url);
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.writeHead(200);
    return res.end();
  }
  if (pathname === '/' && req.method === 'GET') {
    return sendJson(res, 200, { message: 'OurCheff API running' });
  }
  if (pathname === '/recipes') {
    if (req.method === 'GET') {
      return sendJson(res, 200, recipes);
    }
    if (req.method === 'POST') {
      return parseBody(req, data => {
        const newRecipe = { id: recipeIdCounter++, ...data };
        recipes.push(newRecipe);
        sendJson(res, 201, newRecipe);
      });
    }
  }
  if (/^\/recipes\/\d+$/.test(pathname)) {
    const id = parseInt(pathname.split('/')[2], 10);
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return sendJson(res, 404, { error: 'Not found' });
    if (req.method === 'GET') return sendJson(res, 200, recipe);
    if (req.method === 'PUT') {
      return parseBody(req, data => {
        Object.assign(recipe, data);
        sendJson(res, 200, recipe);
      });
    }
    if (req.method === 'DELETE') {
      recipes = recipes.filter(r => r.id !== id);
      return sendJson(res, 200, { message: 'Deleted' });
    }
  }
  if (pathname === '/menus') {
    if (req.method === 'GET') {
      return sendJson(res, 200, menus);
    }
    if (req.method === 'POST') {
      return parseBody(req, data => {
        const newMenu = { id: menuIdCounter++, ...data };
        menus.push(newMenu);
        sendJson(res, 201, newMenu);
      });
    }
  }
  if (/^\/menus\/\d+$/.test(pathname)) {
    const id = parseInt(pathname.split('/')[2], 10);
    const menu = menus.find(m => m.id === id);
    if (!menu) return sendJson(res, 404, { error: 'Not found' });
    if (req.method === 'GET') return sendJson(res, 200, menu);
    if (req.method === 'PUT') {
      return parseBody(req, data => {
        Object.assign(menu, data);
        sendJson(res, 200, menu);
      });
    }
    if (req.method === 'DELETE') {
      menus = menus.filter(m => m.id !== id);
      return sendJson(res, 200, { message: 'Deleted' });
    }
  }
  if (/^\/menus\/\d+\/grocery$/.test(pathname)) {
    return sendJson(res, 200, []);
  }
  sendJson(res, 404, { error: 'Not found' });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log('Server running on port', port);
});

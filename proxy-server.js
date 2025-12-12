/**
 * Proxy Server para desarrollo local
 * Este servidor actúa como intermediario para evitar problemas de CORS
 * 
 * Uso:
 * 1. Instala Node.js si no lo tienes
 * 2. Ejecuta: node proxy-server.js
 * 3. Cambia la baseURL en siteApp.js a: 'http://localhost:3000'
 */

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3000;
const TARGET_HOST = 'https://sandos.cl';

// Crear servidor proxy
const server = http.createServer((req, res) => {
  // Configurar CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Parsear la URL de la petición
  const targetUrl = TARGET_HOST + req.url;
  const parsedUrl = url.parse(targetUrl);

  // Determinar el módulo HTTP a usar (http o https)
  const httpModule = parsedUrl.protocol === 'https:' ? https : http;

  console.log(`[PROXY] ${req.method} ${req.url} -> ${targetUrl}`);

  // Opciones para la petición al servidor destino
  const options = {
    hostname: parsedUrl.hostname,
    port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
    path: parsedUrl.path,
    method: req.method,
    headers: {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'Accept': req.headers['accept'] || 'application/json, text/plain, */*',
      'User-Agent': req.headers['user-agent'] || 'Mozilla/5.0',
      'Host': parsedUrl.hostname
    }
  };

  // Realizar la petición al servidor destino
  const proxyReq = httpModule.request(options, (proxyRes) => {
    // Copiar headers de respuesta pero agregar CORS
    const responseHeaders = {
      ...proxyRes.headers,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept'
    };
    
    res.writeHead(proxyRes.statusCode, responseHeaders);
    
    // Pipe de datos
    proxyRes.pipe(res);
  });

  // Manejar errores
  proxyReq.on('error', (error) => {
    console.error(`[PROXY ERROR] ${error.message}`);
    res.writeHead(500, { 
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(`Proxy Error: ${error.message}`);
  });

  // Manejar el body de la petición
  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    if (body) {
      proxyReq.write(body);
    }
    proxyReq.end();
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`\n🚀 Proxy Server iniciado en http://localhost:${PORT}`);
  console.log(`📡 Redirigiendo peticiones a: ${TARGET_HOST}`);
  console.log(`\n💡 Para usar el proxy, cambia la baseURL en siteApp.js a: 'http://localhost:${PORT}'\n`);
});


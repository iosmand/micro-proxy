const util = require('util');
util._extend = Object.assign;
const http = require('http');
const httpProxy = require('http-proxy');

const AUTH_TOKEN = process.env.AUTH_TOKEN;
if (!AUTH_TOKEN) {
  console.error('AUTH_TOKEN is required');
  process.exit(1);
}
const TARGET_URL = process.env.TARGET_URL;
const LISTEN_PORT = process.env.LISTEN_PORT;
const LISTEN_IP = process.env.LISTEN_IP;

const proxy = httpProxy.createProxyServer({});

proxy.on('error', function (err, req, res) {
  console.error('Proxy error occurred');
  if (res) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({error: 'Internal server error'}));
  }
});

const server = http.createServer(function(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  
  if (AUTH_TOKEN && (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ') || req.headers.authorization !== `Bearer ${AUTH_TOKEN}`)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid or missing authorization token' }));
    return;
  }
  
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const token = (() => {
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) {
      const t = auth.slice(7);
      return t.length > 20 ? t.slice(0, 20) + '...' : t;
    }
    return 'no-token';
  })();
  console.log(`${timestamp} - ${ip} - ${req.method} - ${token}`);
  
  proxy.web(req, res, { target: TARGET_URL });
});

server.listen(LISTEN_PORT, LISTEN_IP, () => {
  console.log(`Proxy bridge established. Listening on http://${LISTEN_IP}:${LISTEN_PORT}.`);
});
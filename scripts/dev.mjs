import http from 'node:http';
import { createServer } from 'vite';
import consultant from '../api/consultant.js';
import contact from '../api/contact.js';
import lead from '../api/consultant-lead.js';
import consultantVoice from '../api/consultant-voice.js';
import consultantChat from '../api/consultant-chat.js';
import owner from '../api/owner.js';
let vite;
const server = http.createServer(async (req, res) => {
  const route = req.url?.split('?')[0];
  const handler = route === '/api/owner' ? owner : route === '/api/consultant' ? consultant : route === '/api/consultant-chat' ? consultantChat : route === '/api/consultant-voice' ? consultantVoice : route === '/api/contact' ? contact : route === '/api/consultant-lead' ? lead : null;
  if (!handler) {
    if (route?.startsWith('/api/')) { res.writeHead(404, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: 'API endpoint not found.' })); return; }
    return vite.middlewares(req, res);
  }
  let bytes = 0; const chunks = [];
  try {
    for await (const chunk of req) {
      bytes += chunk.length;
      const maxBytes = route === '/api/consultant-lead' ? 65000 : route === '/api/consultant-voice' ? 3000000 : 20000;
      if (bytes > maxBytes) { res.writeHead(413, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: 'Request is too large.' })); return; }
      chunks.push(chunk);
    }
    req.body = Buffer.concat(chunks).toString('utf8');
    res.status = code => { res.statusCode = code; return res; };
    res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };
    await handler(req, res);
  } catch { if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: 'Request failed.' })); }
});
vite = await createServer({
  server: {
    middlewareMode: true,
    hmr: { server },
  },
  appType: 'spa',
});
const portArgument = process.argv.indexOf('--port');
const port = portArgument === -1 ? 5173 : Number(process.argv[portArgument + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Provide a valid port between 1 and 65535.');
}
server.once('error', async error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use on 127.0.0.1. Choose another port with --port <port>.`);
  } else {
    console.error(`Unable to start the local server on 127.0.0.1:${port}: ${error.message}`);
  }
  await vite.close();
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`VNS frontend + API: http://localhost:${port}`);
});

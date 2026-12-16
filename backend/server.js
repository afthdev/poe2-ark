import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequestHandler } from './lib/app.js';

const __filename = fileURLToPath(import.meta.url);

export function createAppServer(options = {}) {
  const host = options.host || process.env.HOST || '127.0.0.1';
  if (host === '0.0.0.0') {
    throw new Error('Refusing to bind server to 0.0.0.0; bind strictly to 127.0.0.1 or localhost.');
  }

  const { handler, store } = createRequestHandler(options);
  const server = http.createServer(handler);
  return { server, host, store };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const port = Number(process.env.PORT || 4178);
  const { server, host } = createAppServer();
  server.listen(port, host, () => {
    console.log(`[poe2-ark-bff] Listening securely on http://${host}:${port}`);
  });
}

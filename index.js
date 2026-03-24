const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { program } = require('commander');
const superagent = require('superagent');

// CLI arguments
program
  .requiredOption('-h, --host <host>', 'server host address')
  .requiredOption('-p, --port <port>', 'server port')
  .requiredOption('-c, --cache <path>', 'path to cache directory');

program.parse(process.argv);

const options = program.opts();
const HOST = options.host;
const PORT = options.port;
const CACHE_DIR = options.cache;

// Create cache directory if it doesn't exist
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  console.log(`Cache directory created: ${CACHE_DIR}`);
}

function getCacheFilePath(code) {
  return path.join(CACHE_DIR, `${code}.jpg`);
}

const server = http.createServer(async (req, res) => {
  // Extract HTTP status code from URL path (e.g. /200 -> 200)
  const urlPath = req.url;
  const code = urlPath.replace('/', '').split('?')[0];

  if (!code) {
    res.writeHead(400);
    res.end('Bad Request: no status code provided');
    return;
  }

  const cacheFile = getCacheFilePath(code);
  const method = req.method;

  if (method === 'GET') {
    // Try to read from cache
    try {
      const data = await fs.promises.readFile(cacheFile);
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      res.end(data);
    } catch (err) {
      // Not in cache — fetch from http.cat
      try {
        const response = await superagent
          .get(`https://http.cat/${code}`)
          .buffer(true)
          .parse(superagent.parse['application/octet-stream']);

        const imageBuffer = response.body;

        // Save to cache
        await fs.promises.writeFile(cacheFile, imageBuffer);

        res.writeHead(200, { 'Content-Type': 'image/jpeg' });
        res.end(imageBuffer);
      } catch (fetchErr) {
        res.writeHead(404);
        res.end('Not Found');
      }
    }

  } else if (method === 'PUT') {
    // Read body and write to cache
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', async () => {
      const body = Buffer.concat(chunks);
      try {
        await fs.promises.writeFile(cacheFile, body);
        res.writeHead(201, { 'Content-Type': 'image/jpeg' });
        res.end('Created');
      } catch (err) {
        res.writeHead(500);
        res.end('Internal Server Error');
      }
    });

  } else if (method === 'DELETE') {
    try {
      await fs.promises.unlink(cacheFile);
      res.writeHead(200);
      res.end('OK');
    } catch (err) {
      res.writeHead(404);
      res.end('Not Found');
    }

  } else {
    res.writeHead(405);
    res.end('Method Not Allowed');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Proxy server running at http://${HOST}:${PORT}`);
  console.log(`Cache directory: ${CACHE_DIR}`);
});

const http = require('node:http');
const fs = require('node:fs');
const { program } = require('commander');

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
  console.log('Cache directory created: ' + CACHE_DIR);
}

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Proxy server is running');
});

server.listen(PORT, HOST, () => {
  console.log('Proxy server running at http://' + HOST + ':' + PORT);
  console.log('Cache directory: ' + CACHE_DIR);
});

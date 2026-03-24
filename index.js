const { program } = require('commander');

program
  .requiredOption('-h, --host <host>', 'server host address')
  .requiredOption('-p, --port <port>', 'server port')
  .requiredOption('-c, --cache <path>', 'path to cache directory');

program.parse(process.argv);

const options = program.opts();
console.log('Host:', options.host);
console.log('Port:', options.port);
console.log('Cache:', options.cache);

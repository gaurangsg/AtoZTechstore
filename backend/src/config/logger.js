const pino = require('pino');
const { environment } = require('./environment');

const logger = pino({ level: environment.logLevel });

module.exports = { logger };

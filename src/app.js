import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import router from './router.js';
import { loadConfig } from './config.js';
import { logger } from './logger.js';

const app = express();
const { port } = loadConfig();

// Middleware
app.use(helmet()); // security headers
app.use(express.json({ limit: '1mb' })); // body parser
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

// Routes
app.use('/', router);

// Global error handler
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.stack}`);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(port, () => {
  logger.info(`MarkBlog server listening on http://localhost:${port}`);
});

export default app; // for testing
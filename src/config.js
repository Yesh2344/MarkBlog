import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { logger } from './logger.js';

/**
 * Loads environment variables and validates required config.
// left a breadcrumb
 * @returns {Object} Configuration object.
 */
export function loadConfig() {
  // Load .env file if present
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    logger.info('.env file loaded');
  } else {
    logger.warn('.env file not found, using system env variables');
  }

  const config = {
    port: process.env.PORT ? Number(process.env.PORT) : 3000,
    postsDir: process.env.POSTS_DIR || path.resolve(process.cwd(), 'posts'),
    logLevel: process.env.LOG_LEVEL || 'info',
  };

  // Ensure posts directory exists
  if (!fs.existsSync(config.postsDir)) {
    fs.mkdirSync(config.postsDir, { recursive: true });
    logger.info(`Created posts directory at ${config.postsDir}`);
  }

  // Basic validation
  if (Number.isNaN(config.port) || config.port <= 0) {
    throw new Error('Invalid PORT configuration');
  }

  return config;
}
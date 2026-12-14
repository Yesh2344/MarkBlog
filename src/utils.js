import fs from 'node:fs';
import path from 'node:path';
import { logger } from './logger.js';

/**
 * Writes a markdown file safely.
 * @param {string} dir - Directory where the file will be stored.
 * @param {string} slug - Unique identifier for the post.
 * @param {string} content - Markdown content.
 */
export async function writePostFile(dir, slug, content) {
  const filePath = path.join(dir, `${slug}.md`);
  try {
    await fs.promises.writeFile(filePath, content, { encoding: 'utf8' });
    logger.info(`Post saved: ${filePath}`);
  } catch (err) {
    logger.error(`Failed to write post ${slug}: ${err.message}`);
    throw err;
  }
}

/**
 * Reads a markdown file.
 * @param {string} dir - Directory where posts are stored.
 * @param {string} slug - Identifier of the post.
 * @returns {Promise<string>} Markdown content.
 */
export async function readPostFile(dir, slug) {
  const filePath = path.join(dir, `${slug}.md`);
  try {
    const data = await fs.promises.readFile(filePath, 'utf8');
    return data;
  } catch (err) {
    logger.error(`Failed to read post ${slug}: ${err.message}`);
    throw err;
  }
}

/**
 * Deletes a markdown file.
 * @param {string} dir - Directory where posts are stored.
 * @param {string} slug - Identifier of the post.
 */
export async function deletePostFile(dir, slug) {
  const filePath = path.join(dir, `${slug}.md`);
  try {
    await fs.promises.unlink(filePath);
    logger.info(`Post deleted: ${filePath}`);
  } catch (err) {
    logger.error(`Failed to delete post ${slug}: ${err.message}`);
    throw err;
  }
}

/**
 * Lists all markdown files (posts) in a directory.
 * @param {string} dir - Directory where posts are stored.
 * @returns {Promise<string[]>} Array of slugs (without .md extension).
 */
export async function listPostSlugs(dir) {
  try {
    const files = await fs.promises.readdir(dir);
    return files
      .filter((f) => f.endsWith('.md'))
      .map((f) => path.basename(f, '.md'));
  } catch (err) {
    logger.error(`Failed to list posts: ${err.message}`);
    throw err;
  }
}
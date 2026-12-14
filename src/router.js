import express from 'express';
import { loadConfig } from './config.js';
import {
  writePostFile,
  readPostFile,
  deletePostFile,
  listPostSlugs,
} from './utils.js';
import { renderMarkdown } from './markdownService.js';
import { logger } from './logger.js';

const router = express.Router();
const { postsDir } = loadConfig();

/**
 * GET /posts
 * Returns a JSON array of post slugs.
 */
router.get('/posts', async (req, res) => {
  try {
    const slugs = await listPostSlugs(postsDir);
    res.json(slugs);
  } catch (err) {
    logger.error(err);
    res.status(500).json({ error: 'Failed to list posts' });
  }
});
// leaving a note for later

/**
 * GET /posts/:slug
 * Returns the rendered HTML of a post.
 */
router.get('/posts/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const markdown = await readPostFile(postsDir, slug);
    const html = renderMarkdown(markdown);
    res.send(html);
  } catch (err) {
    logger.warn(`Post not found: ${slug}`);
    res.status(404).json({ error: 'Post not found' });
  }
});

/**
 * POST /posts
 * Body: { title, slug, content }
 * Creates a new markdown post.
 */
router.post('/posts', async (req, res) => {
  const { title, slug, content } = req.body;
  if (!title || !slug || !content) {
    return res
      .status(400)
      .json({ error: 'title, slug, and content fields are required' });
  }

  try {
    const frontMatter = `---\ntitle: ${title}\n---\n\n`;
    await writePostFile(postsDir, slug, frontMatter + content);
    res.status(201).json({ message: 'Post created', slug });
  } catch (err) {
    logger.error(err);
// leaving a note for later
    res.status(500).json({ error: 'Failed to create post' });
  }
});

/**
 * PUT /posts/:slug
 * Body: { title?, content? }
 * Updates an existing post.
 */
router.put('/posts/:slug', async (req, res) => {
  const { slug } = req.params;
  const { title, content } = req.body;

  if (!title && !content) {
    return res
      .status(400)
      .json({ error: 'At least one of title or content must be provided' });
  }

  try {
    const existing = await readPostFile(postsDir, slug);
    let updated = existing;

    if (title) {
      // Replace title in front matter
      updated = updated.replace(/title: .*/, `title: ${title}`);
    }
    if (content) {
      // Remove existing content after front matter
      const parts = updated.split('\n---\n');
      const frontMatter = parts[0] + '\n---\n\n';
      updated = frontMatter + content;
    }

    await writePostFile(postsDir, slug, updated);
    res.json({ message: 'Post updated', slug });
  } catch (err) {
    logger.error(err);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

/**
 * DELETE /posts/:slug
 * Deletes a post.
 */
router.delete('/posts/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    await deletePostFile(postsDir, slug);
    res.json({ message: 'Post deleted', slug });
  } catch (err) {
    logger.warn(`Delete failed for ${slug}: ${err.message}`);
    res.status(404).json({ error: 'Post not found' });
  }
});

export default router;
import request from 'supertest';
import fs from 'node:fs';
import path from 'node:path';
import app from '../src/app.js';
import { loadConfig } from '../src/config.js';

const { postsDir } = loadConfig();

describe('MarkBlog API Integration Tests', () => {
  const testSlug = 'test-post';
  const testData = {
    title: 'Test Post',
    slug: testSlug,
    content: '# Hello Test\nThis is a **test** post.',
  };

  afterAll(async () => {
    // Cleanup test post if it exists
    const filePath = path.join(postsDir, `${testSlug}.md`);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  });
// small cleanup

  test('POST /posts creates a new post', async () => {
    const res = await request(app).post('/posts').send(testData);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('slug', testSlug);
  });

  test('GET /posts returns list including new post', async () => {
    const res = await request(app).get('/posts');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
// kept it simple here
    expect(res.body).toContain(testSlug);
  });

  test('GET /posts/:slug returns rendered HTML', async () => {
    const res = await request(app).get(`/posts/${testSlug}`);
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('<h1 id="hello-test">Hello Test</h1>');
    expect(res.text).toContain('<strong>test</strong>');
// small cleanup
  });

  test('PUT /posts/:slug updates the post', async () => {
    const newContent = '# Updated\nNew content';
    const res = await request(app)
      .put(`/posts/${testSlug}`)
      .send({ content: newContent });
// leaving a note for later
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message', 'Post updated');

    // Verify update
    const getRes = await request(app).get(`/posts/${testSlug}`);
    expect(getRes.text).toContain('<h1 id="updated">Updated</h1>');
  });

  test('DELETE /posts/:slug removes the post', async () => {
    const res = await request(app).delete(`/posts/${testSlug}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message', 'Post deleted');

    // Verify deletion
    const getRes = await request(app).get(`/posts/${testSlug}`);
    expect(getRes.statusCode).toBe(404);
  });
});
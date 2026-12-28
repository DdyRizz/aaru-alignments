process.env.WEBHOOK_SECRET = 'test-secret-that-is-at-least-32-bytes';

jest.mock('./postToPlatform', () => ({
  post: jest.fn()
}));

const request = require('supertest');
const postToPlatform = require('./postToPlatform');
const app = require('./webhook');

const authorization = `Bearer ${process.env.WEBHOOK_SECRET}`;

describe('journal webhook', () => {
  beforeEach(() => {
    postToPlatform.post.mockReset();
  });

  test('rejects requests without the bearer secret', async () => {
    const response = await request(app)
      .post('/webhook/journal')
      .send({ content: 'A journal entry', archetype: 'coding-tips' });

    expect(response.status).toBe(401);
    expect(postToPlatform.post).not.toHaveBeenCalled();
  });

  test('rejects invalid content before publishing', async () => {
    const response = await request(app)
      .post('/webhook/journal')
      .set('Authorization', authorization)
      .send({ content: '', archetype: 'coding-tips' });

    expect(response.status).toBe(400);
    expect(postToPlatform.post).not.toHaveBeenCalled();
  });

  test('reports publishing failures instead of returning success', async () => {
    postToPlatform.post.mockResolvedValue({ success: false });

    const response = await request(app)
      .post('/webhook/journal')
      .set('Authorization', authorization)
      .send({ content: 'A useful coding tip.', archetype: 'coding-tips' });

    expect(response.status).toBe(502);
    expect(response.body).toEqual({ error: 'Failed to publish content' });
  });
});

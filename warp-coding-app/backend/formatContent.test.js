const formatContent = require('./formatContent');

describe('Threads formatting', () => {
  test('formats thread content and includes its hashtags', async () => {
    const result = await formatContent.format(
      'A sufficiently detailed first sentence. A sufficiently detailed second sentence.',
      'threads',
      { hashtags: ['#coding'] }
    );

    expect(result.platform).toBe('threads');
    expect(result.text).toContain('A sufficiently detailed first sentence.');
    expect(result.text).toContain('#coding');
    expect(result.threadCount).toBe(1);
  });
});

import { describe, it, expect } from 'vitest';
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import {
  EscapeStream,
  UnescapeStream,
  createEscapeStream,
  createUnescapeStream,
  createWebEscapeStream,
  createWebUnescapeStream,
} from './stream.js';

describe('EscapeStream', () => {
  it('should escape a simple string', async () => {
    const input = 'Hello 世界';
    const chunks: string[] = [];

    await pipeline(
      Readable.from([input]),
      new EscapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('Hello \\u4E16\\u754C');
  });

  it('should handle chunked input', async () => {
    const chunks: string[] = [];

    await pipeline(
      Readable.from(['Hel', 'lo 世', '界']),
      new EscapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('Hello \\u4E16\\u754C');
  });

  it('should handle emoji in chunks', async () => {
    // Test that emoji (surrogate pairs) work correctly when in same chunk
    const input = 'A😀B';
    const chunks: string[] = [];

    await pipeline(
      Readable.from([input]),
      new EscapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('A\\uD83D\\uDE00B');
  });

  it('should handle emoji split with surrounding text', async () => {
    // Emoji is kept together in the same chunk with surrounding text split
    const chunks: string[] = [];

    await pipeline(
      Readable.from(['Hello ', '😀', ' World']),
      new EscapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('Hello \\uD83D\\uDE00 World');
  });

  it('should respect escape options', async () => {
    const input = '世';
    const chunks: string[] = [];

    await pipeline(
      Readable.from([input]),
      new EscapeStream({ escapeOptions: { format: 'unicode-es6' } }),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('\\u{4E16}');
  });
});

describe('UnescapeStream', () => {
  it('should unescape a simple string', async () => {
    const input = 'Hello \\u4E16\\u754C';
    const chunks: string[] = [];

    await pipeline(
      Readable.from([input]),
      new UnescapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('Hello 世界');
  });

  it('should handle escape sequences split across chunks', async () => {
    const chunks: string[] = [];

    // Split \u4E16 across chunks
    await pipeline(
      Readable.from(['\\u4E', '16']),
      new UnescapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('世');
  });

  it('should handle surrogate pair escapes split across chunks', async () => {
    const chunks: string[] = [];

    await pipeline(
      Readable.from(['\\uD83D', '\\uDE00']),
      new UnescapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe('😀');
  });
});

describe('createEscapeStream', () => {
  it('should create an escape stream', async () => {
    const stream = createEscapeStream();
    expect(stream).toBeInstanceOf(EscapeStream);
  });

  it('should accept options', async () => {
    const stream = createEscapeStream({
      escapeOptions: { format: 'html-hex' },
    });
    expect(stream).toBeInstanceOf(EscapeStream);
  });
});

describe('createUnescapeStream', () => {
  it('should create an unescape stream', async () => {
    const stream = createUnescapeStream();
    expect(stream).toBeInstanceOf(UnescapeStream);
  });
});

describe('Web Streams API', () => {
  describe('createWebEscapeStream', () => {
    it('should escape using Web Streams', async () => {
      const stream = createWebEscapeStream();
      const reader = new ReadableStream({
        start(controller) {
          controller.enqueue('Hello 世界');
          controller.close();
        },
      })
        .pipeThrough(stream)
        .getReader();

      const chunks: string[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      expect(chunks.join('')).toBe('Hello \\u4E16\\u754C');
    });

    it('should respect options', async () => {
      const stream = createWebEscapeStream({ format: 'unicode-es6' });
      const reader = new ReadableStream({
        start(controller) {
          controller.enqueue('世');
          controller.close();
        },
      })
        .pipeThrough(stream)
        .getReader();

      const { value } = await reader.read();
      expect(value).toBe('\\u{4E16}');
    });
  });

  describe('createWebUnescapeStream', () => {
    it('should unescape using Web Streams', async () => {
      const stream = createWebUnescapeStream();
      const reader = new ReadableStream({
        start(controller) {
          controller.enqueue('\\u4E16\\u754C');
          controller.close();
        },
      })
        .pipeThrough(stream)
        .getReader();

      const chunks: string[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      expect(chunks.join('')).toBe('世界');
    });
  });
});

describe('round-trip streaming', () => {
  it('should round-trip through escape and unescape streams', async () => {
    const original = 'Hello 世界 😀 Test';
    const chunks: string[] = [];

    await pipeline(
      Readable.from([original]),
      new EscapeStream(),
      new UnescapeStream(),
      new Writable({
        write(chunk, encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      })
    );

    expect(chunks.join('')).toBe(original);
  });
});

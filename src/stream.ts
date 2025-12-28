import { Transform, type TransformCallback, type TransformOptions } from 'node:stream';
import type { EscapeOptions, UnescapeOptions } from './types.js';
import { escape } from './escape.js';
import { unescape } from './unescape.js';

/**
 * Options for stream transformers
 */
export interface StreamTransformOptions extends TransformOptions {
  escapeOptions?: EscapeOptions;
  unescapeOptions?: UnescapeOptions;
}

/**
 * Transform stream that escapes Unicode characters
 *
 * @example
 * ```ts
 * import { createReadStream, createWriteStream } from 'fs';
 * import { EscapeStream } from 'unicode-escaper';
 *
 * createReadStream('input.txt')
 *   .pipe(new EscapeStream({ escapeOptions: { format: 'unicode-es6' } }))
 *   .pipe(createWriteStream('output.txt'));
 * ```
 */
export class EscapeStream extends Transform {
  private readonly escapeOptions: EscapeOptions;
  private buffer: string = '';

  constructor(options: StreamTransformOptions = {}) {
    const { escapeOptions, ...transformOptions } = options;
    super({
      ...transformOptions,
      decodeStrings: true,
      encoding: 'utf8',
    });
    this.escapeOptions = escapeOptions ?? {};
  }

  override _transform(chunk: Buffer | string, _encoding: BufferEncoding, callback: TransformCallback): void {
    try {
      const str = typeof chunk === 'string' ? chunk : chunk.toString('utf8');

      // Append to buffer to handle split surrogate pairs
      this.buffer += str;

      // Check if the last character might be a high surrogate
      const lastChar = this.buffer.charCodeAt(this.buffer.length - 1);
      const isHighSurrogate = lastChar >= 0xd800 && lastChar <= 0xdbff;

      if (isHighSurrogate) {
        // Keep the last character for the next chunk
        const toProcess = this.buffer.slice(0, -1);
        this.buffer = this.buffer.slice(-1);

        if (toProcess.length > 0) {
          this.push(escape(toProcess, this.escapeOptions));
        }
      } else {
        // Process the entire buffer
        this.push(escape(this.buffer, this.escapeOptions));
        this.buffer = '';
      }

      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }

  override _flush(callback: TransformCallback): void {
    try {
      if (this.buffer.length > 0) {
        this.push(escape(this.buffer, this.escapeOptions));
        this.buffer = '';
      }
      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }
}

/**
 * Transform stream that unescapes Unicode sequences
 *
 * @example
 * ```ts
 * import { createReadStream, createWriteStream } from 'fs';
 * import { UnescapeStream } from 'unicode-escaper';
 *
 * createReadStream('escaped.txt')
 *   .pipe(new UnescapeStream())
 *   .pipe(createWriteStream('output.txt'));
 * ```
 */
export class UnescapeStream extends Transform {
  private readonly unescapeOptions: UnescapeOptions;
  private buffer: string = '';
  private readonly maxLookback = 24; // Max length of escape sequence (\uXXXX\uXXXX = 12) + safety margin

  constructor(options: StreamTransformOptions = {}) {
    const { unescapeOptions, ...transformOptions } = options;
    super({
      ...transformOptions,
      decodeStrings: true,
      encoding: 'utf8',
    });
    this.unescapeOptions = unescapeOptions ?? {};
  }

  override _transform(chunk: Buffer | string, _encoding: BufferEncoding, callback: TransformCallback): void {
    try {
      const str = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      this.buffer += str;

      // Keep some characters in buffer to handle split escape sequences
      if (this.buffer.length > this.maxLookback) {
        const toProcess = this.buffer.slice(0, -this.maxLookback);
        this.buffer = this.buffer.slice(-this.maxLookback);
        this.push(unescape(toProcess, this.unescapeOptions));
      }

      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }

  override _flush(callback: TransformCallback): void {
    try {
      if (this.buffer.length > 0) {
        this.push(unescape(this.buffer, this.unescapeOptions));
        this.buffer = '';
      }
      callback();
    } catch (error) {
      callback(error instanceof Error ? error : new Error(String(error)));
    }
  }
}

/**
 * Creates an escape transform stream
 *
 * @param options - Stream and escape options
 * @returns A transform stream that escapes Unicode characters
 */
export function createEscapeStream(options: StreamTransformOptions = {}): EscapeStream {
  return new EscapeStream(options);
}

/**
 * Creates an unescape transform stream
 *
 * @param options - Stream and unescape options
 * @returns A transform stream that unescapes Unicode sequences
 */
export function createUnescapeStream(options: StreamTransformOptions = {}): UnescapeStream {
  return new UnescapeStream(options);
}

/**
 * Web Streams API support (for browsers and modern Node.js)
 */

/**
 * Creates a TransformStream for escaping (Web Streams API)
 *
 * @example
 * ```ts
 * const response = await fetch('data.txt');
 * const escaped = response.body
 *   .pipeThrough(new TextDecoderStream())
 *   .pipeThrough(createWebEscapeStream())
 *   .pipeThrough(new TextEncoderStream());
 * ```
 */
export function createWebEscapeStream(options: EscapeOptions = {}): TransformStream<string, string> {
  let buffer = '';

  return new TransformStream<string, string>({
    transform(chunk, controller) {
      buffer += chunk;

      const lastChar = buffer.charCodeAt(buffer.length - 1);
      const isHighSurrogate = lastChar >= 0xd800 && lastChar <= 0xdbff;

      if (isHighSurrogate) {
        const toProcess = buffer.slice(0, -1);
        buffer = buffer.slice(-1);

        if (toProcess.length > 0) {
          controller.enqueue(escape(toProcess, options));
        }
      } else {
        controller.enqueue(escape(buffer, options));
        buffer = '';
      }
    },
    flush(controller) {
      if (buffer.length > 0) {
        controller.enqueue(escape(buffer, options));
      }
    },
  });
}

/**
 * Creates a TransformStream for unescaping (Web Streams API)
 */
export function createWebUnescapeStream(options: UnescapeOptions = {}): TransformStream<string, string> {
  let buffer = '';
  const maxLookback = 12;

  return new TransformStream<string, string>({
    transform(chunk, controller) {
      buffer += chunk;

      if (buffer.length > maxLookback) {
        const toProcess = buffer.slice(0, -maxLookback);
        buffer = buffer.slice(-maxLookback);
        controller.enqueue(unescape(toProcess, options));
      }
    },
    flush(controller) {
      if (buffer.length > 0) {
        controller.enqueue(unescape(buffer, options));
      }
    },
  });
}

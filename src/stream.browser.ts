import type { EscapeOptions, UnescapeOptions } from './types.js';
import { escape } from './escape.js';
import { unescape } from './unescape.js';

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

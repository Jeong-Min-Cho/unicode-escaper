// Core escape functions
export {
  escape,
  escapeWithInfo,
  escapeToUnicode,
  escapeToUnicodeES6,
  escapeToHex,
  escapeToHtmlHex,
  escapeToHtmlDecimal,
  escapeToCodePoint,
  escapeAll,
  escapeNonPrintable,
} from './escape.js';

// Core unescape functions
export {
  unescape,
  unescapeUnicode,
  unescapeUnicodeES6,
  unescapeHex,
  unescapeHtmlHex,
  unescapeHtmlDecimal,
  unescapeCodePoint,
  unescapeHtml,
  unescapeJs,
  hasEscapeSequences,
  countEscapeSequences,
} from './unescape.js';

// Filter functions
export {
  isAscii,
  isNotAscii,
  isLatin1,
  isNotLatin1,
  isBmp,
  isNotBmp,
  isHighSurrogate,
  isLowSurrogate,
  isSurrogate,
  isPrintableAscii,
  isNotPrintableAscii,
  isControl,
  isWhitespace,
  inRange,
  notInRange,
  oneOf,
  noneOf,
  and,
  or,
  not,
  all,
  none,
} from './filters.js';

// Utility functions
export {
  getCodePoint,
  fromCodePoint,
  isAscii as isAsciiChar,
  isLatin1 as isLatin1Char,
  isBmp as isBmpChar,
  isHighSurrogate as isHighSurrogateCode,
  isLowSurrogate as isLowSurrogateCode,
  isSurrogate as isSurrogateCode,
  getCharInfo,
  iterateCodePoints,
  toCodePoints,
  fromCodePoints,
  codePointLength,
  toHex,
  parseHex,
  isValidUnicode,
  normalizeNFC,
  normalizeNFD,
  unicodeEquals,
} from './utils.js';

// Stream support
export {
  EscapeStream,
  UnescapeStream,
  createEscapeStream,
  createUnescapeStream,
  createWebEscapeStream,
  createWebUnescapeStream,
  type StreamTransformOptions,
} from './stream.js';

// Types
export type {
  EscapeFormat,
  EscapeOptions,
  UnescapeOptions,
  EscapeResult,
  CharacterInfo,
  FilterFunction,
  StreamOptions,
} from './types.js';

// Format utilities (for advanced usage)
export { formatters, unescapePatterns, isValidCodePoint, isSurrogateCodePoint, surrogateToCodePoint } from './formats.js';

/**
 * Supported escape format types
 */
export type EscapeFormat =
  | 'unicode'       // \uXXXX (BMP) or surrogate pairs for non-BMP
  | 'unicode-es6'   // \u{XXXXX} (ES6 style, supports full range)
  | 'hex'           // \xNN (only for 0x00-0xFF)
  | 'html-hex'      // &#xNNNN;
  | 'html-decimal'  // &#NNNN;
  | 'codepoint';    // U+XXXX

/**
 * Filter function to determine which characters should be escaped
 * @param char - The character to check
 * @param codePoint - The Unicode code point of the character
 * @returns true if the character should be escaped, false otherwise
 */
export type FilterFunction = (char: string, codePoint: number) => boolean;

/**
 * Options for the escape function
 */
export interface EscapeOptions {
  /**
   * The escape format to use
   * @default 'unicode'
   */
  format?: EscapeFormat;

  /**
   * Custom filter function to determine which characters to escape.
   * If provided, this takes precedence over preserveAscii and preserveLatin1.
   */
  filter?: FilterFunction;

  /**
   * If true, ASCII characters (0x00-0x7F) will not be escaped
   * @default true
   */
  preserveAscii?: boolean;

  /**
   * If true, Latin-1 characters (0x00-0xFF) will not be escaped.
   * Only applies when preserveAscii is also true or undefined.
   * @default false
   */
  preserveLatin1?: boolean;

  /**
   * If true, use uppercase hex digits (A-F), otherwise lowercase (a-f)
   * @default true
   */
  uppercase?: boolean;
}

/**
 * Options for the unescape function
 */
export interface UnescapeOptions {
  /**
   * Specific formats to unescape. If not provided, all formats are attempted.
   */
  formats?: EscapeFormat[];

  /**
   * If true, invalid escape sequences will be left as-is instead of throwing
   * @default true
   */
  lenient?: boolean;
}

/**
 * Information about a Unicode character
 */
export interface CharacterInfo {
  /** The character itself */
  char: string;
  /** The Unicode code point */
  codePoint: number;
  /** Hexadecimal representation of the code point */
  hex: string;
  /** Whether the character is in the ASCII range (0x00-0x7F) */
  isAscii: boolean;
  /** Whether the character is in the BMP (0x0000-0xFFFF) */
  isBmp: boolean;
  /** Whether the character is in the Latin-1 range (0x00-0xFF) */
  isLatin1: boolean;
  /** Whether the character is a high surrogate (0xD800-0xDBFF) */
  isHighSurrogate: boolean;
  /** Whether the character is a low surrogate (0xDC00-0xDFFF) */
  isLowSurrogate: boolean;
  /** Length in UTF-16 code units */
  utf16Length: number;
}

/**
 * Result of escaping a string with detailed information
 */
export interface EscapeResult {
  /** The escaped string */
  escaped: string;
  /** Number of characters that were escaped */
  escapedCount: number;
  /** Number of characters that were preserved */
  preservedCount: number;
  /** Total number of characters processed */
  totalCount: number;
}

/**
 * Stream transformer options
 */
export interface StreamOptions {
  /** Options passed to escape/unescape */
  escapeOptions?: EscapeOptions;
  unescapeOptions?: UnescapeOptions;
  /** High water mark for the stream buffer */
  highWaterMark?: number;
}

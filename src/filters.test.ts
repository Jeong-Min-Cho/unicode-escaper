import { describe, it, expect } from 'vitest';
import {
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

describe('ASCII filters', () => {
  describe('isAscii', () => {
    it('should return true for ASCII characters', () => {
      expect(isAscii('A', 0x41)).toBe(true);
      expect(isAscii('\x00', 0x00)).toBe(true);
      expect(isAscii('\x7F', 0x7f)).toBe(true);
    });

    it('should return false for non-ASCII', () => {
      expect(isAscii('é', 0xe9)).toBe(false);
      expect(isAscii('世', 0x4e16)).toBe(false);
    });
  });

  describe('isNotAscii', () => {
    it('should return false for ASCII', () => {
      expect(isNotAscii('A', 0x41)).toBe(false);
    });

    it('should return true for non-ASCII', () => {
      expect(isNotAscii('é', 0xe9)).toBe(true);
      expect(isNotAscii('世', 0x4e16)).toBe(true);
    });
  });
});

describe('Latin-1 filters', () => {
  describe('isLatin1', () => {
    it('should return true for Latin-1 characters', () => {
      expect(isLatin1('A', 0x41)).toBe(true);
      expect(isLatin1('é', 0xe9)).toBe(true);
      expect(isLatin1('\xFF', 0xff)).toBe(true);
    });

    it('should return false for non-Latin-1', () => {
      expect(isLatin1('世', 0x4e16)).toBe(false);
    });
  });

  describe('isNotLatin1', () => {
    it('should return false for Latin-1', () => {
      expect(isNotLatin1('é', 0xe9)).toBe(false);
    });

    it('should return true for non-Latin-1', () => {
      expect(isNotLatin1('世', 0x4e16)).toBe(true);
    });
  });
});

describe('BMP filters', () => {
  describe('isBmp', () => {
    it('should return true for BMP characters', () => {
      expect(isBmp('A', 0x41)).toBe(true);
      expect(isBmp('世', 0x4e16)).toBe(true);
      expect(isBmp('\uFFFF', 0xffff)).toBe(true);
    });

    it('should return false for non-BMP', () => {
      expect(isBmp('😀', 0x1f600)).toBe(false);
      expect(isBmp('𝄞', 0x1d11e)).toBe(false);
    });
  });

  describe('isNotBmp', () => {
    it('should return false for BMP', () => {
      expect(isNotBmp('世', 0x4e16)).toBe(false);
    });

    it('should return true for non-BMP', () => {
      expect(isNotBmp('😀', 0x1f600)).toBe(true);
    });
  });
});

describe('surrogate filters', () => {
  describe('isHighSurrogate', () => {
    it('should return true for high surrogates', () => {
      expect(isHighSurrogate('\uD800', 0xd800)).toBe(true);
      expect(isHighSurrogate('\uDBFF', 0xdbff)).toBe(true);
    });

    it('should return false for non-high-surrogates', () => {
      expect(isHighSurrogate('A', 0x41)).toBe(false);
      expect(isHighSurrogate('\uDC00', 0xdc00)).toBe(false);
    });
  });

  describe('isLowSurrogate', () => {
    it('should return true for low surrogates', () => {
      expect(isLowSurrogate('\uDC00', 0xdc00)).toBe(true);
      expect(isLowSurrogate('\uDFFF', 0xdfff)).toBe(true);
    });

    it('should return false for non-low-surrogates', () => {
      expect(isLowSurrogate('A', 0x41)).toBe(false);
      expect(isLowSurrogate('\uD800', 0xd800)).toBe(false);
    });
  });

  describe('isSurrogate', () => {
    it('should return true for any surrogate', () => {
      expect(isSurrogate('\uD800', 0xd800)).toBe(true);
      expect(isSurrogate('\uDFFF', 0xdfff)).toBe(true);
    });

    it('should return false for non-surrogates', () => {
      expect(isSurrogate('A', 0x41)).toBe(false);
    });
  });
});

describe('printable filters', () => {
  describe('isPrintableAscii', () => {
    it('should return true for printable ASCII', () => {
      expect(isPrintableAscii(' ', 0x20)).toBe(true);
      expect(isPrintableAscii('A', 0x41)).toBe(true);
      expect(isPrintableAscii('~', 0x7e)).toBe(true);
    });

    it('should return false for control chars', () => {
      expect(isPrintableAscii('\x00', 0x00)).toBe(false);
      expect(isPrintableAscii('\x1F', 0x1f)).toBe(false);
      expect(isPrintableAscii('\x7F', 0x7f)).toBe(false);
    });
  });

  describe('isNotPrintableAscii', () => {
    it('should return true for control chars', () => {
      expect(isNotPrintableAscii('\x00', 0x00)).toBe(true);
    });

    it('should return false for printable ASCII', () => {
      expect(isNotPrintableAscii('A', 0x41)).toBe(false);
    });
  });
});

describe('isControl', () => {
  it('should return true for control characters', () => {
    expect(isControl('\x00', 0x00)).toBe(true);
    expect(isControl('\x1F', 0x1f)).toBe(true);
    expect(isControl('\x7F', 0x7f)).toBe(true);
  });

  it('should return false for non-control chars', () => {
    expect(isControl('A', 0x41)).toBe(false);
    expect(isControl(' ', 0x20)).toBe(false);
  });
});

describe('isWhitespace', () => {
  it('should return true for whitespace', () => {
    expect(isWhitespace(' ', 0x20)).toBe(true);
    expect(isWhitespace('\t', 0x09)).toBe(true);
    expect(isWhitespace('\n', 0x0a)).toBe(true);
  });

  it('should return false for non-whitespace', () => {
    expect(isWhitespace('A', 0x41)).toBe(false);
  });
});

describe('range filters', () => {
  describe('inRange', () => {
    it('should return true for chars in range', () => {
      const filter = inRange(0x41, 0x5a); // A-Z
      expect(filter('A', 0x41)).toBe(true);
      expect(filter('Z', 0x5a)).toBe(true);
      expect(filter('M', 0x4d)).toBe(true);
    });

    it('should return false for chars outside range', () => {
      const filter = inRange(0x41, 0x5a);
      expect(filter('a', 0x61)).toBe(false);
      expect(filter('@', 0x40)).toBe(false);
    });
  });

  describe('notInRange', () => {
    it('should return false for chars in range', () => {
      const filter = notInRange(0x41, 0x5a);
      expect(filter('A', 0x41)).toBe(false);
    });

    it('should return true for chars outside range', () => {
      const filter = notInRange(0x41, 0x5a);
      expect(filter('a', 0x61)).toBe(true);
    });
  });
});

describe('character set filters', () => {
  describe('oneOf', () => {
    it('should return true for chars in set', () => {
      const filter = oneOf('aeiou');
      expect(filter('a', 0x61)).toBe(true);
      expect(filter('e', 0x65)).toBe(true);
    });

    it('should return false for chars not in set', () => {
      const filter = oneOf('aeiou');
      expect(filter('b', 0x62)).toBe(false);
    });
  });

  describe('noneOf', () => {
    it('should return false for chars in set', () => {
      const filter = noneOf('aeiou');
      expect(filter('a', 0x61)).toBe(false);
    });

    it('should return true for chars not in set', () => {
      const filter = noneOf('aeiou');
      expect(filter('b', 0x62)).toBe(true);
    });
  });
});

describe('combinators', () => {
  describe('and', () => {
    it('should return true when all filters match', () => {
      const filter = and(isAscii, isPrintableAscii);
      expect(filter('A', 0x41)).toBe(true);
    });

    it('should return false when any filter fails', () => {
      const filter = and(isAscii, isPrintableAscii);
      expect(filter('\x00', 0x00)).toBe(false);
    });
  });

  describe('or', () => {
    it('should return true when any filter matches', () => {
      const filter = or(isAscii, isBmp);
      expect(filter('世', 0x4e16)).toBe(true);
    });

    it('should return false when all filters fail', () => {
      const filter = or(isAscii, isControl);
      expect(filter('世', 0x4e16)).toBe(false);
    });
  });

  describe('not', () => {
    it('should negate filter result', () => {
      const filter = not(isAscii);
      expect(filter('A', 0x41)).toBe(false);
      expect(filter('世', 0x4e16)).toBe(true);
    });
  });
});

describe('constant filters', () => {
  describe('all', () => {
    it('should always return true', () => {
      expect(all('A', 0x41)).toBe(true);
      expect(all('世', 0x4e16)).toBe(true);
    });
  });

  describe('none', () => {
    it('should always return false', () => {
      expect(none('A', 0x41)).toBe(false);
      expect(none('世', 0x4e16)).toBe(false);
    });
  });
});

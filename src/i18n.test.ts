import { describe, it, expect } from 'vitest';
import { escape, escapeToUnicodeES6, escapeToHtmlHex, escapeToHtmlDecimal } from './escape.js';
import { unescape } from './unescape.js';
import { getCharInfo, toCodePoints, codePointLength } from './utils.js';

/**
 * Internationalization tests for various Unicode scripts
 * Tests Korean, Japanese, Arabic, Thai, Russian, Hindi, Chinese,
 * Vietnamese, French, Turkish, Spanish, and Portuguese character handling
 */

describe('Korean (Hangul)', () => {
  const samples = {
    greeting: '안녕하세요', // Hello
    mixed: 'Hello 세계', // Hello World
    sentence: '한글 테스트입니다', // This is a Hangul test
    withNumbers: '2024년 12월', // December 2024
  };

  describe('escape', () => {
    it('should escape Korean characters', () => {
      const result = escape(samples.greeting);
      expect(result).toBe('\\uC548\\uB155\\uD558\\uC138\\uC694');
    });

    it('should escape mixed Korean and ASCII', () => {
      const result = escape(samples.mixed);
      expect(result).toBe('Hello \\uC138\\uACC4');
    });

    it('should escape Korean sentence', () => {
      const result = escape(samples.sentence);
      expect(result).toContain('\\uD55C\\uAE00'); // 한글
    });

    it('should escape Korean with numbers', () => {
      const result = escape(samples.withNumbers);
      expect(result).toContain('2024');
      expect(result).toContain('12');
      expect(result).toContain('\\uB144'); // 년
      expect(result).toContain('\\uC6D4'); // 월
    });
  });

  describe('unescape', () => {
    it('should round-trip Korean text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('formats', () => {
    it('should work with ES6 format', () => {
      const result = escapeToUnicodeES6('한');
      expect(result).toBe('\\u{D55C}');
      expect(unescape(result)).toBe('한');
    });

    it('should work with HTML formats', () => {
      const hex = escapeToHtmlHex('글');
      expect(hex).toBe('&#xAE00;');
      expect(unescape(hex)).toBe('글');

      const dec = escapeToHtmlDecimal('글');
      expect(dec).toBe('&#44544;');
      expect(unescape(dec)).toBe('글');
    });
  });

  describe('character info', () => {
    it('should provide correct info for Hangul', () => {
      const info = getCharInfo('한');
      expect(info?.codePoint).toBe(0xd55c);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });
  });
});

describe('Japanese (Hiragana, Katakana, Kanji)', () => {
  const samples = {
    hiragana: 'こんにちは', // Hello (hiragana)
    katakana: 'コンピューター', // Computer (katakana)
    kanji: '日本語', // Japanese language
    mixed: 'Tokyo 東京 とうきょう トウキョウ', // Tokyo in various scripts
    emoji: '寿司🍣天ぷら🍤', // Sushi and tempura with emoji
  };

  describe('escape', () => {
    it('should escape Hiragana', () => {
      const result = escape(samples.hiragana);
      expect(result).toBe('\\u3053\\u3093\\u306B\\u3061\\u306F');
    });

    it('should escape Katakana', () => {
      const result = escape(samples.katakana);
      expect(result).toContain('\\u30B3'); // コ
      expect(result).toContain('\\u30FC'); // ー (long vowel mark)
    });

    it('should escape Kanji', () => {
      const result = escape(samples.kanji);
      expect(result).toBe('\\u65E5\\u672C\\u8A9E');
    });

    it('should handle mixed Japanese scripts with emoji', () => {
      const result = escape(samples.emoji);
      expect(result).toContain('\\u5BFF\\u53F8'); // 寿司
      expect(result).toContain('\\uD83C\\uDF63'); // 🍣 sushi emoji
    });
  });

  describe('unescape', () => {
    it('should round-trip all Japanese scripts', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('character info', () => {
    it('should identify Hiragana range', () => {
      const info = getCharInfo('あ');
      expect(info?.codePoint).toBe(0x3042);
      expect(info?.isBmp).toBe(true);
    });

    it('should identify Katakana range', () => {
      const info = getCharInfo('ア');
      expect(info?.codePoint).toBe(0x30a2);
      expect(info?.isBmp).toBe(true);
    });

    it('should identify Kanji', () => {
      const info = getCharInfo('漢');
      expect(info?.codePoint).toBe(0x6f22);
      expect(info?.isBmp).toBe(true);
    });
  });
});

describe('Arabic', () => {
  const samples = {
    greeting: 'مرحبا', // Hello
    mixed: 'Hello مرحبا World', // Mixed with English
    sentence: 'اللغة العربية جميلة', // Arabic language is beautiful
    withNumbers: '٢٠٢٤', // 2024 in Arabic numerals
    withWesternNumbers: 'عام 2024', // Year 2024
  };

  describe('escape', () => {
    it('should escape Arabic characters', () => {
      const result = escape(samples.greeting);
      expect(result).toBe('\\u0645\\u0631\\u062D\\u0628\\u0627');
    });

    it('should escape mixed Arabic and English', () => {
      const result = escape(samples.mixed);
      expect(result).toContain('Hello');
      expect(result).toContain('World');
      expect(result).toContain('\\u0645'); // م
    });

    it('should escape Arabic-Indic numerals', () => {
      const result = escape(samples.withNumbers);
      expect(result).toContain('\\u0662'); // ٢
      expect(result).toContain('\\u0660'); // ٠
      expect(result).toContain('\\u0664'); // ٤
    });

    it('should preserve Western numbers in Arabic text', () => {
      const result = escape(samples.withWesternNumbers);
      expect(result).toContain('2024');
      expect(result).toContain('\\u0639\\u0627\\u0645'); // عام
    });
  });

  describe('unescape', () => {
    it('should round-trip Arabic text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('RTL handling', () => {
    it('should preserve RTL markers', () => {
      const rtlText = '\u200F' + 'مرحبا'; // RLM + Arabic
      const escaped = escape(rtlText);
      const unescaped = unescape(escaped);
      expect(unescaped).toBe(rtlText);
    });
  });

  describe('character info', () => {
    it('should provide correct info for Arabic', () => {
      const info = getCharInfo('ع');
      expect(info?.codePoint).toBe(0x0639);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });
  });
});

describe('Thai', () => {
  const samples = {
    greeting: 'สวัสดี', // Hello
    mixed: 'Hello สวัสดี', // Mixed with English
    sentence: 'ภาษาไทยสวยงาม', // Thai language is beautiful
    withNumbers: '๒๐๒๔', // 2024 in Thai numerals
    tones: 'ก่อน ก้อน ก๊อน ก๋อน', // Tone marks
  };

  describe('escape', () => {
    it('should escape Thai characters', () => {
      const result = escape(samples.greeting);
      expect(result).toContain('\\u0E2A'); // ส
      expect(result).toContain('\\u0E27'); // ว
      expect(result).toContain('\\u0E31'); // ั (vowel)
      expect(result).toContain('\\u0E14'); // ด
      expect(result).toContain('\\u0E35'); // ี (vowel)
    });

    it('should escape Thai numerals', () => {
      const result = escape(samples.withNumbers);
      expect(result).toContain('\\u0E52'); // ๒
      expect(result).toContain('\\u0E50'); // ๐
      expect(result).toContain('\\u0E54'); // ๔
    });

    it('should handle Thai tone marks', () => {
      const result = escape(samples.tones);
      expect(result).toContain('\\u0E48'); // ่ (mai ek)
      expect(result).toContain('\\u0E49'); // ้ (mai tho)
      expect(result).toContain('\\u0E4A'); // ๊ (mai tri)
      expect(result).toContain('\\u0E4B'); // ๋ (mai chattawa)
    });
  });

  describe('unescape', () => {
    it('should round-trip Thai text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('combining characters', () => {
    it('should handle Thai combining vowels and tone marks', () => {
      const word = 'ก้'; // ก + ้
      const escaped = escape(word);
      const unescaped = unescape(escaped);
      expect(unescaped).toBe(word);
      expect(codePointLength(word)).toBe(2);
    });
  });

  describe('character info', () => {
    it('should provide correct info for Thai', () => {
      const info = getCharInfo('ก');
      expect(info?.codePoint).toBe(0x0e01);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });
  });
});

describe('Russian (Cyrillic)', () => {
  const samples = {
    greeting: 'Привет', // Hello
    mixed: 'Hello Мир', // Hello World
    sentence: 'Русский язык красивый', // Russian language is beautiful
    uppercase: 'АБВГДЕЁЖЗ', // Uppercase letters
    lowercase: 'абвгдеёжз', // Lowercase letters
    withNumbers: '2024 год', // Year 2024
  };

  describe('escape', () => {
    it('should escape Russian characters', () => {
      const result = escape(samples.greeting);
      expect(result).toBe('\\u041F\\u0440\\u0438\\u0432\\u0435\\u0442');
    });

    it('should escape mixed Russian and English', () => {
      const result = escape(samples.mixed);
      expect(result).toContain('Hello');
      expect(result).toContain('\\u041C\\u0438\\u0440'); // Мир
    });

    it('should handle Cyrillic Ё (yo)', () => {
      const result = escape('Ёлка'); // Christmas tree
      expect(result).toContain('\\u0401'); // Ё
    });

    it('should distinguish uppercase and lowercase', () => {
      const upper = escape('А');
      const lower = escape('а');
      expect(upper).toBe('\\u0410');
      expect(lower).toBe('\\u0430');
    });
  });

  describe('unescape', () => {
    it('should round-trip Russian text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('character info', () => {
    it('should provide correct info for Cyrillic', () => {
      const info = getCharInfo('Я');
      expect(info?.codePoint).toBe(0x042f);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });

    it('should identify the full Cyrillic range', () => {
      // Cyrillic block: U+0400 to U+04FF
      const first = getCharInfo('Ѐ'); // U+0400
      const last = getCharInfo('ӿ'); // U+04FF
      expect(first?.codePoint).toBe(0x0400);
      expect(last?.codePoint).toBe(0x04ff);
    });
  });
});

describe('Hindi (Devanagari)', () => {
  const samples = {
    greeting: 'नमस्ते', // Namaste (Hello)
    mixed: 'Hello नमस्ते World', // Mixed with English
    sentence: 'हिंदी बहुत सुंदर भाषा है', // Hindi is a very beautiful language
    withNumbers: '२०२४', // 2024 in Devanagari numerals
    withWesternNumbers: 'साल 2024', // Year 2024
    conjuncts: 'क्ष त्र ज्ञ श्र', // Common conjunct consonants
    vowelMarks: 'का कि की कु कू के कै को कौ', // Vowel marks (matras)
  };

  describe('escape', () => {
    it('should escape Hindi characters', () => {
      const result = escape(samples.greeting);
      expect(result).toContain('\\u0928'); // न
      expect(result).toContain('\\u092E'); // म
      expect(result).toContain('\\u0938'); // स
      expect(result).toContain('\\u094D'); // ् (virama/halant)
      expect(result).toContain('\\u0924'); // त
      expect(result).toContain('\\u0947'); // े (vowel sign e)
    });

    it('should escape mixed Hindi and English', () => {
      const result = escape(samples.mixed);
      expect(result).toContain('Hello');
      expect(result).toContain('World');
      expect(result).toContain('\\u0928'); // न
    });

    it('should escape Devanagari numerals', () => {
      const result = escape(samples.withNumbers);
      expect(result).toContain('\\u0968'); // २
      expect(result).toContain('\\u0966'); // ०
      expect(result).toContain('\\u096A'); // ४
    });

    it('should preserve Western numbers in Hindi text', () => {
      const result = escape(samples.withWesternNumbers);
      expect(result).toContain('2024');
      expect(result).toContain('\\u0938\\u093E\\u0932'); // साल
    });

    it('should handle conjunct consonants (samyuktakshar)', () => {
      const result = escape(samples.conjuncts);
      // क्ष = क + ् + ष
      expect(result).toContain('\\u0915'); // क
      expect(result).toContain('\\u094D'); // ् (virama)
      expect(result).toContain('\\u0937'); // ष
    });

    it('should handle vowel marks (matras)', () => {
      const result = escape(samples.vowelMarks);
      expect(result).toContain('\\u093E'); // ा (aa matra)
      expect(result).toContain('\\u093F'); // ि (i matra)
      expect(result).toContain('\\u0940'); // ी (ii matra)
      expect(result).toContain('\\u0941'); // ु (u matra)
      expect(result).toContain('\\u0942'); // ू (uu matra)
    });
  });

  describe('unescape', () => {
    it('should round-trip Hindi text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('formats', () => {
    it('should work with ES6 format', () => {
      const result = escapeToUnicodeES6('हिंदी');
      expect(result).toContain('\\u{939}'); // ह
      expect(unescape(result)).toBe('हिंदी');
    });

    it('should work with HTML formats', () => {
      const hex = escapeToHtmlHex('क');
      expect(hex).toBe('&#x915;');
      expect(unescape(hex)).toBe('क');

      const dec = escapeToHtmlDecimal('क');
      expect(dec).toBe('&#2325;');
      expect(unescape(dec)).toBe('क');
    });
  });

  describe('combining characters', () => {
    it('should handle Devanagari combining marks', () => {
      // anusvara (बिंदु) and chandrabindu
      const anusvara = 'हिंदी'; // हिं has anusvara
      const escaped = escape(anusvara);
      expect(escaped).toContain('\\u0902'); // ं (anusvara)
      expect(unescape(escaped)).toBe(anusvara);
    });

    it('should handle nukta for borrowed sounds', () => {
      const nukta = 'क़ ख़ ग़ ज़ फ़'; // Letters with nukta for Urdu/Persian sounds
      const escaped = escape(nukta);
      expect(escaped).toContain('\\u093C'); // ़ (nukta)
      expect(unescape(escaped)).toBe(nukta);
    });

    it('should handle visarga', () => {
      const visarga = 'दुःख'; // duḥkha (sorrow)
      const escaped = escape(visarga);
      expect(escaped).toContain('\\u0903'); // ः (visarga)
      expect(unescape(escaped)).toBe(visarga);
    });
  });

  describe('character info', () => {
    it('should provide correct info for Devanagari', () => {
      const info = getCharInfo('अ');
      expect(info?.codePoint).toBe(0x0905);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });

    it('should identify the Devanagari range', () => {
      // Devanagari block: U+0900 to U+097F
      const first = getCharInfo('ऀ'); // U+0900
      const vowelA = getCharInfo('अ'); // U+0905
      expect(first?.codePoint).toBe(0x0900);
      expect(vowelA?.codePoint).toBe(0x0905);
    });
  });
});

describe('Chinese (Simplified & Traditional)', () => {
  const samples = {
    simplified: '你好世界', // Hello World (Simplified)
    traditional: '你好世界', // Hello World (Traditional - same chars here)
    mixed: 'Hello 中文 World', // Mixed with English
    sentence: '中国是一个伟大的国家', // China is a great country
    punctuation: '你好！我是谁？', // Hello! Who am I? (with Chinese punctuation)
    numbers: '二〇二四年', // Year 2024 in Chinese numerals
    rareChars: '龍鳳龜鶴', // Dragon, Phoenix, Turtle, Crane (Traditional)
  };

  describe('escape', () => {
    it('should escape Chinese characters', () => {
      const result = escape(samples.simplified);
      expect(result).toBe('\\u4F60\\u597D\\u4E16\\u754C');
    });

    it('should escape mixed Chinese and English', () => {
      const result = escape(samples.mixed);
      expect(result).toContain('Hello');
      expect(result).toContain('World');
      expect(result).toContain('\\u4E2D\\u6587'); // 中文
    });

    it('should handle Chinese punctuation', () => {
      const result = escape(samples.punctuation);
      expect(result).toContain('\\uFF01'); // ！(fullwidth exclamation)
      expect(result).toContain('\\uFF1F'); // ？(fullwidth question)
    });

    it('should handle Chinese numerals', () => {
      const result = escape(samples.numbers);
      expect(result).toContain('\\u4E8C'); // 二
      expect(result).toContain('\\u3007'); // 〇
      expect(result).toContain('\\u5E74'); // 年
    });
  });

  describe('unescape', () => {
    it('should round-trip Chinese text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('formats', () => {
    it('should work with ES6 format', () => {
      const result = escapeToUnicodeES6('中');
      expect(result).toBe('\\u{4E2D}');
      expect(unescape(result)).toBe('中');
    });

    it('should work with HTML formats', () => {
      const hex = escapeToHtmlHex('国');
      expect(hex).toBe('&#x56FD;');
      expect(unescape(hex)).toBe('国');

      const dec = escapeToHtmlDecimal('国');
      expect(dec).toBe('&#22269;');
      expect(unescape(dec)).toBe('国');
    });
  });

  describe('character info', () => {
    it('should provide correct info for CJK characters', () => {
      const info = getCharInfo('中');
      expect(info?.codePoint).toBe(0x4e2d);
      expect(info?.isBmp).toBe(true);
      expect(info?.isAscii).toBe(false);
    });

    it('should handle CJK Extension B characters', () => {
      // 𠀀 is U+20000, outside BMP
      const extB = '𠀀';
      const info = getCharInfo(extB);
      expect(info?.codePoint).toBe(0x20000);
      expect(info?.isBmp).toBe(false);
      expect(info?.utf16Length).toBe(2);
    });
  });
});

describe('Vietnamese', () => {
  const samples = {
    greeting: 'Xin chào', // Hello
    mixed: 'Hello Việt Nam', // Hello Vietnam
    sentence: 'Tiếng Việt rất đẹp', // Vietnamese is very beautiful
    tones: 'à á ả ã ạ', // 'a' with different tones
    specialChars: 'ă â đ ê ô ơ ư', // Special Vietnamese letters
    fullSentence: 'Tôi yêu Việt Nam', // I love Vietnam
  };

  describe('escape', () => {
    it('should escape Vietnamese characters with diacritics', () => {
      const result = escape(samples.greeting);
      expect(result).toContain('\\u00E0'); // à
    });

    it('should handle Vietnamese tone marks', () => {
      const result = escape(samples.tones);
      expect(result).toContain('\\u00E0'); // à (grave)
      expect(result).toContain('\\u00E1'); // á (acute)
      expect(result).toContain('\\u1EA3'); // ả (hook above)
      expect(result).toContain('\\u00E3'); // ã (tilde)
      expect(result).toContain('\\u1EA1'); // ạ (dot below)
    });

    it('should handle special Vietnamese letters', () => {
      const result = escape(samples.specialChars);
      expect(result).toContain('\\u0103'); // ă
      expect(result).toContain('\\u00E2'); // â
      expect(result).toContain('\\u0111'); // đ
      expect(result).toContain('\\u00EA'); // ê
      expect(result).toContain('\\u00F4'); // ô
      expect(result).toContain('\\u01A1'); // ơ
      expect(result).toContain('\\u01B0'); // ư
    });
  });

  describe('unescape', () => {
    it('should round-trip Vietnamese text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('character info', () => {
    it('should provide correct info for Vietnamese characters', () => {
      const info = getCharInfo('đ');
      expect(info?.codePoint).toBe(0x0111);
      expect(info?.isBmp).toBe(true);
      expect(info?.isLatin1).toBe(false); // đ is outside Latin-1
    });

    it('should identify Latin-1 vs extended Latin', () => {
      const latin1 = getCharInfo('é'); // In Latin-1
      const extended = getCharInfo('ơ'); // Not in Latin-1
      expect(latin1?.isLatin1).toBe(true);
      expect(extended?.isLatin1).toBe(false);
    });
  });
});

describe('French', () => {
  const samples = {
    greeting: 'Bonjour', // Hello
    withAccents: 'Café résumé naïve', // Words with accents
    sentence: "C'est la vie française", // This is French life
    specialChars: 'à â ç é è ê ë î ï ô ù û ü ÿ œ æ', // French special characters
    punctuation: '« Bonjour ! »', // French quotation marks
    ligatures: 'cœur bœuf', // Heart, beef (with œ)
  };

  describe('escape', () => {
    it('should escape French accented characters', () => {
      const result = escape(samples.withAccents);
      expect(result).toContain('\\u00E9'); // é
      expect(result).toContain('\\u00EF'); // ï (in naïve)
    });

    it('should handle French special characters', () => {
      const result = escape(samples.specialChars);
      expect(result).toContain('\\u00E0'); // à
      expect(result).toContain('\\u00E7'); // ç
      expect(result).toContain('\\u0153'); // œ
      expect(result).toContain('\\u00E6'); // æ
    });

    it('should handle French punctuation', () => {
      const result = escape(samples.punctuation);
      expect(result).toContain('\\u00AB'); // «
      expect(result).toContain('\\u00BB'); // »
    });

    it('should handle ligatures', () => {
      const result = escape(samples.ligatures);
      expect(result).toContain('\\u0153'); // œ
    });
  });

  describe('unescape', () => {
    it('should round-trip French text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('Latin-1 handling', () => {
    it('should preserve Latin-1 when option enabled', () => {
      const result = escape('Café', { preserveLatin1: true });
      expect(result).toBe('Café');
    });

    it('should escape œ even with preserveLatin1 (outside Latin-1)', () => {
      const result = escape('cœur', { preserveLatin1: true });
      expect(result).toContain('\\u0153'); // œ is not in Latin-1
    });
  });
});

describe('Turkish', () => {
  const samples = {
    greeting: 'Merhaba', // Hello
    mixed: 'Hello Türkiye', // Hello Turkey
    sentence: 'Türkçe çok güzel bir dil', // Turkish is a very beautiful language
    specialChars: 'ç ğ ı i İ ö ş ü', // Turkish special characters
    dotlessI: 'ışık sığır', // Words with dotless i
    dottedI: 'İstanbul İzmir', // Words with dotted I
  };

  describe('escape', () => {
    it('should escape Turkish characters', () => {
      const result = escape(samples.sentence);
      expect(result).toContain('\\u00FC'); // ü (in güzel)
      expect(result).toContain('\\u00E7'); // ç (in Türkçe and çok)
    });

    it('should handle Turkish special characters', () => {
      const result = escape(samples.specialChars);
      expect(result).toContain('\\u00E7'); // ç
      expect(result).toContain('\\u011F'); // ğ
      expect(result).toContain('\\u0131'); // ı (dotless i)
      expect(result).toContain('\\u0130'); // İ (dotted I)
      expect(result).toContain('\\u00F6'); // ö
      expect(result).toContain('\\u015F'); // ş
      expect(result).toContain('\\u00FC'); // ü
    });

    it('should handle dotless i correctly', () => {
      const result = escape(samples.dotlessI);
      expect(result).toContain('\\u0131'); // ı
    });

    it('should handle dotted I correctly', () => {
      const result = escape(samples.dottedI);
      expect(result).toContain('\\u0130'); // İ
    });
  });

  describe('unescape', () => {
    it('should round-trip Turkish text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('character info', () => {
    it('should distinguish Turkish i variants', () => {
      const dotlessLower = getCharInfo('ı');
      const dottedUpper = getCharInfo('İ');
      const regularI = getCharInfo('i');
      const regularUpperI = getCharInfo('I');

      expect(dotlessLower?.codePoint).toBe(0x0131);
      expect(dottedUpper?.codePoint).toBe(0x0130);
      expect(regularI?.codePoint).toBe(0x0069);
      expect(regularUpperI?.codePoint).toBe(0x0049);
    });
  });
});

describe('Spanish', () => {
  const samples = {
    greeting: '¡Hola!', // Hello!
    question: '¿Cómo estás?', // How are you?
    sentence: 'El español es un idioma hermoso', // Spanish is a beautiful language
    specialChars: 'á é í ó ú ü ñ ¡ ¿', // Spanish special characters
    enye: 'España mañana niño', // Words with ñ
  };

  describe('escape', () => {
    it('should escape Spanish characters', () => {
      const result = escape(samples.greeting);
      expect(result).toContain('\\u00A1'); // ¡
    });

    it('should handle inverted punctuation', () => {
      const result = escape(samples.question);
      expect(result).toContain('\\u00BF'); // ¿
      expect(result).toContain('\\u00E1'); // á (in estás)
    });

    it('should handle ñ', () => {
      const result = escape(samples.enye);
      expect(result).toContain('\\u00F1'); // ñ
    });

    it('should handle Spanish special characters', () => {
      const result = escape(samples.specialChars);
      expect(result).toContain('\\u00E1'); // á
      expect(result).toContain('\\u00E9'); // é
      expect(result).toContain('\\u00ED'); // í
      expect(result).toContain('\\u00F3'); // ó
      expect(result).toContain('\\u00FA'); // ú
      expect(result).toContain('\\u00FC'); // ü
      expect(result).toContain('\\u00F1'); // ñ
    });
  });

  describe('unescape', () => {
    it('should round-trip Spanish text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('Latin-1 handling', () => {
    it('should preserve Spanish chars with preserveLatin1', () => {
      const result = escape('¡Hola! ¿Qué tal?', { preserveLatin1: true });
      expect(result).toBe('¡Hola! ¿Qué tal?');
    });
  });
});

describe('Portuguese', () => {
  const samples = {
    greeting: 'Olá', // Hello
    mixed: 'Hello Brasil Portugal', // Mixed
    sentence: 'O português é uma língua bonita', // Portuguese is a beautiful language
    specialChars: 'á â ã à ç é ê í ó ô õ ú', // Portuguese special characters
    nasal: 'irmão coração não', // Words with nasal vowels
    cedilla: 'cabeça aço', // Words with ç
  };

  describe('escape', () => {
    it('should escape Portuguese characters', () => {
      const result = escape(samples.greeting);
      expect(result).toContain('\\u00E1'); // á
    });

    it('should handle nasal vowels', () => {
      const result = escape(samples.nasal);
      expect(result).toContain('\\u00E3'); // ã
    });

    it('should handle cedilla', () => {
      const result = escape(samples.cedilla);
      expect(result).toContain('\\u00E7'); // ç
    });

    it('should handle Portuguese special characters', () => {
      const result = escape(samples.specialChars);
      expect(result).toContain('\\u00E1'); // á
      expect(result).toContain('\\u00E2'); // â
      expect(result).toContain('\\u00E3'); // ã
      expect(result).toContain('\\u00E0'); // à
      expect(result).toContain('\\u00E7'); // ç
      expect(result).toContain('\\u00F5'); // õ
    });
  });

  describe('unescape', () => {
    it('should round-trip Portuguese text', () => {
      Object.values(samples).forEach((text) => {
        const escaped = escape(text);
        expect(unescape(escaped)).toBe(text);
      });
    });
  });

  describe('character info', () => {
    it('should identify Portuguese characters in Latin-1', () => {
      const chars = ['á', 'â', 'ã', 'ç', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú'];
      chars.forEach((char) => {
        const info = getCharInfo(char);
        expect(info?.isLatin1).toBe(true);
      });
    });
  });
});

describe('Multi-language mixed content', () => {
  const samples = {
    allLanguages: 'Hello 안녕 こんにちは مرحبا สวัสดี Привет नमस्ते 你好 Bonjour ¡Hola! Olá',
    withEmoji: '🇰🇷韓国 🇯🇵日本 🇸🇦العربية 🇹🇭ไทย 🇷🇺Россия 🇨🇳中国 🇻🇳Việt Nam 🇫🇷France',
    programming: 'const 변수 = "値"; // переменная المتغير ตัวแปร 中文注释',
    european: 'Café résumé naïve Ñoño Türkçe português',
  };

  it('should handle all languages in one string', () => {
    const escaped = escape(samples.allLanguages);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(samples.allLanguages);
  });

  it('should handle flag emoji with text in different scripts', () => {
    const escaped = escape(samples.withEmoji);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(samples.withEmoji);
  });

  it('should handle programming-style mixed content', () => {
    const escaped = escape(samples.programming);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(samples.programming);
  });

  it('should correctly count code points across scripts', () => {
    expect(codePointLength('가')).toBe(1); // Korean
    expect(codePointLength('あ')).toBe(1); // Japanese
    expect(codePointLength('م')).toBe(1); // Arabic
    expect(codePointLength('ก')).toBe(1); // Thai
    expect(codePointLength('Я')).toBe(1); // Russian
    expect(codePointLength('अ')).toBe(1); // Hindi
    expect(codePointLength('中')).toBe(1); // Chinese
    expect(codePointLength('đ')).toBe(1); // Vietnamese
    expect(codePointLength('œ')).toBe(1); // French ligature
    expect(codePointLength('ğ')).toBe(1); // Turkish
    expect(codePointLength('ñ')).toBe(1); // Spanish
    expect(codePointLength('ã')).toBe(1); // Portuguese
    expect(codePointLength('😀')).toBe(1); // Emoji (surrogate pair)
    expect(codePointLength('🇰🇷')).toBe(2); // Flag (2 regional indicators)
  });

  it('should handle Hindi in mixed content', () => {
    const hindiMixed = 'Hello नमस्ते 你好 مرحبا';
    const escaped = escape(hindiMixed);
    expect(unescape(escaped)).toBe(hindiMixed);
  });

  it('should handle European languages mixed content', () => {
    const escaped = escape(samples.european);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(samples.european);
  });

  it('should handle all new languages in one string', () => {
    const allNew = '中文 Việt Nam Français Türkçe Español Português';
    const escaped = escape(allNew);
    expect(unescape(escaped)).toBe(allNew);
  });
});

describe('Edge cases for international text', () => {
  it('should handle zero-width joiners (used in Arabic/Thai)', () => {
    const zwj = '\u200D';
    const text = 'ก' + zwj + 'ก';
    const escaped = escape(text);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(text);
  });

  it('should handle bidirectional control characters', () => {
    const lrm = '\u200E'; // Left-to-right mark
    const rlm = '\u200F'; // Right-to-left mark
    const text = lrm + 'Hello' + rlm + 'مرحبا';
    const escaped = escape(text);
    const unescaped = unescape(escaped);
    expect(unescaped).toBe(text);
  });

  it('should handle Unicode normalization forms', () => {
    // Korean Jamo vs Syllable
    const syllable = '가'; // U+AC00 (precomposed)
    const jamo = '가'; // U+1100 U+1161 (decomposed)

    const escapedSyllable = escape(syllable);
    const escapedJamo = escape(jamo);

    expect(unescape(escapedSyllable)).toBe(syllable);
    expect(unescape(escapedJamo)).toBe(jamo);

    // They should normalize to the same thing
    expect(syllable.normalize('NFC')).toBe(jamo.normalize('NFC'));
  });

  it('should handle rare/historic scripts in BMP', () => {
    // Armenian
    const armenian = 'Հայաստdelays';
    expect(unescape(escape(armenian))).toBe(armenian);

    // Georgian
    const georgian = 'საქართველო';
    expect(unescape(escape(georgian))).toBe(georgian);

    // Hebrew
    const hebrew = 'שלום';
    expect(unescape(escape(hebrew))).toBe(hebrew);
  });

  it('should handle supplementary plane characters', () => {
    // Mathematical symbols (U+1D400+)
    const math = '𝔸𝔹ℂ';
    expect(unescape(escape(math))).toBe(math);

    // Ancient scripts
    const hieroglyph = '𓀀'; // Egyptian hieroglyph
    expect(unescape(escape(hieroglyph))).toBe(hieroglyph);
  });
});

// DC07.7A — iterative lexical preflight over already bounded decoded text.
export interface iJsonLexicalBudget {
  readonly depth: number;
  readonly nodes: number;
  readonly arrayElements: number;
  readonly objectMembers: number;
  readonly keyBytes: number;
  readonly stringBytes: number;
  readonly numberChars: number;
}

export type tJsonScanFault =
  | 'malformedJSON'
  | 'forbiddenKey'
  | 'duplicateKey'
  | 'complexityLimit';

export type tJsonScanResult =
  | { readonly kind: 'ok'; readonly nodes: number; readonly maxDepth: number }
  | { readonly kind: 'rejected'; readonly reason: tJsonScanFault };

type tObjectFrame = {
  kind: 'object';
  state: 'first' | 'key' | 'colon' | 'value' | 'after';
  members: number;
  keys: Set<string>;
};
type tArrayFrame = {
  kind: 'array';
  state: 'first' | 'value' | 'after';
  elements: number;
};
type tFrame = tObjectFrame | tArrayFrame;

const forbiddenKeys: readonly string[] = Object.freeze([
  '__proto__',
  'prototype',
  'constructor',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toString',
  'toLocaleString',
  'valueOf',
]);

const digit = (code: number): boolean => code >= 0x30 && code <= 0x39;
const whitespace = (code: number): boolean =>
  code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
const delimiter = (code: number): boolean =>
  whitespace(code) || code === 0x2c || code === 0x5d || code === 0x7d;

function hex(code: number): number {
  if (digit(code)) return code - 0x30;
  if (code >= 0x41 && code <= 0x46) return code - 0x41 + 10;
  if (code >= 0x61 && code <= 0x66) return code - 0x61 + 10;
  return -1;
}

class ScanFault extends Error {
  readonly reason: tJsonScanFault;

  constructor(reason: tJsonScanFault) {
    super(reason);
    this.reason = reason;
  }
}

function fail(reason: tJsonScanFault = 'malformedJSON'): never {
  throw new ScanFault(reason);
}

class Scanner {
  private cursor = 0;
  private nodes = 0;
  private maxDepth = 0;
  private readonly stack: tFrame[] = [];
  private readonly text: string;
  private readonly budget: iJsonLexicalBudget;

  constructor(text: string, budget: iJsonLexicalBudget) {
    this.text = text;
    this.budget = budget;
  }

  private peek(): number {
    return this.text.charCodeAt(this.cursor);
  }

  private skipWhitespace(): void {
    while (whitespace(this.peek())) this.cursor++;
  }

  private countNode(): void {
    if (++this.nodes > this.budget.nodes) fail('complexityLimit');
  }

  private push(frame: tFrame): void {
    const depth = this.stack.length + 1;
    if (depth > this.budget.depth) fail('complexityLimit');
    this.stack.push(frame);
    this.maxDepth = Math.max(this.maxDepth, depth);
  }

  private readUnit(): number {
    const code = this.peek();
    if (!Number.isFinite(code) || code < 0x20) fail();
    this.cursor++;
    if (code !== 0x5c) return code;
    const escape = this.peek();
    this.cursor++;
    switch (escape) {
      case 0x22:
      case 0x5c:
      case 0x2f:
        return escape;
      case 0x62:
        return 0x08;
      case 0x66:
        return 0x0c;
      case 0x6e:
        return 0x0a;
      case 0x72:
        return 0x0d;
      case 0x74:
        return 0x09;
      case 0x75: {
        let unit = 0;
        for (let index = 0; index < 4; index++) {
          const value = hex(this.peek());
          if (value < 0) fail();
          unit = unit * 16 + value;
          this.cursor++;
        }
        return unit;
      }
      default:
        return fail();
    }
  }

  private readString(key: boolean): string {
    if (this.peek() !== 0x22) fail();
    this.cursor++;
    let decoded = '';
    let bytes = 0;
    const cap = key ? this.budget.keyBytes : this.budget.stringBytes;
    while (this.cursor < this.text.length) {
      if (this.peek() === 0x22) {
        this.cursor++;
        return decoded;
      }
      let scalar = this.readUnit();
      if (scalar >= 0xd800 && scalar <= 0xdbff) {
        if (this.peek() === 0x22) fail();
        const low = this.readUnit();
        if (low < 0xdc00 || low > 0xdfff) fail();
        scalar = 0x10000 + (scalar - 0xd800) * 0x400 + low - 0xdc00;
      } else if (scalar >= 0xdc00 && scalar <= 0xdfff) {
        fail();
      }
      if (
        (scalar >= 0xfdd0 && scalar <= 0xfdef) ||
        (scalar & 0xffff) === 0xfffe ||
        (scalar & 0xffff) === 0xffff
      )
        fail();
      bytes += scalar <= 0x7f ? 1 : scalar <= 0x7ff ? 2 : scalar <= 0xffff ? 3 : 4;
      if (bytes > cap) fail('complexityLimit');
      if (key) decoded += String.fromCodePoint(scalar);
    }
    return fail();
  }

  private readNumber(): void {
    const start = this.cursor;
    const advance = (): void => {
      this.cursor++;
      if (this.cursor - start > this.budget.numberChars) fail('complexityLimit');
    };
    const digits = (): void => {
      if (!digit(this.peek())) fail();
      do {
        advance();
      } while (digit(this.peek()));
    };
    if (this.peek() === 0x2d) advance();
    if (this.peek() === 0x30) {
      advance();
      if (digit(this.peek())) fail();
    } else {
      digits();
    }
    if (this.peek() === 0x2e) {
      advance();
      digits();
    }
    if (this.peek() === 0x65 || this.peek() === 0x45) {
      advance();
      if (this.peek() === 0x2b || this.peek() === 0x2d) advance();
      digits();
    }
    if (this.cursor < this.text.length && !delimiter(this.peek())) fail();
    const token = this.text.slice(start, this.cursor);
    const value = Number(token);
    if (!Number.isFinite(value) || JSON.stringify(value) !== token) fail();
  }

  private readLiteral(literal: string): void {
    if (!this.text.startsWith(literal, this.cursor)) fail();
    this.cursor += literal.length;
    if (this.cursor < this.text.length && !delimiter(this.peek())) fail();
  }

  private readValue(): void {
    const code = this.peek();
    if (
      code !== 0x7b &&
      code !== 0x5b &&
      code !== 0x22 &&
      code !== 0x74 &&
      code !== 0x66 &&
      code !== 0x6e &&
      code !== 0x2d &&
      !digit(code)
    )
      fail();
    this.countNode();
    switch (code) {
      case 0x7b:
        this.cursor++;
        this.push({ kind: 'object', state: 'first', members: 0, keys: new Set<string>() });
        break;
      case 0x5b:
        this.cursor++;
        this.push({ kind: 'array', state: 'first', elements: 0 });
        break;
      case 0x22:
        this.readString(false);
        break;
      case 0x74:
        this.readLiteral('true');
        break;
      case 0x66:
        this.readLiteral('false');
        break;
      case 0x6e:
        this.readLiteral('null');
        break;
      default:
        this.readNumber();
    }
  }

  private readObject(frame: tObjectFrame): void {
    const code = this.peek();
    switch (frame.state) {
      case 'first':
        if (code === 0x7d) {
          this.cursor++;
          this.stack.pop();
          return;
        }
        // A nonempty object shares the required-key state.
        frame.state = 'key';
        break;
      case 'key':
        break;
      case 'colon':
        if (code !== 0x3a) fail();
        this.cursor++;
        frame.state = 'value';
        return;
      case 'value':
        frame.state = 'after';
        this.readValue();
        return;
      case 'after':
        if (code === 0x7d) {
          this.cursor++;
          this.stack.pop();
        } else if (code === 0x2c) {
          this.cursor++;
          frame.state = 'key';
        } else {
          fail();
        }
        return;
    }
    const key = this.readString(true);
    if (forbiddenKeys.includes(key)) fail('forbiddenKey');
    if (frame.keys.has(key)) fail('duplicateKey');
    if (++frame.members > this.budget.objectMembers) fail('complexityLimit');
    this.countNode();
    frame.keys.add(key);
    frame.state = 'colon';
  }

  private readArray(frame: tArrayFrame): void {
    const code = this.peek();
    if (frame.state === 'after') {
      if (code === 0x5d) {
        this.cursor++;
        this.stack.pop();
      } else if (code === 0x2c) {
        this.cursor++;
        frame.state = 'value';
      } else {
        fail();
      }
      return;
    }
    if (frame.state === 'first' && code === 0x5d) {
      this.cursor++;
      this.stack.pop();
      return;
    }
    if (++frame.elements > this.budget.arrayElements) fail('complexityLimit');
    frame.state = 'after';
    this.readValue();
  }

  run(): tJsonScanResult {
    this.skipWhitespace();
    this.readValue();
    while (this.stack.length !== 0) {
      this.skipWhitespace();
      const frame = this.stack[this.stack.length - 1];
      if (!frame) throw Error('Missing JSON scanner state');
      if (frame.kind === 'object') this.readObject(frame);
      else this.readArray(frame);
    }
    this.skipWhitespace();
    if (this.cursor !== this.text.length) fail();
    return Object.freeze({ kind: 'ok', nodes: this.nodes, maxDepth: this.maxDepth });
  }
}

export function scanJsonTokens(text: string, budget: iJsonLexicalBudget): tJsonScanResult {
  try {
    return new Scanner(text, budget).run();
  } catch (error) {
    if (!(error instanceof ScanFault)) throw error;
    return Object.freeze({ kind: 'rejected', reason: error.reason });
  }
}

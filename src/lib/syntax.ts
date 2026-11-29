import { Prism } from 'prism-react-renderer';

// prism-react-renderer bundles clike, c, cpp, python, and typescript,
// so we register a lightweight Java grammar extending clike once on load.
if (!Prism.languages.java && Prism.languages.clike) {
  const baseClassName = Prism.languages.clike['class-name'];
  const javaClassNameRule = {
    pattern:
      /(^|[^$\w.])(?:[A-Z]\w*(?:\.[A-Z]\w*)*|\b(?:boolean|byte|char|double|float|int|long|short|void)\b)/,
    lookbehind: true,
    inside: { punctuation: /\./ },
  };
  Prism.languages.java = Prism.languages.extend('clike', {
    'class-name': baseClassName
      ? Array.isArray(baseClassName)
        ? [...baseClassName, javaClassNameRule]
        : [baseClassName, javaClassNameRule]
      : javaClassNameRule,
    keyword:
      /\b(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|exports|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|module|native|new|non-sealed|null|open|opens|package|permits|private|protected|provides|public|record|requires|return|sealed|short|static|strictfp|super|switch|synchronized|this|throw|throws|to|transient|transitive|try|uses|var|void|volatile|while|with|yield)\b/,
    number:
      /\b0b[01][01_]*L?\b|\b0x(?:[\da-f_]*\.[\da-f_p+-]+|[\da-f_]+)\b|(?:\b\d[\d_]*(?:\.[\d_]*)?|\B\.\d[\d_]*)(?:e[+-]?\d[\d_]*)?[dfl]?/i,
    operator: {
      pattern: /(^|[^.])(?:<<=?|>>>?=?|->|--|\+\+|&&|\|\||::|[?:~]|[-+*/%&|^!=<>]=?)/m,
      lookbehind: true,
    },
  });
}

export interface TokenizedChar {
  char: string;
  index: number;
  types: string[];
}

export interface TokenizedLine {
  lineIndex: number;
  chars: TokenizedChar[];
  newlineIndex: number | null;
}

type PrismTokenNode =
  | string
  | {
      type: string;
      content: PrismTokenNode | PrismTokenNode[];
      alias?: string | string[];
    };

function flattenTokens(
  nodes: PrismTokenNode[],
  parentTypes: string[],
  out: Array<{ text: string; types: string[] }>
): void {
  for (const node of nodes) {
    if (typeof node === 'string') {
      if (node.length > 0) {
        out.push({ text: node, types: parentTypes });
      }
      continue;
    }

    const aliases = Array.isArray(node.alias)
      ? node.alias
      : node.alias
        ? [node.alias]
        : [];
    const nextTypes = [...parentTypes, node.type, ...aliases];

    if (typeof node.content === 'string') {
      if (node.content.length > 0) {
        out.push({ text: node.content, types: nextTypes });
      }
    } else if (Array.isArray(node.content)) {
      flattenTokens(node.content as PrismTokenNode[], nextTypes, out);
    } else {
      flattenTokens([node.content as PrismTokenNode], nextTypes, out);
    }
  }
}

export function tokenizeSnippetCode(code: string, language: string): TokenizedLine[] {
  const normalized = code.replace(/\r\n/g, '\n');
  const grammar = Prism.languages[language] ?? Prism.languages.clike ?? Prism.languages.plaintext;
  const rawTokens = Prism.tokenize(normalized, grammar) as PrismTokenNode[];

  const flatSegments: Array<{ text: string; types: string[] }> = [];
  flattenTokens(rawTokens, [], flatSegments);

  const lines: TokenizedLine[] = [{ lineIndex: 0, chars: [], newlineIndex: null }];
  let cursor = 0;

  for (const segment of flatSegments) {
    for (const ch of segment.text) {
      if (ch === '\n') {
        lines[lines.length - 1].newlineIndex = cursor;
        cursor++;
        lines.push({
          lineIndex: lines.length,
          chars: [],
          newlineIndex: null,
        });
      } else {
        lines[lines.length - 1].chars.push({
          char: ch,
          index: cursor,
          types: segment.types,
        });
        cursor++;
      }
    }
  }

  return lines;
}

const TOKEN_CLASS_MAP: Record<string, string> = {
  keyword: 'syn-keyword',
  builtin: 'syn-builtin',
  'class-name': 'syn-keyword',
  function: 'syn-default',
  string: 'syn-string',
  char: 'syn-string',
  number: 'syn-number',
  boolean: 'syn-number',
  comment: 'syn-comment',
  prolog: 'syn-comment',
  operator: 'syn-operator',
  punctuation: 'syn-punctuation',
  variable: 'syn-default',
  constant: 'syn-number',
};

export function getTokenColorClass(types: string[]): string {
  for (let i = types.length - 1; i >= 0; i--) {
    const matched = TOKEN_CLASS_MAP[types[i]];
    if (matched) return matched;
  }
  return 'syn-default';
}

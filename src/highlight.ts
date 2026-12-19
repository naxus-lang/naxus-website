// The Markdown renderer and the live example tabs use the same token classes.
const syntax = {
  nx: /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*|@\w+|\b\d+(?:\.\d+)?\b|\b\w+\b)/g,
  toml: /("(?:\\.|[^"\\])*"|'[^']*'|#.*|\[[\w.-]+\]|[\w-]+(?:\.\d+)?)/g,
  sh: /("(?:\\.|[^"\\])*"|'[^']*'|#.*|https?:\/\/\S+|\$[A-Za-z_]\w*|&&|--?[\w-]+|[\w./-]+)/g,
};
type Language = keyof typeof syntax;

export function tokens(line: string, language: Language = 'nx') {
  const parts = line.split(syntax[language]).filter(Boolean);
  return parts.map((value, i) => {
    let kind = '';
    const next = parts[i + 1] ?? '';
    if (/^['"]/.test(value)) kind = 'lit';
    else if (/^(#|\/\/)/.test(value)) kind = 'comment';
    else if (/^\d/.test(value)) kind = 'num';
    else if (language === 'sh') {
      if (value.startsWith('-')) kind = 'key';
      else if (/^https?:/.test(value)) kind = 'lit';
      else if (value.startsWith('$') || next.startsWith('=')) kind = 'type';
      else if (
        /^[\w./]/.test(value) &&
        (i === 0 || (i === 1 && !parts[i - 1].trim()) || parts[i - 1].endsWith('('))
      )
        kind = 'fn';
      else if (parts[i - 2] === 'naxus' || parts[i - 2] === 'mise') kind = 'type';
    } else if (language === 'toml') {
      if (value.startsWith('[')) kind = 'type';
      else if (/^\s*=/.test(next)) kind = 'fn';
      else if (/^(true|false)$/.test(value)) kind = 'key';
    } else if (
      /^(class|return|private|public|let|const|from|import|async|await|this|if|else|new|for|of|while|true|false|null|void|string|int|bool)$/.test(
        value,
      )
    )
      kind = 'key';
    else if (/^[A-Z@]/.test(value)) kind = 'type';
    else if (/^\w/.test(value) && /^\s*\(/.test(next)) kind = 'fn';
    return { kind, value };
  });
}

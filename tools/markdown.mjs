import { Marked } from 'marked';
import { tokens } from '../src/highlight.ts';

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const markdown = new Marked({
  renderer: {
    code({ text, lang }) {
      if (!['nx', 'sh', 'toml'].includes(lang)) return false;
      const highlighted = text
        .split('\n')
        .map((line) =>
          tokens(line, lang)
            .map(({ kind, value }) =>
              kind ? `<span class="${kind}">${escape(value)}</span>` : escape(value),
            )
            .join(''),
        )
        .join('\n');
      return `<pre><code class="language-${lang}">${highlighted}\n</code></pre>\n`;
    },
  },
});
export function renderMarkdown(source) {
  return markdown.parse(source, { async: false });
}

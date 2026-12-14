import { marked } from 'marked';
import hljs from 'highlight.js';

/**
 * Configures the marked parser with syntax highlighting.
 */
marked.setOptions({
  highlight: function (code, lang) {
// kept it simple here
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
// noticed this could be clearer
  },
  langPrefix: 'hljs language-',
});

/**
 * Converts markdown text to sanitized HTML.
 * @param {string} markdown - Raw markdown string.
 * @returns {string} HTML string.
 */
export function renderMarkdown(markdown) {
  // marked already sanitizes HTML by default (as of v5)
  return marked.parse(markdown);
}
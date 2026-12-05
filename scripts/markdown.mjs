// Markdown and HTML fragments for README.md. Kept apart from build.mjs so the
// self-check can exercise them without a network.
//
// Registry text is human-maintained; repository descriptions come from the
// GitHub API and are treated as untrusted: escapeText neutralises every
// character that GitHub Markdown or its HTML sanitizer would interpret.

export const cell = (s) => String(s).replace(/\|/g, '\\|');
export const link = (text, url) => `[${cell(text)}](${url})`;

export const escapeText = (s) =>
  String(s)
    .replace(/[\r\n]+/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/([\\`*_[\]()#!|~])/g, '\\$1')
    .trim();

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The dark asset is the <img> fallback: it carries its own background, so it
// stays legible on clients that ignore <source>.
export function themedImage(base, alt) {
  return [
    '<picture>',
    `  <source media="(prefers-color-scheme: light)" srcset="assets/${base}-light.svg">`,
    `  <img src="assets/${base}.svg" width="100%" alt="${attr(alt)}">`,
    '</picture>',
  ].join('\n');
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const byName = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'en') || a.name.localeCompare(b.name, 'en');

// index: array of { name, url, description, language, fork, archived }, or null
// when the GitHub API could not be read.
// `hiddenCount` is how many public repositories data/profile.json keeps off the
// page. They are counted in the summary, so the list never claims to be complete.
export function repoIndexBlock(index, publicRepos, hiddenCount = 0) {
  if (!Array.isArray(index)) {
    return 'Repository index: UNKNOWN (the GitHub API could not be read).';
  }
  const own = index.filter((r) => !r.fork).sort(byName);
  const forks = index.filter((r) => r.fork).sort(byName);
  const counts = `${own.length} own, ${plural(forks.length, 'fork', 'forks')}`;
  const summary = hiddenCount
    ? `${plural(index.length, 'public repository', 'public repositories')} listed, ${hiddenCount} not shown: ${counts}`
    : `All ${plural(index.length, 'public repository', 'public repositories')}: ${counts}`;
  const head = '| Repository | Language | Description |';
  const rule = '| :--- | :--- | :--- |';
  const body = own.map((r) => {
    const name = `[${escapeText(r.name)}](${r.url})${r.archived ? ' · archived' : ''}`;
    const language = r.language ? escapeText(r.language) : '-';
    const description = r.description ? escapeText(r.description) : '-';
    return `| ${name} | ${language} | ${description} |`;
  });
  const forkLine = forks.length
    ? `\n\nForks: ${forks.map((r) => `[${escapeText(r.name)}](${r.url})`).join(' · ')}`
    : '';
  const found = index.length + hiddenCount;
  const mismatch = publicRepos !== 'UNKNOWN' && found !== publicRepos
    ? `\n\nThe index lists ${found} repositories; the profile reports ${publicRepos}.`
    : '';
  return `<details>\n<summary>${summary}</summary>\n\n${[head, rule, ...body].join('\n')}${forkLine}${mismatch}\n\n</details>`;
}

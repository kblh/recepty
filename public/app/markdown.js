import { safeUrl } from './text.js';
import { append } from './ui/dom.js';

// Pure part: Block[] (text + resolved links, see scripts/lib/build-data.js) -> tree of
//   {t:'p', c:[inline]} | {t:'ul', items:[[inline]]}
//   inline = {t:'text',v} | {t:'br'} | {t:'strong'|'em', c:[inline]} | {t:'a', href, c:[inline], external}
// Only these node types exist, so nothing from the data can become markup.
const linkHref = (b) => (b.kind === 'recipe' ? `#/recept/${encodeURIComponent(b.id)}` : `#/surovina/${encodeURIComponent(b.id)}`);

function inlineText(s) {
  const out = [];
  const re = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|(https?:\/\/[^\s<>"')\]]+)/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: 'text', v: s.slice(last, m.index) });
    if (m[1] != null) out.push({ t: 'strong', c: [{ t: 'text', v: m[1] }] });
    else if (m[2] != null) out.push({ t: 'em', c: [{ t: 'text', v: m[2] }] });
    else out.push({ t: 'a', href: m[3], c: [{ t: 'text', v: m[3] }], external: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
  return out;
}

export function toTree(blocks) {
  // 1) lines of inline nodes
  const lines = [[]];
  for (const b of blocks) {
    if (b.type === 'link') { lines.at(-1).push({ t: 'a', href: linkHref(b), c: [{ t: 'text', v: b.label }], external: false }); continue; }
    b.value.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines.at(-1).push(...inlineText(part));
    });
  }
  // 2) group: blank line ends a paragraph; "- " lines form lists
  const tree = [];
  let para = null, list = null;
  const flush = () => { para = null; list = null; };
  for (const line of lines) {
    if (!line.length) { flush(); continue; }
    const first = line[0];
    const bullet = first.t === 'text' && /^[-*]\s+/.test(first.v);
    if (bullet) {
      const item = [{ ...first, v: first.v.replace(/^[-*]\s+/, '') }, ...line.slice(1)].filter((n) => n.t !== 'text' || n.v);
      if (!list) { list = { t: 'ul', items: [] }; tree.push(list); para = null; }
      list.items.push(item);
    } else if (para) { para.c.push({ t: 'br' }, ...line); }
    else { para = { t: 'p', c: [...line] }; tree.push(para); list = null; }
  }
  return tree;
}

function inlineDom(n) {
  if (n.t === 'br') return document.createElement('br');
  if (n.t === 'text') return document.createTextNode(n.v);
  const tag = n.t === 'a' ? 'a' : n.t;
  const e = document.createElement(tag);
  if (n.t === 'a') {
    if (n.external) { if (!safeUrl(n.href)) return document.createTextNode(n.href); e.target = '_blank'; e.rel = 'noopener noreferrer'; }
    e.setAttribute('href', n.href);
  }
  append(e, n.c.map(inlineDom));
  return e;
}

export function renderBlocks(blocks) {
  const frag = document.createDocumentFragment();
  for (const n of toTree(blocks)) {
    if (n.t === 'p') frag.append(append(document.createElement('p'), n.c.map(inlineDom)));
    else {
      const ul = document.createElement('ul');
      for (const item of n.items) ul.append(append(document.createElement('li'), item.map(inlineDom)));
      frag.append(ul);
    }
  }
  return frag;
}

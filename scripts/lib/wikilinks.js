// parseWikilinks(text) -> ({type:'text',value} | {type:'link',target,label})[]
export function parseWikilinks(text) {
  const out = [];
  const re = /\[\[([^\[\]\n]+?)\]\]/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
    const [target, alias] = m[1].split('|');
    out.push({ type: 'link', target: target.trim(), label: (alias ?? target).trim() });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

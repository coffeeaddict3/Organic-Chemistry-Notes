
function qs(sel){return document.querySelector(sel)}
function qsa(sel){return Array.from(document.querySelectorAll(sel))}
function highlight(term){
  // remove existing highlights
  qsa('mark.__hl').forEach(m=>{
    const t = document.createTextNode(m.textContent);
    m.replaceWith(t);
  });
  if(!term) return;
  const walker = document.createTreeWalker(qs('#content'), NodeFilter.SHOW_TEXT, {
    acceptNode: (node)=>{
      if(!node.nodeValue) return NodeFilter.FILTER_REJECT;
      if(node.nodeValue.trim().length===0) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
  let node;
  let firstHit = null;
  while((node = walker.nextNode())){
    const txt = node.nodeValue;
    if(!re.test(txt)) continue;
    re.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    let m;
    while((m = re.exec(txt))){
      const before = txt.slice(last, m.index);
      if(before) frag.appendChild(document.createTextNode(before));
      const mk = document.createElement('mark');
      mk.className='__hl';
      mk.textContent = m[0];
      frag.appendChild(mk);
      if(!firstHit) firstHit = mk;
      last = m.index + m[0].length;
    }
    const after = txt.slice(last);
    if(after) frag.appendChild(document.createTextNode(after));
    node.parentNode.replaceChild(frag, node);
  }
  if(firstHit) firstHit.scrollIntoView({behavior:'smooth', block:'center'});
}
function bindSearch(){
  const input = qs('#searchInput');
  const btn = qs('#searchBtn');
  const run = ()=>highlight(input.value.trim());
  if(input) input.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ run(); }});
  if(btn) btn.addEventListener('click', run);
  // URL param ?q=
  const url = new URL(window.location.href);
  const q = url.searchParams.get('q');
  if(q && input){ input.value = q; run(); }
}
document.addEventListener('DOMContentLoaded', bindSearch);

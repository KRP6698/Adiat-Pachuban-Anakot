
export function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.style.cssText='position:fixed;right:12px;bottom:12px;background:var(--surface);color:var(--text);border:1px solid var(--ring);padding:10px 12px;border-radius:10px;z-index:9999;box-shadow:0 10px 20px rgba(0,0,0,.15)'; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),4200); }

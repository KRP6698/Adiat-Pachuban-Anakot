
const LS_KEY='theme';
function applyTheme(t){ document.documentElement.setAttribute('data-theme', t); localStorage.setItem(LS_KEY, t); const btn=document.getElementById('theme-toggle'); if(btn) btn.textContent = t==='dark' ? '🌙' : '☀️'; }
const saved=localStorage.getItem(LS_KEY);
const prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(saved||(prefersDark?'dark':'light'));
document.getElementById('theme-toggle')?.addEventListener('click',()=>{ const cur=document.documentElement.getAttribute('data-theme'); applyTheme(cur==='dark'?'light':'dark'); });

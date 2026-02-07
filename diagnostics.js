
import { sb } from './supabase.js';
import { toast } from './ui.js';
function checkKeys(){
  const urlOk = !/YOUR_PROJECT\.supabase\.co$/.test(sb.supabaseUrl||'');
  const keyOk = !/YOUR_ANON_PUBLIC_KEY$/.test(sb.supabaseKey||'');
  if(!urlOk || !keyOk){ console.warn('[Diagnostics] Missing Supabase URL/Anon Key'); toast('⚠️ ตั้งค่า SUPABASE_URL/ANON_KEY ให้ถูกต้องใน env.js'); }
}
function checkDom(){ ['auth-modal','auth-form','post-form','feed'].forEach(id=>{ if(!document.getElementById(id)) console.warn(`[Diagnostics] Missing DOM #${id}`); }); }
const { data:{ subscription } } = sb.auth.onAuthStateChange((event)=>{ console.log('[AuthEvent]', event); });
window.addEventListener('unload', ()=> subscription.unsubscribe());
window.addEventListener('load', ()=>{ checkKeys(); checkDom(); });

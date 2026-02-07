
import { sb, currentUser } from './supabase.js';
import { toast } from './ui.js';
const loginBtn=document.getElementById('login-btn');
const signupBtn=document.getElementById('signup-btn');
const googleBtn=document.getElementById('google-btn');
const facebookBtn=document.getElementById('facebook-btn');
const logoutBtn=document.getElementById('logout-btn');
const logoutScope=document.getElementById('logout-scope');
const changePassBtn=document.getElementById('change-pass-btn');
const loggedInUser=document.getElementById('logged-in-user');
const authModal=document.getElementById('auth-modal');
const authForm=document.getElementById('auth-form');
const authError=document.getElementById('auth-error');
const submitLogin=document.getElementById('submit-login');
const submitSignup=document.getElementById('submit-signup');
const submitReset=document.getElementById('submit-reset');
const submitGoogle=document.getElementById('submit-google');
const submitFacebook=document.getElementById('submit-facebook');
const passModal=document.getElementById('password-modal');
const passForm=document.getElementById('password-form');

const { data:{ subscription } } = sb.auth.onAuthStateChange(async (event) => {
  if(event==='SIGNED_IN' || event==='SIGNED_OUT' || event==='USER_UPDATED') await refreshAuthUI();
});
window.addEventListener('unload', ()=> subscription.unsubscribe());

async function refreshAuthUI(){
  const user=await currentUser(); const isLogged=!!user; loggedInUser.textContent=''; authError.textContent='';
  if(isLogged){
    try { const { data: profile } = await sb.from('profiles').select('display_name, username').eq('id', user.id).single();
      loggedInUser.textContent = profile?.display_name || profile?.username || user.email || 'ผู้ใช้'; }
    catch(e){ console.warn('Load profile failed', e); }
    loginBtn?.classList.add('hidden'); signupBtn?.classList.add('hidden'); googleBtn?.classList.add('hidden'); facebookBtn?.classList.add('hidden'); changePassBtn?.classList.remove('hidden'); logoutBtn?.classList.remove('hidden'); logoutScope?.classList.remove('hidden');
    const hasEmailIdentity = (user?.identities||[]).some(i=>i.provider==='email'); if(!hasEmailIdentity){ changePassBtn?.classList.add('hidden'); }
  } else {
    loginBtn?.classList.remove('hidden'); signupBtn?.classList.remove('hidden'); googleBtn?.classList.remove('hidden'); facebookBtn?.classList.remove('hidden'); changePassBtn?.classList.add('hidden'); logoutBtn?.classList.add('hidden'); logoutScope?.classList.add('hidden');
  }
}

loginBtn?.addEventListener('click',()=>authModal?.showModal());
signupBtn?.addEventListener('click',()=>authModal?.showModal());
submitGoogle?.addEventListener('click',()=>signInWithProvider('google'));
googleBtn?.addEventListener('click',()=>signInWithProvider('google'));
submitFacebook?.addEventListener('click',()=>signInWithProvider('facebook'));
facebookBtn?.addEventListener('click',()=>signInWithProvider('facebook'));

logoutBtn?.addEventListener('click', async ()=>{ const scope = logoutScope?.value || 'global'; const { error } = await sb.auth.signOut({ scope }); if(error){ alert(error.message); } else { toast(scope==='global'?'ออกจากระบบทุกอุปกรณ์แล้ว':'ออกจากระบบแล้ว'); } });

function validateEmail(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email)); }
function validatePassword(pw){ return typeof pw==='string' && pw.length>=8; }

submitLogin?.addEventListener('click',async(e)=>{
  e.preventDefault(); const fd=new FormData(authForm); const email=String(fd.get('email')||'').trim(); const password=String(fd.get('password')||'');
  if(!validateEmail(email)){ authError.textContent='รูปแบบอีเมลไม่ถูกต้อง'; return; }
  if(!validatePassword(password)){ authError.textContent='รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'; return; }
  const { error }=await sb.auth.signInWithPassword({ email, password });
  if(error){ authError.textContent = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีนี้ใช้การเข้าสู่ระบบแบบโซเชียล'; return; }
  authModal?.close(); await refreshAuthUI(); toast('เข้าสู่ระบบสำเร็จ');
});

submitSignup?.addEventListener('click',async(e)=>{
  e.preventDefault(); const fd=new FormData(authForm); const email=String(fd.get('email')||'').trim(); const password=String(fd.get('password')||'');
  if(!validateEmail(email)){ authError.textContent='รูปแบบอีเมลไม่ถูกต้อง'; return; }
  if(!validatePassword(password)){ authError.textContent='รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'; return; }
  const { error }=await sb.auth.signUp({ email, password }); if(error){ authError.textContent=error.message; } else toast('สมัครสมาชิกสำเร็จ โปรดตรวจอีเมลยืนยัน');
});

submitReset?.addEventListener('click',async(e)=>{
  e.preventDefault(); const fd=new FormData(authForm); const email=String(fd.get('email')||'').trim(); if(!validateEmail(email)){ authError.textContent='รูปแบบอีเมลไม่ถูกต้อง'; return; }
  const { error }=await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset.html' });
  if(error) authError.textContent=error.message; else toast('ส่งลิงก์รีเซ็ตรหัสผ่านไปที่อีเมลแล้ว');
});

function signInWithProvider(provider){ sb.auth.signInWithOAuth({ provider, options:{ redirectTo: window.location.origin + '/profile.html' } }); }

// Change password
changePassBtn?.addEventListener('click',async()=>{ const user=await currentUser(); if(!user){ alert('ต้องเข้าสู่ระบบ'); return;} passModal?.showModal(); });

passForm?.addEventListener('submit', async(e)=>{ e.preventDefault(); const fd=new FormData(passForm); const current=String(fd.get('current')||''); const next=String(fd.get('new')||''); const confirm=String(fd.get('confirm')||''); if(next!==confirm){ alert('รหัสผ่านใหม่ไม่ตรงกัน'); return; } if(!validatePassword(next)){ alert('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'); return; }
  const user=await currentUser(); const hasEmailIdentity = (user?.identities||[]).some(i=>i.provider==='email'); if(!hasEmailIdentity){ alert('บัญชีนี้เป็นโซเชียลล็อกอิน จึงไม่มีรหัสผ่านให้เปลี่ยน'); return; }
  const { error:signinErr }=await sb.auth.signInWithPassword({ email:user.email, password: current }); if(signinErr){ alert('รหัสผ่านปัจจุบันไม่ถูกต้อง'); return; }
  const { error }=await sb.auth.updateUser({ password: next }); if(error){ alert(error.message); return; }
  passModal?.close(); toast('เปลี่ยนรหัสผ่านสำเร็จ');
});

window.addEventListener('load', refreshAuthUI);

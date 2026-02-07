
import './env.js';
import { toast } from './ui.js';
export async function sendEmail({ to, subject, html }){
  if(!window.env?.ENABLE_EMAIL_NOTIF){ return; }
  try{
    const res = await fetch('/functions/v1/notify-email', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ to, subject, html }) });
    if(!res.ok){ const t=await res.text(); throw new Error(t); }
    toast('📧 ส่งอีเมลแจ้งเตือนแล้ว');
  }catch(err){ console.error('[EmailNotif] Failed', err); toast('⚠️ ส่งอีเมลไม่สำเร็จ'); }
}

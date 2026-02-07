
import { sb, currentUser } from './supabase.js';
import { toast } from './ui.js';
const bellBtn=document.getElementById('bell-btn');
const bellModal=document.getElementById('bell-modal');
const bellList=document.getElementById('bell-list');
const notifCount=document.getElementById('notif-count');
let notifChannel=null; let myUserId=null; let unseen=0;

async function loadRecent(){
  const me=await currentUser(); if(!me) return;
  const { data }=await sb.from('notifications').select('*, profiles!notifications_actor_id_fkey(display_name)').eq('recipient_id', me.id).order('created_at', { ascending:false }).limit(30);
  renderList(data||[]);
}
function renderList(list){ bellList.innerHTML=(list||[]).map(n=>`<li>${formatNotif(n)}</li>`).join(''); }
function formatNotif(n){
  if(n.type==='post_created') return `โพสต์ใหม่จาก ${n.profiles?.display_name||'ผู้ใช้'}`;
  if(n.type==='comment_added') return `มีคอมเมนต์ใหม่ในโพสต์ของคุณ`;
  if(n.type==='post_liked') return `มีคนถูกใจโพสต์ของคุณ`;
  return 'กิจกรรมใหม่';
}

export async function subscribeNotifications(){
  const me=await currentUser(); if(!me){ unsubscribe(); return; }
  myUserId=me.id;
  // ปิดของเดิม
  if(notifChannel){ try{ sb.removeChannel(notifChannel); }catch(e){} }
  // เปิดช่องใหม่ กรอง recipient_id
  notifChannel = sb.channel('notif-'+myUserId)
    .on('postgres_changes', { event:'INSERT', schema:'public', table:'notifications', filter:`recipient_id=eq.${myUserId}` }, (payload)=>{
      unseen+=1; notifCount.style.display='inline-block'; notifCount.textContent=String(unseen);
      toast('🔔 มีการแจ้งเตือนใหม่');
      // เติมรายการล่าสุด
      const item=payload.new; const li=document.createElement('li'); li.textContent=formatNotif(item); bellList.prepend(li);
    })
    .subscribe();
}
function unsubscribe(){ if(notifChannel){ try{ sb.removeChannel(notifChannel); }catch(e){} notifChannel=null; }
  notifCount.style.display='none'; notifCount.textContent=''; unseen=0; }

bellBtn?.addEventListener('click', async()=>{ const me=await currentUser(); if(!me){ alert('ต้องเข้าสู่ระบบ'); return;} await loadRecent(); bellModal?.showModal(); unseen=0; notifCount.style.display='none'; notifCount.textContent=''; });

// เปิด subscribe เมื่อโหลดหน้า และปรับตามการเปลี่ยนสถานะ
window.addEventListener('load', subscribeNotifications);
sb.auth.onAuthStateChange(async (event)=>{ if(event==='SIGNED_IN') subscribeNotifications(); else if(event==='SIGNED_OUT') unsubscribe(); });

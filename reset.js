
import { sb } from './supabase.js';
import { toast } from './ui.js';
const form = document.getElementById('reset-form');
const statusEl = document.getElementById('status');

// ฟังอีเวนต์ PASSWORD_RECOVERY ตามเอกสาร Supabase
const { data:{ subscription } } = sb.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') {
    statusEl.textContent = 'ตรวจสอบสิทธิ์สำเร็จ กรุณาตั้งรหัสผ่านใหม่';
  }
});

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const next = String(fd.get('new')||'');
  const confirm = String(fd.get('confirm')||'');
  if (next !== confirm) { alert('รหัสผ่านใหม่ไม่ตรงกัน'); return; }
  if (next.length < 8) { alert('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'); return; }
  const { error } = await sb.auth.updateUser({ password: next });
  if (error) { alert(error.message); return; }
  toast('อัปเดตรหัสผ่านสำเร็จ');
  statusEl.textContent = 'สำเร็จ! สามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่';
});

window.addEventListener('unload', () => subscription.unsubscribe());

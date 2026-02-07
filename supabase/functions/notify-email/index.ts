
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
Deno.serve(async (req: Request) => {
  if (!RESEND_API_KEY) return new Response(JSON.stringify({ error:'Missing RESEND_API_KEY' }), { status:500 });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error:'Method not allowed' }), { status:405 });
  const { to, subject, html } = await req.json();
  const res = await fetch('https://api.resend.com/emails', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${RESEND_API_KEY}` }, body: JSON.stringify({ from:'notify@yourdomain.com', to, subject, html })
  });
  const data = await res.json();
  return new Response(JSON.stringify(data), { status: res.ok?200:500, headers:{ 'Content-Type':'application/json' } });
});

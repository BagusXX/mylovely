// Pesan saat navigasi gagal. Jangan simpan foto, video, surat, atau respons ke Cache Storage.
// Ikon PNG disimpan sebagai teks base64 (.png.b64) di repo; sajikan hasil decode-nya
// sebagai PNG asli saat browser meminta icons/*.png.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method === 'GET' && /\/icons\/tiket-(192|512|maskable)\.png$/.test(new URL(req.url).pathname)) {
    event.respondWith(fetch(req.url + '.b64').then(async res => {
      if (!res.ok) return res;
      const bin = atob((await res.text()).trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new Response(bytes, {headers: {'Content-Type': 'image/png'}});
    }));
    return;
  }
  if (req.method !== 'GET' || req.mode !== 'navigate' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(req).catch(() => new Response(`<!doctype html>
<html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>My Lovely · Sedang berhenti</title>
<style>body{background:#0e2a1e;color:#fff5dd;display:grid;place-items:center;margin:0;min-height:100svh;font:1rem/1.55 system-ui}main{max-width:23em;padding:24px;text-align:center}h1{font:2.1em/1.15 Georgia,serif}button{margin-top:1em;border:0;background:#ffcf4c;color:#0e2a1e;border-radius:14px;font:inherit;font-weight:700;padding:14px 32px}</style>
<main><h1>Berhenti sebentar, ya.</h1><p>Sambungkan lagi ke internet untuk melanjutkan perjalanan.</p>
<button onclick="location.reload()">Coba lagi</button></main></html>`,
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});

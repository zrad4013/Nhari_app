// النسخة ديال الويب (آيفون): التجربة، التفعيل، والتركيب على الشاشة الرئيسية.
(() => {
  const PUB = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEUzrT3ek5f87/X5nxIfY+9Jzg9GubeLRbOnHJBwiXbBhR1hy6kXBYfsTwRMRPamgyYa0OJXu24V3RVcQA3xIi4g==', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', TRIAL = 14;
  const get = k => { try { return localStorage.getItem('nhari:' + k) } catch { return null } };
  const put = (k, v) => { try { localStorage.setItem('nhari:' + k, v) } catch {} };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});

  // Safari والتطبيق المركب عندهم تخزين مفروق: ما كنخليوش التسجيل حتى يتركب.
  if (navigator.standalone === false) {
    addEventListener('DOMContentLoaded', () => {
      document.body.innerHTML = `<style>.i{max-width:460px;margin:auto;padding:max(28px,env(safe-area-inset-top)) 20px 40px}.i img{width:92px;border-radius:22px;display:block}.i h1{font-size:30px;line-height:1.3;margin:16px 0 4px}.i ol{padding:0;list-style:none;display:grid;gap:12px;margin:20px 0}.i li{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px 16px}.i svg{width:24px;height:24px;vertical-align:-6px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}</style>
      <div class="i"><img src="icon-180.png" alt=""><h1>ركب نهاري فالآيفون</h1><p>كيبان فالشاشة الرئيسية وكيخدم حتى بلا إنترنت.</p><ol><li>حل هاد الصفحة ف <b>Safari</b>.</li><li>ورك على زر المشاركة <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>. إلا ما بانش، كاين وسط <bdi><b>⋯</b></bdi>.</li><li>هبط وورك <bdi><b>Add to Home Screen</b></bdi> (<bdi>Sur l'écran d'accueil</bdi>).</li><li>ورك <b>Add</b>، وحل نهاري من الشاشة الرئيسية.</li></ol><p class="mut" dir="ltr">Installer : Safari, bouton Partager, « Sur l'écran d'accueil », Ajouter.</p></div>`;
    });
  }

  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let dev = get('dev');
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(dev || '')) {
    dev = [...crypto.getRandomValues(new Uint8Array(10))].map(b => ABC[b & 31]).join('');
    put('dev', dev);
  }
  async function check(key) {
    try {
      const [e, sig, x] = key.replace(/\s/g, '').split('.');
      if (x !== undefined || !/^\d{1,8}$/.test(e)) return -1;
      const exp = +e, raw = bytes(sig.replace(/-/g, '+').replace(/_/g, '/'));
      const k = await crypto.subtle.importKey('spki', bytes(PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, raw, new TextEncoder().encode(`nhari|${dev}|${exp}`));
      return ok ? exp : -1;
    } catch { return -1 }
  }
  let exp = -1, ready = false;
  check(get('key') || '').then(e => { exp = e; ready = true });

  window.NhariApp = {
    bars(dark) { document.getElementById('tc').content = dark ? '#101c38' : '#ffffff' },
    copy(t) {
      const old = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove() };
      navigator.clipboard ? navigator.clipboard.writeText(t).catch(old) : old();
    },
    license() {
      const now = Date.now(), first = +get('first') || now, seen = Math.max(now, +get('seen') || 0);
      put('first', first); put('seen', seen);
      const d = new Date(seen), today = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
      const paid = exp === 0 || exp >= today, left = Math.max(0, TRIAL - Math.floor((seen - first) / 864e5));
      return JSON.stringify({ device: dev, paid, exp, left, ok: !ready || paid || left > 0 });
    },
    async activate(key) {
      const e = await check(key);
      if (e < 0) return false;
      exp = e; put('key', key); return true;
    }
  };
})();

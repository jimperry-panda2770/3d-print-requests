'use strict';
// Everything the owner keeps: its shape, its rules, and how it is saved, locked, cleared and backed up. Also how a request is packed into a message.
// Nothing here uses the internet.
{
const KEY = '3d-print-requests.data', two = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, at = s => new Date(s + 'T12:00');
const today = () => iso(new Date()), plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); }, gap = (a, b) => Math.round((at(b) - at(a)) / 864e5);
const monthsBack = n => { const d = new Date(), day = d.getDate(); d.setHours(12); d.setDate(1); d.setMonth(d.getMonth() - n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
const id = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const COLORS = ['As shown', 'Any color', 'Black', 'White', 'Gray', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink', 'Brown', 'Gold', 'Silver', 'Clear'], MAX = 20;
const fresh = () => ({ v: 1, made: today(), owner: null, set: { name: '', keep: 12, backup: '', ask: '' }, link: null, people: [], printers: [], colors: [...COLORS], reqs: [] });

/* ---------- Checking: a message, a backup or damaged data can never bring in anything but these fields ---------- */
const S = (x, n = 60) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim().slice(0, n) : '', N = (x, max = 9e15) => Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : 0, I = (x, max) => Math.round(N(x, max));
const okId = x => /^[A-Za-z0-9-]{1,60}$/.test(x) ? x : '', D8 = x => /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(at(x)) ? x : '', L = x => Array.isArray(x) ? x : [], one = (x, set, or) => set.includes(x) ? x : or;
const pass = x => x && typeof x === 'object' && x.salt && x.hash ? { salt: S(x.salt, 60), hash: S(x.hash, 60), iter: I(x.iter, 2e6) } : null;
// Only secure web addresses, with no sign-in details tucked inside
const web = x => { try { const u = new URL(String(x).trim().replace(/^http:/i, 'https:')); return u.protocol === 'https:' && !u.username && !u.password && !u.port && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/i.test(u.hostname) && u.href.length <= 500 ? u : null; } catch { return null; } };
const site = x => web(x)?.hostname.replace(/^www\./, '') || '';
const nice = s => { try { s = decodeURIComponent(s); } catch { /* keep as it is */ } return S(s.replace(/\.(html?|php|stl|3mf|step)$/i, '').replace(/[-_+]+/g, ' ').replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()).replace(/\b(\d)d\b/g, '$1D'), 80); };
// What people type or paste: a link inside any text, or just a MakerWorld number
function model(text) {
  const t = String(text || '').trim(); let m; if (/^#?[1-9]\d{3,9}$/.test(t)) return { url: 'https://makerworld.com/en/models/' + t.replace('#', ''), num: t.replace('#', ''), name: '' };
  m = t.match(/https?:\/\/[^\s<>"']+/i) || t.match(/(?:^|\s)((?:www\.)?[a-z0-9-]+\.(?:com|org|net|io|xyz)\/[^\s<>"']+)/i); if (!m) return null; const u = web((m[1] ? 'https://' + m[1] : m[0]).replace(/[).,;!?]+$/, '')); if (!u) return null; const h = site(u.href), p = u.pathname;
  if (/(^|\.)makerworld\.com(\.cn)?$/.test(h) && (m = p.match(/\/models\/(\d+)(?:-([^/]+))?/))) return { url: `https://${h}/en/models/${m[1]}${m[2] ? '-' + m[2] : ''}`, num: m[1], name: nice(m[2] || '') };
  if (h === 'printables.com' && (m = p.match(/\/model\/(\d+)(?:-([^/]+))?/))) return { url: `https://www.printables.com/model/${m[1]}${m[2] ? '-' + m[2] : ''}`, num: m[1], name: nice(m[2] || '') };
  if (h === 'thingiverse.com' && (m = p.match(/\/thing:(\d+)/))) return { url: 'https://www.thingiverse.com/thing:' + m[1], num: m[1], name: '' };
  const last = p.split('/').filter(Boolean).pop() || '', num = (last.match(/(?:^|[-_])(\d{4,10})(?=$|[-_])/) || [])[1] || ''; return { url: u.href, num, name: /[a-z]{3}/i.test(last) ? nice(last.replace(/(?:^|[-_])\d{4,10}(?=$|[-_])/, '')) : '' };
}
// A color that isn't on the owner's list: its name is in color like any other, so older versions show it too. These two go along only when they're needed.
// In messages and notes they are x and y. An older version leaves them out.
const colorAt = url => web(web(url)?.href)?.href || ''; // checked again as it will be kept, because accented letters get longer
const extra = (isNew, url) => isNew === true ? { newColor: true, ...(colorAt(url) ? { colorUrl: colorAt(url) } : {}) } : {}, wire = r => r.newColor ? { x: 1, y: r.colorUrl } : {};
// A link to a color, inside any text or without the https in front. Gives the address, or an empty one
const colorLink = text => { const t = String(text || ''), m = t.match(/https?:\/\/[^\s<>"']+/i) || t.match(/(?:^|\s)((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/i); return m ? colorAt((m[1] ? 'https://' + m[1] : m[0]).replace(/[).,;!?]+$/, '')) : ''; };
const sameKey = r => r.num ? site(r.url) + '#' + r.num : r.url.replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();
// The random address and secrets that linking uses
const HEX = x => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x), SEC = x => typeof x === 'string' && /^[A-Za-z0-9_-]{43}$/.test(x);
// When a printer can't be used: why, and from when until when. A blank start means now, and a blank end means until the owner says so
const WHY = { maintenance: 'down for maintenance', repair: 'down for repairs', filament: 'out of filament', other: 'unavailable' }, T16 = x => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x) && !isNaN(new Date(x)) ? x : '';
const offClean = o => o && typeof o === 'object' ? { why: one(o.why, Object.keys(WHY), 'other'), from: T16(o.from), until: T16(o.until) } : null;
const offOf = p => { const o = p?.off; if (!o) return null; const from = o.from ? +new Date(o.from) : 0, until = o.until ? +new Date(o.until) : 0; return until && until <= Date.now() ? null : { name: p.name, why: o.why, from, until, on: from <= Date.now() }; };
const outage = () => ({ total: D.printers.length, asOf: 0, list: D.printers.map(offOf).filter(Boolean) });
const JOB = ['line', 'printing', 'printed', 'picked'];
function clean(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) return null; const o = fresh(); o.made = D8(d.made) || o.made;
  if (d.owner) o.owner = { pin: pass(d.owner.pin), rec: pass(d.owner.rec), tries: I(d.owner.tries, 99), until: N(d.owner.until) };
  const s = d.set || {}; o.set = { name: S(s.name, 24), keep: one(s.keep, [3, 6, 12], 12), backup: D8(s.backup), ask: D8(s.ask) };
  const l = d.link; if (l && HEX(l.o) && SEC(l.ot)) o.link = { o: l.o, ot: l.ot, ack: L(l.ack).filter(HEX).slice(0, 1000), drop: L(l.drop).filter(HEX).slice(0, 200) };
  o.people = L(d.people).map(p => ({ id: okId(p?.id), name: S(p?.name, 24), link: o.link && p?.link && HEX(p.link.b) && SEC(p.link.pt) && SEC(p.link.k) ? { b: p.link.b, pt: p.link.pt, k: p.link.k, seen: D8(p.link.seen), said: S(p.link.said, 20), ended: p.link.ended === true, left: p.link.left === true } : null })).filter(p => p.id && p.name);
  o.printers = L(d.printers).map(p => ({ id: okId(p?.id), name: S(p?.name, 30), colors: Math.max(1, I(p?.colors, 32)), max: Math.max(1, I(p?.max, MAX)), off: offClean(p?.off) })).filter(p => p.id && p.name);
  o.colors = [...new Set(L(d.colors).map(c => S(c, 24)).filter(Boolean))].slice(0, 40); if (!o.colors.length) o.colors = [...COLORS];
  o.reqs = L(d.reqs).map(r => ({ id: okId(r?.id), src: okId(r?.src), person: okId(r?.person), url: web(r?.url)?.href || '', num: /^\d{1,10}$/.test(r?.num) ? r.num : '', name: S(r?.name, 80), color: S(r?.color, 24) || 'Any color', ...extra(r?.newColor, r?.colorUrl), qty: Math.min(MAX, Math.max(1, I(r?.qty))), note: S(r?.note, 200), date: D8(r?.date), end: D8(r?.end), status: one(r?.status, ['new', 'ok', 'no', 'cancel'], 'new'), why: S(r?.why, 200), left: I(r?.left, MAX),
    jobs: L(r?.jobs).map(j => ({ id: okId(j?.id), printer: okId(j?.printer), n: I(j?.n, MAX), st: one(j?.st, JOB, 'line'), order: N(j?.order), at: D8(j?.at), since: N(j?.since), est: I(j?.est, 10080), ask: N(j?.ask) })).filter(j => j.id && j.n) })).filter(r => r.id && r.url && r.date && o.people.some(p => p.id === r.person));
  for (const r of o.reqs) for (const j of [...r.jobs]) if ((j.st === 'line' || j.st === 'printing') && !o.printers.some(p => p.id === j.printer)) { r.left += j.n; r.jobs = r.jobs.filter(x => x !== j); }
  return o;
}
let D = fresh();
function load() { let raw = null; try { raw = localStorage.getItem(KEY); } catch { /* storage is off */ } if (raw === null) return 'new'; let d = null; try { d = clean(JSON.parse(raw)); } catch { /* damaged */ } if (!d) return 'damaged'; D = d; return 'ok'; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch { return false; } };
function eraseAll() { for (const k of Object.keys(localStorage)) if (k.startsWith('3d-print-requests.') && k !== '3d-print-requests.version' && k !== '3d-print-requests.closing') localStorage.removeItem(k); D = fresh(); }

/* ---------- PINs, codes and passwords: only a scrambled check is ever kept ---------- */
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => crypto.getRandomValues(new Uint8Array(n)), enc = new TextEncoder();
const base = t => crypto.subtle.importKey('raw', enc.encode(t), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
async function lock(text, iter = 310000) { const salt = rnd(16); return { salt: b64(salt), iter, hash: b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, await base(text), 256)) }; }
async function fits(rec, text) { if (!rec) return false; const h = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(rec.salt), iterations: rec.iter }, await base(text), 256)), w = un64(rec.hash); let bad = h.length ^ w.length; for (let i = 0; i < h.length; i++) bad |= h[i] ^ w[i]; return !bad; }
const WAIT = [1, 1, 5, 5, 15, 15, 60]; // minutes, after the 5th wrong try and each one after it
const waitLeft = who => Math.max(0, Math.ceil((who.until - Date.now()) / 6e4));
// who: the owner's record, which holds the count of wrong tries
async function tryIt(who, rec, text) {
  if (waitLeft(who)) return 'wait'; who.tries++; if (who.tries >= 5) who.until = Date.now() + WAIT[Math.min(who.tries - 5, WAIT.length - 1)] * 6e4; save(); // counted first, so a reload can't undo it
  if (await fits(rec, text)) { who.tries = 0; who.until = 0; save(); return 'yes'; } return waitLeft(who) ? 'wait' : 'no';
}
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', newRecovery = () => { let s = ''; while (s.length < 16) for (const b of rnd(24)) if (b < 248 && s.length < 16) s += LETTERS[b % 31]; return s; };
const plainCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- Backups: locked with the owner's password ---------- */
async function seal(password) {
  const salt = rnd(16), iv = rnd(12), iter = 600000, { owner, ...rest } = D; // the PIN is never in a backup
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, await base(password), { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(rest)))); let s = ''; for (let i = 0; i < data.length; i += 8192) s += String.fromCharCode(...data.subarray(i, i + 8192));
  return JSON.stringify({ app: '3d-print-requests', kind: 'locked backup', v: 1, made: today(), iter, salt: b64(salt), iv: b64(iv), data: btoa(s) });
}
async function unseal(text, password) { // gives the saved data, or throws 'file' or 'password'
  let f; try { f = JSON.parse(text); } catch { throw new Error('file'); } if (f?.app !== '3d-print-requests' || f.v !== 1 || !f.data || !(f.iter >= 1e5 && f.iter <= 2e6)) throw new Error('file');
  let out; try { const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(f.salt), iterations: f.iter }, await base(password), { name: 'AES-GCM', length: 256 }, false, ['decrypt']); out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(f.iv) }, key, un64(f.data)); } catch { throw new Error('password'); }
  const d = clean(JSON.parse(new TextDecoder().decode(out))); if (!d) throw new Error('file'); d.owner = null; return d;
}

/* ---------- Requests as messages. The details sit after the # in the link, which browsers never send to a website ---------- */
const pack = o => { const b = enc.encode(JSON.stringify(o)); let s = ''; b.forEach(x => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unpack = s => { try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(un64(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return null; } };
// The form's link also says which printers can't be used, as of the moment it was shared. Times travel as minutes since 1970, so they are right in any time zone
const askLink = () => { const o = outage(), m = t => Math.round(t / 6e4); return APP.url + '#ask=' + pack({ v: 1, n: D.set.name, c: D.colors.join() === COLORS.join() ? undefined : D.colors, o: o.list.length ? { d: m(Date.now()), t: o.total, l: o.list.slice(0, 5).map(x => [x.name, x.why, m(x.from), m(x.until)]) } : undefined }); };
function readOff(o) {
  const none = { total: 0, asOf: 0, list: [] }; if (!o || typeof o !== 'object') return none; const asOf = I(o.d, 1e8) * 6e4, now = Date.now(); if (!asOf || asOf > now + 864e5) return none;
  const list = L(o.l).slice(0, 5).map(x => { const [n, w, a, b] = L(x), from = I(a, 1e8) * 6e4, until = I(b, 1e8) * 6e4; return { name: S(n, 30), why: one(w, Object.keys(WHY), 'other'), from, until, on: from <= now }; }).filter(x => x.name && (x.until ? x.until > now : now - asOf < 14 * 864e5)); // an old link with no end date stops saying it after two weeks
  return { total: Math.max(list.length, I(o.t, 99)), asOf, list };
}
const readAsk = s => { const o = unpack(s); return o && o.v === 1 ? { name: S(o.n, 24), colors: L(o.c).map(c => S(c, 24)).filter(Boolean).slice(0, 40), off: readOff(o.o) } : { name: '', colors: [], off: readOff() }; };
const reqLink = r => APP.url + '#r=' + pack({ v: 1, i: r.id, p: r.person, u: r.url, n: r.name, c: r.color, ...wire(r), q: r.qty, t: r.note || undefined });
// Finds every request in some pasted text. Anything that doesn't check out is counted as bad and left out
function readRequests(text) {
  const out = { good: [], bad: 0 }; for (const m of String(text).slice(0, 60000).matchAll(/#r=([A-Za-z0-9_-]{10,4000})/g)) {
    const o = unpack(m[1]), u = web(o?.u), mo = u && model(u.href), r = o && o.v === 1 && mo ? { id: okId(o.i), person: S(o.p, 24), url: mo.url, num: mo.num, name: S(o.n, 80) || mo.name, color: S(o.c, 24) || 'Any color', ...extra(o.x === 1, o.y), qty: o.q, note: S(o.t, 200) } : null;
    if (!r || r.id.length < 16 || !r.person || !Number.isInteger(r.qty) || r.qty < 1 || r.qty > MAX) out.bad++; else if (!out.good.some(x => x.id === r.id)) out.good.push(r);
  } return out;
}

// A request that came through a private link. It gets the same checks as a pasted one
function readNote(o, i) { const u = web(o?.u), m = u && model(u.href); return m && Number.isInteger(o.q) && o.q >= 1 && o.q <= MAX ? { id: i, url: m.url, num: m.num, name: S(o.n, 80) || m.name, color: S(o.c, 24) || 'Any color', ...extra(o.x === 1, o.y), qty: o.q, note: S(o.t, 200) } : null; }

/* ---------- Following a print ---------- */
const personOf = x => D.people.find(p => p.id === x), printerOf = x => D.printers.find(p => p.id === x), reqOf = x => D.reqs.find(r => r.id === x);
const jobOf = x => { for (const r of D.reqs) { const j = r.jobs.find(j => j.id === x); if (j) return [r, j]; } return [null, null]; };
const personNamed = name => { let p = D.people.find(p => p.name.toLowerCase() === name.toLowerCase()); if (!p) D.people.push(p = { id: id(), name, link: null }); return p; };
const add = (r, src = '') => src && D.reqs.some(x => x.src === src) ? null : addFor(personNamed(r.person), r, src);
function addFor(p, r, src = '') { if (src && D.reqs.some(x => x.src === src)) return null; const n = { id: id(), src, person: p.id, url: r.url, num: r.num, name: r.name, color: r.color, ...extra(r.newColor, r.colorUrl), qty: r.qty, note: r.note, date: today(), end: '', status: 'new', why: '', left: 0, jobs: [] }; D.reqs.push(n); return n; }
const approve = r => { r.status = 'ok'; r.left = r.qty; r.why = ''; r.end = ''; };
const decline = (r, why) => { r.status = 'no'; r.why = why; r.left = 0; r.end = today(); };
// Is this color on the owner's list? Capital letters don't matter
const listed = c => D.colors.some(x => x.toLowerCase() === c.toLowerCase());
const count = (r, ...st) => r.jobs.filter(j => st.includes(j.st)).reduce((a, j) => a + j.n, 0), finished = r => r.status === 'no' || r.status === 'cancel' || r.status === 'ok' && !r.left && r.jobs.every(j => j.st === 'picked');
const settle = r => { r.end = finished(r) ? today() : ''; };
const line = p => D.reqs.flatMap(r => r.jobs.filter(j => j.printer === p && (j.st === 'line' || j.st === 'printing')).map(j => [r, j])).sort((a, b) => (a[1].st === 'printing' ? 0 : 1) - (b[1].st === 'printing' ? 0 : 1) || a[1].order - b[1].order);
function assign(r, printer, n) { const p = printerOf(printer); let order = Math.max(0, ...line(printer).map(([, j]) => j.order)); n = Math.min(n, r.left); r.left -= n; while (n > 0) { const k = Math.min(n, p.max); r.jobs.push({ id: id(), printer, n: k, st: 'line', order: ++order, at: '' }); n -= k; } }
const off = (r, j) => { r.left += j.n; r.jobs = r.jobs.filter(x => x !== j); };
function shift(j, by) { const l = line(j.printer).map(x => x[1]).filter(x => x.st === 'line'), i = l.indexOf(j), o = l[i + by]; if (o) [j.order, o.order] = [o.order, j.order]; }
// Moves a waiting print to a place in its printer's list. 0 is next
function put(j, to) { const l = line(j.printer).map(x => x[1]).filter(x => x.st === 'line'), n = l.map(x => x.order); l.splice(to, 0, l.splice(l.indexOf(j), 1)[0]); l.forEach((x, i) => { x.order = n[i]; }); }
const start = j => { if (line(j.printer).some(([, x]) => x.st === 'printing')) return false; j.st = 'printing'; j.since = Date.now(); j.ask = 0; return true; };
// A print that should be done by now: past the time the owner gave it, or 4 hours after it started if there's none
const NO_TIME = 240, dueAt = j => j.st === 'printing' && j.since ? j.since + (j.est || NO_TIME) * 6e4 : 0, late = () => D.reqs.flatMap(r => r.jobs.filter(j => { const t = dueAt(j); return t && t < Date.now() && !(j.ask > Date.now()); }).map(j => [r, j]));
function printed(r, j, good, bad) { const rest = j.n - good - bad; if (good) r.jobs.push({ id: id(), printer: j.printer, n: good, st: 'printed', order: 0, at: today() }); r.left += bad; if (rest) j.n = rest; else r.jobs = r.jobs.filter(x => x !== j); }
const pickUp = r => { r.jobs.forEach(j => { if (j.st === 'printed') j.st = 'picked'; }); settle(r); };
function cancel(r, why) { r.left = 0; r.jobs = r.jobs.filter(j => j.st !== 'line'); r.why = why; if (!r.jobs.length) { r.status = 'cancel'; r.end = today(); } else { r.qty = count(r, 'printing', 'printed', 'picked'); settle(r); } }
const before = r => D.reqs.filter(x => x !== r && sameKey(x) === sameKey(r) && count(x, 'printed', 'picked')); // the same model, already made
const dropPerson = x => { D.reqs = D.reqs.filter(r => r.person !== x); D.people = D.people.filter(p => p.id !== x); };
function dropPrinter(x) { for (const r of D.reqs) for (const j of [...r.jobs]) if (j.printer === x) { if (j.st === 'line' || j.st === 'printing') off(r, j); else j.printer = ''; } D.printers = D.printers.filter(p => p.id !== x); }
// Finished requests go after the time the owner chose. Anything still in progress never does
function tidy() { let back = 0; for (const r of D.reqs) for (const j of r.jobs) if (j.st === 'printing' && (!j.since || j.since > Date.now())) { j.since = Date.now(); back = 1; } /* started before the app kept the time */ for (const p of D.printers) if (p.off && !offOf(p)) { p.off = null; back = 1; } if (back) save(); const cut = monthsBack(D.set.keep), n = D.reqs.length; D.reqs = D.reqs.filter(r => !(finished(r) && (r.end || r.date) < cut)); const gone = n - D.reqs.length; if (gone) save(); return gone; }

self.Data = { dayOf: t => iso(new Date(t)), WHY, offOf, outage, get D() { return D; }, set D(x) { D = x; }, COLORS, MAX, fresh, clean, load, save, eraseAll, lock, fits, tryIt, waitLeft, newRecovery, plainCode, seal, unseal, id, today, plus, gap, at, web, site, model, askLink, readAsk, reqLink, readRequests, personOf, printerOf, reqOf, jobOf, add, addFor, readNote, readOff, pack, unpack, text: S, approve, decline, extra, wire, colorLink, listed, count, finished, line, assign, off, shift, put, start, dueAt, late, printed, pickUp, cancel, before, dropPerson, dropPrinter, tidy };
}

'use strict';
// Linking: a private link joins one person's phone to the owner's app. Notes pass through an online mailbox.
// Every note is scrambled here first with a key that is only in the private link, so the mailbox can't read anything.
{
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true }), KEY = '3d-print-requests.linked', SHUT = '3d-print-requests.closing';
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n)), newId = () => [...rnd(16)].map(b => b.toString(16).padStart(2, '0')).join(''), secret = () => b64(rnd(32));
const okId = x => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x) ? x : '', okSecret = x => typeof x === 'string' && /^[A-Za-z0-9_-]{43}$/.test(x) ? x : '';
const key = k => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
// "what" ties a note to its link and direction, so one can't be passed off as another
async function lock(k, what, o) { const iv = rnd(12), out = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(what) }, await key(k), enc.encode(JSON.stringify(o)))), all = new Uint8Array(12 + out.length); all.set(iv); all.set(out, 12); return b64(all); }
async function unlock(k, what, s) { const u = un64(s); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: enc.encode(what) }, await key(k), u.subarray(12)))); }
// Gives the answer, or throws: signal, off, full, many, gone, bad or busy
async function post(body) {
  if (!APP.mailbox) throw new Error('off'); let r;
  try { r = await (await fetch(APP.mailbox, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) })).json(); } catch { throw new Error('signal'); }
  if (!r || r.ok !== true) throw new Error(['off', 'full', 'many', 'gone', 'bad'].includes(r?.code) ? r.code : 'busy'); return r;
}
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

/* ---------- The owner's side ---------- */
const made = p => ({ b: p.link.b, pt: p.link.pt }), url = p => APP.url + '#link=' + Data.pack({ v: 1, b: p.link.b, t: p.link.pt, k: p.link.k, n: Data.D.set.name, p: p.name });
async function turnOn() { const D = Data.D; if (!D.link) { const l = { o: newId(), ot: secret(), ack: [], drop: [] }; await post({ a: 'open', o: l.o, ot: l.ot }); D.link = l; Data.save(); } }
async function linkUp(p) { const D = Data.D, l = { b: newId(), pt: secret(), k: secret(), seen: '', said: '', ended: false, left: false }, was = p.link; await post({ a: 'link', o: D.link.o, ot: D.link.ot, b: l.b, pt: l.pt }); if (was) D.link.drop.push(was.b); p.link = l; Data.save(); }
function cut(p) { if (p.link && Data.D.link) Data.D.link.drop.push(p.link.b); p.link = null; }
// Closing a mailbox is remembered until it works, even after everything else is erased
function shutLater(l) { if (l) put(SHUT, [...(get(SHUT) || []), { o: l.o, ot: l.ot }].slice(-5)); return finishShut(); }
async function finishShut() { const list = (get(SHUT) || []).filter(x => okId(x?.o) && okSecret(x?.ot)); for (const x of [...list]) { try { await post({ a: 'close', o: x.o, ot: x.ot }); } catch (e) { if (e.message !== 'gone') continue; } list.splice(list.indexOf(x), 1); } put(SHUT, list.length ? list : null); return !list.length; }
// The mailbox refuses a list of more than 40,000 scrambled characters, about 30,000 before scrambling, and then nothing would pass any more. Links to colors go along only while there's room.
const MINE = 40, ROOM = 24000, idOf = r => r.src && okId(r.src.replace(/-/g, '')) ? r.src : r.id;
function statusFor(p) { // only this person's own requests, newest first, with nothing about anyone else
  const D = Data.D, old = Data.plus(Data.today(), -60), l = D.reqs.filter(r => r.person === p.id && (!Data.finished(r) || (r.end || r.date) >= old)).sort((a, b) => (Data.finished(a) ? 1 : 0) - (Data.finished(b) ? 1 : 0) || (a.date < b.date ? 1 : -1)).slice(0, MINE), f = Data.outage();
  const s = { v: 1, o: D.set.name, p: p.name, c: D.colors.join() === Data.COLORS.join() ? undefined : D.colors, f: f.list.length ? { t: f.total, l: f.list.slice(0, 8).map(x => [x.name, x.why, Math.round(x.from / 6e4), Math.round(x.until / 6e4)]) } : undefined,
    l: l.map(r => ({ i: idOf(r), n: r.name, u: r.url, m: r.num || undefined, c: r.color, x: r.newColor ? 1 : undefined, q: r.qty, d: r.date, s: r.status, w: r.why || undefined, r: r.left || undefined, j: ['line', 'printing', 'printed', 'picked'].map(s => Data.count(r, s)) })) };
  let room = ROOM - enc.encode(JSON.stringify(s)).length; l.forEach((r, i) => { const n = (r.colorUrl || '').length + 7; if (r.colorUrl && n <= room) { s.l[i].y = r.colorUrl; room -= n; } }); return s;
}
const mark = async t => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))).slice(0, 16);
let running = null;
const check = () => running ||= work().finally(() => { running = null; });
async function work() {
  await finishShut(); const D = Data.D, L = D.link; if (!L) return null; const out = { added: 0, canceled: 0, bad: 0, changed: false };
  if (L.drop.length) { const d = L.drop.slice(0, 60); await post({ a: 'unlink', o: L.o, ot: L.ot, b: d }); L.drop = L.drop.filter(x => !d.includes(x)); Data.save(); }
  for (let turn = 0; turn < 4; turn++) {
    const say = [], said = new Map(); for (const p of D.people) if (p.link && !p.link.ended) { const s = statusFor(p), t = await mark(JSON.stringify(s)); if (t !== p.link.said) { say.push({ b: p.link.b, s: await lock(p.link.k, 'status ' + p.link.b, { ...s, t: Date.now() }) }); said.set(p, t); } }
    const have = L.ack.slice(0, 500), r = await post({ a: 'check', o: L.o, ot: L.ot, have, say }); if (Data.D !== D || D.link !== L) return null; // everything was replaced or erased meanwhile
    L.ack = L.ack.filter(x => !have.includes(x)); for (const [p, t] of said) if (p.link) p.link.said = t;
    const links = new Map((Array.isArray(r.links) ? r.links : []).map(x => [x.b, x.seen])); for (const p of D.people) if (p.link) { const seen = links.get(p.link.b); if (seen === undefined) { if (!p.link.ended) { p.link.ended = true; out.changed = true; } } else if (/^\d{4}-\d\d-\d\d$/.test(seen) && seen !== p.link.seen) { p.link.seen = seen; out.changed = true; } }
    let fresh = 0; for (const n of Array.isArray(r.notes) ? r.notes : []) {
      const p = D.people.find(p => p.link?.b === n?.b); if (!p || !okId(n.n) || L.ack.includes(n.n)) continue; let o = null; try { o = await unlock(p.link.k, `note ${n.b} ${n.n}`, n.x); } catch { /* not from this link */ }
      if (Data.D !== D || D.link !== L) return null; const did = take(p, n.n, o); if (did) out[did]++; L.ack.push(n.n); fresh++;
    }
    if (!Data.save()) throw new Error('full'); out.changed ||= !!fresh; if (!fresh) break; // what arrived is safely saved here before the mailbox is told to delete it
  }
  return out;
}
function take(p, id, o) {
  if (!o || typeof o !== 'object') return 'bad';
  if (o.k === 'ask') { const r = Data.readNote(o, id); return !r ? 'bad' : Data.addFor(p, r, id) ? 'added' : ''; }
  if (o.k === 'stop') { const r = Data.D.reqs.find(r => r.person === p.id && idOf(r) === o.i); if (r && !Data.finished(r) && !Data.count(r, 'printing', 'printed', 'picked')) { Data.cancel(r, `${p.name} canceled it.`); return 'canceled'; } return ''; }
  if (o.k === 'bye') { p.link.left = true; return ''; } return 'bad';
}

/* ---------- The linked person's side ---------- */
const S = (x, n) => Data.text(x, n), whole = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
function readLink(text) { const m = String(text).match(/#link=([A-Za-z0-9_-]{60,1200})/), o = m && Data.unpack(m[1]); return o && o.v === 1 && okId(o.b) && okSecret(o.t) && okSecret(o.k) && S(o.p, 24) ? { b: o.b, pt: o.t, k: o.k, to: S(o.n, 24) || 'the printer owner', me: S(o.p, 24) } : null; }
function readStatus(o) { // the owner's app wrote this, and it is still checked field by field
  if (!o || o.v !== 1 || !Number.isFinite(o.t)) return null; const day = x => /^\d{4}-\d\d-\d\d$/.test(x) ? x : '';
  return { t: o.t, to: S(o.o, 24), me: S(o.p, 24), colors: (Array.isArray(o.c) ? o.c : []).map(c => S(c, 24)).filter(Boolean).slice(0, 40), off: o.f && typeof o.f === 'object' ? { t: whole(o.f.t, 99), l: (Array.isArray(o.f.l) ? o.f.l : []).slice(0, 8).map(x => Array.isArray(x) ? [S(x[0], 30), S(x[1], 20), whole(x[2], 1e8), whole(x[3], 1e8)] : null).filter(x => x && x[0]) } : null,
    list: (Array.isArray(o.l) ? o.l : []).slice(0, MINE).map(r => { const u = Data.web(r?.u), id = S(r?.i, 60); if (!u || !id) return null; const j = Array.isArray(r.j) ? r.j : [], ST = ['line', 'printing', 'printed', 'picked']; return { id, name: S(r.n, 80), url: u.href, num: /^\d{1,10}$/.test(r.m) ? r.m : '', color: S(r.c, 24) || 'Any color', ...Data.extra(r.x === 1, r.y), qty: Math.max(1, whole(r.q, 20)), date: day(r.d) || Data.today(), status: ['new', 'ok', 'no', 'cancel'].includes(r.s) ? r.s : 'new', why: S(r.w, 200), left: whole(r.r, 20), jobs: ST.map((st, i) => ({ st, n: whole(j[i], 99) })).filter(x => x.n) }; }).filter(Boolean) };
}
let ME = null; // { b, pt, k, to, me, n: number of the last status, st: that status, out: [notes to send], sent: [requests the owner's app hasn't answered yet], at, ended }
function load() { const x = get(KEY); if (!x || !okId(x.b) || !okSecret(x.pt) || !okSecret(x.k)) return ME = null; const st = x.st && Array.isArray(x.st.list) ? x.st : null; return ME = { b: x.b, pt: x.pt, k: x.k, to: S(x.to, 24) || 'the printer owner', me: S(x.me, 24), n: S(x.n, 20), st, out: (Array.isArray(x.out) ? x.out : []).filter(n => okId(n?.id) && n.o), sent: (Array.isArray(x.sent) ? x.sent : []).filter(r => okId(r?.id) && Data.web(r.url)), at: Number(x.at) || 0, ended: x.ended === true, stops: (Array.isArray(x.stops) ? x.stops : []).slice(-40).map(i => S(i, 60)) }; }
const keep = () => put(KEY, ME);
function join(l) { ME = { ...l, n: '', st: null, out: [], sent: [], at: 0, ended: false }; return keep(); }
const myLink = () => APP.url + '#link=' + Data.pack({ v: 1, b: ME.b, t: ME.pt, k: ME.k, n: ME.to, p: ME.me });
function askFor(r) { const n = { id: r.id, o: { k: 'ask', u: r.url, n: r.name, c: r.color, ...Data.wire(r), q: r.qty, t: r.note || undefined } }; ME.out.push(n); ME.sent.push({ ...r, date: Data.today() }); if (keep()) return true; ME.out.pop(); ME.sent.pop(); return false; }
function stop(id) { if (ME.out.some(n => n.id === id)) { ME.out = ME.out.filter(n => n.id !== id); ME.sent = ME.sent.filter(r => r.id !== id); } else { ME.out.push({ id: newId(), o: { k: 'stop', i: id } }); (ME.stops ||= []).push(id); } keep(); }
let looking = null;
const look = () => looking ||= lookNow().finally(() => { looking = null; });
async function lookNow() {
  const me = ME; if (!me) return; const mine = () => ME === me;
  try {
    for (const n of [...me.out]) { await post({ a: 'send', b: me.b, pt: me.pt, n: n.id, x: await lock(me.k, `note ${me.b} ${n.id}`, n.o) }); if (!mine()) return; me.out = me.out.filter(x => x !== n); keep(); }
    const r = await post({ a: 'look', b: me.b, pt: me.pt, r: me.n }); if (!mine()) return; me.at = Date.now(); me.ended = false;
    if (!r.same && r.s) { let st = null; try { st = readStatus(await unlock(me.k, 'status ' + me.b, r.s)); } catch { /* damaged */ } if (!mine()) return; if (st && st.t >= (me.st?.t || 0)) { me.st = st; me.n = String(r.r).slice(0, 20); if (st.to) me.to = st.to; if (st.me) me.me = st.me; me.sent = me.sent.filter(x => !st.list.some(y => y.id === x.id)); } }
    keep();
  } catch (e) { if (mine() && e.message === 'gone') { me.ended = true; keep(); } throw e; }
}
const mine = () => ME ? [...ME.sent.filter(r => !ME.st?.list.some(x => x.id === r.id)).map(r => ({ ...r, status: 'new', left: 0, jobs: [], why: '', wait: ME.out.some(n => n.id === r.id) ? 'phone' : 'box' })).reverse(), ...(ME.st?.list || [])] : [];
async function leave() { const me = ME; ME = null; put(KEY, null); try { const n = newId(); await post({ a: 'send', b: me.b, pt: me.pt, n, x: await lock(me.k, `note ${me.b} ${n}`, { k: 'bye' }) }); } catch { /* the owner can still turn the link off */ } }

self.Link = { get me() { return ME; }, okId, okSecret, newId, secret, lock, unlock, post, turnOn, linkUp, cut, url, check, shutLater, finishShut, get closing() { return !!get(SHUT); }, statusFor, readLink, readStatus, load, join, myLink, askFor, stop, look, mine, leave, keep, idOf };
}

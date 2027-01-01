'use strict';
/* A pretend copy of the online mailbox for linked phones, so nothing in a test reaches the real one. The real script isn't here.
   It passes scrambled notes along the way the app expects, and keeps everything it was ever given in "seen". It has the real one's limits on how long a note and a list can be, and otherwise checks less than the real one does. */
function mailbox() {
  const owners = {}, links = {}, seen = []; let refuse = null, n = 0; const no = code => ({ ok: false, code });
  const DO = {
    open({ o, ot }) { owners[o] = ot; return {}; },
    link({ o, ot, b, pt }) { if (owners[o] !== ot) return no('gone'); links[b] = { o, pt, notes: [], status: '', r: '', seen: '' }; return {}; },
    unlink({ o, ot, b }) { if (owners[o] !== ot) return no('gone'); for (const x of b) if (links[x]?.o === o) delete links[x]; return {}; },
    close({ o, ot }) { if (owners[o] !== ot) return no('gone'); delete owners[o]; for (const [b, l] of Object.entries(links)) if (l.o === o) delete links[b]; return {}; },
    check({ o, ot, have, say }) {
      if (owners[o] !== ot) return no('gone'); const mine = Object.entries(links).filter(([, l]) => l.o === o); for (const [, l] of mine) l.notes = l.notes.filter(x => !have.includes(x.n)); if (say.some(x => x.s.length > 40000)) return no('bad'); for (const { b, s } of say) if (links[b]?.o === o) Object.assign(links[b], { status: s, r: String(++n) });
      return { links: mine.map(([b, l]) => ({ b, seen: l.seen })), notes: mine.flatMap(([b, l]) => l.notes.map(x => ({ b, ...x }))) };
    },
    send({ b, pt, n: id, x }) { const l = links[b]; if (!l || l.pt !== pt) return no('gone'); if (x.length > 6000) return no('bad'); if (!l.notes.some(y => y.n === id)) l.notes.push({ n: id, x }); return {}; },
    look({ b, pt, r }) { const l = links[b]; if (!l || l.pt !== pt) return no('gone'); l.seen = '2027-01-06'; return l.r === r ? { same: true } : { s: l.status, r: l.r }; }
  };
  const box = { owners, links, seen, refuse(f) { refuse = f; }, sent: a => seen.filter(m => m.a === a), route(route) { const m = JSON.parse(route.request().postData()); seen.push(m); const r = refuse?.(m); if (r === 'offline') return route.abort(); const out = r || DO[m.a](m); return route.fulfill({ json: { ok: true, ...out }, headers: { 'Access-Control-Allow-Origin': '*' } }); } };
  return box;
}
module.exports = { mailbox };

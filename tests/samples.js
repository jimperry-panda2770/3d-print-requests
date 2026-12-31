'use strict';
// A made-up printer owner and friends for the tests. Never use real ones. The day is Wednesday, January 6, 2027, at noon.
const crypto = require('node:crypto');
const NOON = '2027-01-06T12:00:00', { version } = require('../scripts/project.js').readApp(require('node:path').join(__dirname, '..'));
const PIN = '246802', RECOVERY = 'ABCDEFGHJKMNPQRS', PASSWORD = 'made-up password';
// The same scrambled check the app keeps. It uses fewer rounds, so the tests don't wait.
const locked = text => { const salt = Buffer.from('made-up salt 16b'); return { salt: salt.toString('base64'), hash: crypto.pbkdf2Sync(text, salt, 1000, 32, 'sha256').toString('base64'), iter: 1000 }; };
const PINNED = { pin: locked(PIN), rec: locked(RECOVERY), tries: 0, until: 0 };
const COLORS = ['As shown', 'Any color', 'Black', 'White', 'Gray', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink', 'Brown', 'Gold', 'Silver', 'Clear'];
const job = (id, printer, n, st, more = {}) => ({ id, printer, n, st, order: 0, at: '', since: 0, est: 0, ask: 0, ...more });
const ask = (id, person, name, num, more = {}) => ({ id, src: '', person, url: `https://makerworld.com/en/models/${num}`, num, name, color: 'Blue', qty: 1, note: '', date: '2027-01-05', end: '', status: 'new', why: '', left: 0, jobs: [], ...more });
/* Exactly what version 1.6.0 keeps, for someone with two printers and two friends.
   To review: Tiny boat. Waiting for a printer: 2 of Plant pot. On Workshop: Lamp is printing and Hook is next. Ready: Whistle. Finished: Coaster and Sword. */
const owner = (more = {}) => ({
  v: 1, made: '2026-12-01', owner: null, set: { name: 'Robin', keep: 12, backup: '2027-01-01', ask: '' }, link: null,
  people: [{ id: 'p1', name: 'Fern', link: null }, { id: 'p2', name: 'Moss', link: null }], printers: [{ id: 'm1', name: 'Workshop', colors: 1, max: 4, off: null }, { id: 'm2', name: 'Kitchen', colors: 4, max: 1, off: null }], colors: [...COLORS],
  reqs: [
    ask('r1', 'p1', 'Tiny boat', '12345', { src: 'made-up-request-number-1', color: 'As shown', note: 'A small one please' }), ask('r2', 'p1', 'Plant pot', '22222', { qty: 2, status: 'ok', left: 2, color: 'Green' }),
    ask('r3', 'p2', 'Lamp', '33333', { status: 'ok', jobs: [job('j3', 'm1', 1, 'printing', { order: 1, since: +new Date('2027-01-06T11:00:00'), est: 120 })] }), ask('r4', 'p2', 'Hook', '44444', { status: 'ok', jobs: [job('j4', 'm1', 1, 'line', { order: 2 })] }),
    ask('r5', 'p1', 'Whistle', '55555', { status: 'ok', jobs: [job('j5', 'm2', 1, 'printed', { at: '2027-01-06' })] }), ask('r6', 'p2', 'Coaster', '66666', { status: 'ok', date: '2027-01-02', end: '2027-01-03', jobs: [job('j6', 'm2', 1, 'picked', { at: '2027-01-03' })] }), ask('r7', 'p2', 'Sword', '77777', { status: 'no', why: 'Too sharp', end: '2027-01-05' })
  ], ...more
});
const without = (o, ...keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
// Version 1.0.0 had no linking, no printers that can't be used, and didn't keep when a print started.
const FIRST = (() => { const d = owner(); return { ...without(d, 'link'), people: d.people.map(p => without(p, 'link')), printers: d.printers.map(p => without(p, 'off')), reqs: d.reqs.map(r => ({ ...r, jobs: r.jobs.map(j => without(j, 'since', 'est', 'ask')) })) }; })();

// Links like the ones the app makes. The details sit after the #.
const pack = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const message = (o = {}) => { const r = { v: 1, i: 'made-up-request-number-9', p: 'Reed', u: 'https://makerworld.com/en/models/98765-small-frog', n: 'Small frog', c: 'Green', q: 2, t: 'For a shelf', ...o }; return `3D print request from ${r.p}\n${r.n}\n\nCopy this whole message, then paste it into 3D Print Requests:\nhttps://jimperry-panda2770.github.io/3d-print-requests/#r=${pack(r)}`; };
const form = (o = {}) => `#ask=${pack({ v: 1, n: 'Robin', ...o })}`;

// A backup file, made here the way the app makes one, so a test can put anything in it.
const backup = (save, password = PASSWORD, extra = {}) => { const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), iter = 100000, c = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(password, salt, iter, 32, 'sha256'), iv), body = Buffer.concat([c.update(JSON.stringify(save), 'utf8'), c.final(), c.getAuthTag()]); return JSON.stringify({ app: '3d-print-requests', kind: 'locked backup', v: 1, made: '2027-01-01', iter, salt: salt.toString('base64'), iv: iv.toString('base64'), data: body.toString('base64'), ...extra }); };
// Opens a backup file with its password, to see what is really inside.
const unlocked = (text, password = PASSWORD) => { const f = JSON.parse(text), b = Buffer.from(f.data, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', crypto.pbkdf2Sync(password, Buffer.from(f.salt, 'base64'), f.iter, 32, 'sha256'), Buffer.from(f.iv, 'base64')); d.setAuthTag(b.subarray(-16)); return JSON.parse(Buffer.concat([d.update(b.subarray(0, -16)), d.final()]).toString('utf8')); };
// What a linked friend's phone keeps, with one request in every state. on: whether the mailbox still knows the link.
const linked = (more = {}) => { const r = (id, name, status, more2 = {}) => ({ id, name, url: 'https://makerworld.com/en/models/12345', num: '12345', color: 'Blue', qty: 2, date: '2027-01-05', status, why: '', left: 0, jobs: [], ...more2 }), id = c => c.repeat(32); return {
  b: id('a'), pt: 'p'.repeat(43), k: 'k'.repeat(43), to: 'Robin', me: 'Fern', n: '1', at: +new Date(NOON) - 60000, ended: false, stops: [], out: [{ id: id('c'), o: { k: 'ask', u: 'https://makerworld.com/en/models/99999', n: 'Small frog', c: 'Teal', q: 1 } }], sent: [{ id: id('c'), person: 'Fern', name: 'Small frog', url: 'https://makerworld.com/en/models/99999', num: '99999', color: 'Teal', qty: 1, note: '', date: '2027-01-06' }],
  st: { t: 1, to: 'Robin', me: 'Fern', colors: ['Teal', 'Red'], off: { t: 2, l: [['Workshop', 'filament', Math.round(+new Date(NOON) / 6e4) - 60, Math.round(+new Date(NOON) / 6e4) + 120]] }, list: [r('r1', 'Tiny boat', 'new'), r('r2', 'Plant pot', 'ok', { left: 1, jobs: [{ st: 'line', n: 1 }] }), r('r3', 'Lamp', 'ok', { jobs: [{ st: 'printing', n: 2 }] }), r('r4', 'Whistle', 'ok', { jobs: [{ st: 'printed', n: 2 }] }), r('r5', 'Sword', 'no', { why: 'Too sharp' })] }, ...more }; };
const LOOK = { look: 'indigo', mode: 'light', text: 'normal', contrast: false };
const ideas = () => ({ ok: true, ideas: { limit: 2, week: '2027-01-03', now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', more: 'For reading across the room.', group: 'Screens' }, { id: 'c', idea: 'More pictures', group: 'Screens' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { NOON, version, PIN, RECOVERY, PASSWORD, PINNED, COLORS, locked, job, ask, owner, FIRST, without, pack, message, form, backup, unlocked, linked, LOOK, ideas };

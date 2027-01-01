'use strict';
// The printer drawn for this app. n: how many layers are done, 0 to 8
{
const W = [34, 42, 48, 50, 46, 38, 30, 34];
const printer = (n = 0, cls = '') => { const top = 118 - n * 8, y = Math.min(96, top - 21); return `<svg class="printer ${cls}" viewBox="0 0 160 150" aria-hidden="true"${cls === 'mini' ? '' : ' data-safe'}><path d="M22 18h116v108H22z" class="back"/><path d="M22 ${y}h116" class="rail"/>${W.slice(0, n).map((w, i) => `<rect x="${80 - w / 2}" y="${110 - i * 8}" width="${w}" height="8" rx="3" class="lay"/>`).join('')}<path d="M66 ${y - 11}h28v20l-8 6H74l-8-6z" class="head"/><path d="M76 ${y + 15}h8l-2.500 5h-3z" class="tip"/><path d="M44 118h72v6H44z" class="bed"/><path d="M22 18h116v108H22z" class="frame"/><path d="M14 126h132a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4v-10a4 4 0 0 1 4-4z" class="base"/><circle cx="24" cy="135" r="4" class="led"/></svg>`; };
self.Art = { printer };
}

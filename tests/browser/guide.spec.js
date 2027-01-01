'use strict';
// The Print Manager guide: who sees it, that the buttons stay put, and that it works at every text size.
const { test, expect, sheet, tap, act, settle } = require('./site.js'), { owner, linked, LOOK } = require('../samples.js'), { mailbox } = require('./mailbox.js');
const next = page => sheet(page).getByRole('button', { name: 'Next', exact: true }), head = page => sheet(page).locator('.card h3');

test('it opens from Help, goes through every step and ends with Finish, with Next staying put', async ({ page, site }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await site.open(page); await page.locator('header.top [data-do=help]').click(); await tap(page, 'Print Manager guide'); await expect(head(page)).toHaveText('1. Open search.');
  const places = new Set(), count = await page.evaluate(() => GUIDE.steps.length); for (let i = 1; i < count; i++) { places.add(Math.round((await next(page).boundingBox()).y)); await expect(sheet(page).locator('.gart').first()).toBeVisible(); await next(page).click(); }
  expect([...places]).toHaveLength(1); await expect(sheet(page)).toContainText(`${count} of ${count}`); await tap(page, 'Finish'); await expect(sheet(page)).toBeHidden();
});
test('it opens from a request, skips to step 5, and can show everything on one page', async ({ page, site }) => {
  await site.open(page); await act(page, 'req', 'r1'); await tap(page, 'How to queue a print'); await act(page, 'guide', '8'); await tap(page, 'skip to step 5'); await expect(head(page)).toHaveText('5. Tap Start Print.');
  await tap(page, 'See all on one page'); await expect(head(page)).toHaveCount(await page.evaluate(() => GUIDE.steps.length)); await expect(sheet(page).locator('.gpart')).toHaveCount(4); await tap(page, 'One step at a time'); await expect(head(page)).toHaveCount(1);
});
for (const height of [844, 640]) test(`only the step scrolls, and the X closes it, ${height} high`, async ({ page, site }) => {
  await page.setViewportSize({ width: 390, height }); await site.open(page); await act(page, 'guide', '6'); await expect(sheet(page).locator('.foot')).toBeHidden(); await expect(next(page)).toBeInViewport({ ratio: 1 });
  expect(await page.locator('#ksheet .body').evaluate(e => e.scrollHeight <= e.clientHeight + 1)).toBe(true); await tap(page, 'Close'); await expect(sheet(page)).toBeHidden();
});
test('a section’s header jumps to another section, on one step at a time and on one page', async ({ page, site }) => {
  await site.open(page); await act(page, 'guide', '0'); await sheet(page).locator('summary').click(); await tap(page, 'Manage the queue'); await expect(head(page)).toHaveText('Open the full queue from Me');
  await tap(page, 'See all on one page'); await sheet(page).locator('summary').first().click(); await sheet(page).locator('details[open]').getByRole('button', { name: 'Good to know' }).click(); await expect(sheet(page).locator('summary', { hasText: 'Good to know' })).toBeInViewport(); await expect(sheet(page).locator('details[open]')).toHaveCount(0);
});
test('a linked phone doesn’t get it', async ({ page, site }) => {
  const l = linked(), box = mailbox(); box.links[l.b] = { o: 'd'.repeat(32), pt: l.pt, notes: [], status: '', r: '1', seen: '' }; await site.open(page, null, { more: { '3d-print-requests.linked': JSON.stringify(l) }, box }); await settle(page);
  await act(page, 'guide', '0'); await expect(sheet(page)).toBeHidden(); await page.locator('header.top [data-do=help]').click(); await expect(sheet(page)).not.toContainText('Print Manager');
});
for (const text of ['normal', 'xxl']) test(`it fits a small phone, ${text} words`, async ({ page, site }) => {
  await page.setViewportSize({ width: 320, height: 568 }); await site.open(page, owner(), { more: { '3d-print-requests.look': JSON.stringify({ ...LOOK, text }) } }); await act(page, 'guide', '7');
  expect(await page.locator('#ksheet .body').evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true); await expect(next(page)).toBeInViewport({ ratio: 1 }); expect((await page.locator('#sheet-title').boundingBox()).width, 'the title isn’t squeezed').toBeGreaterThan(130);
});

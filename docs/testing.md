# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared kit wasn't changed inside this app | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | The rules for links, requests, copies, printers and PINs, and that the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 20 minutes |
| `npm test` | Everything | About 20 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/3d-print-requests/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `app.spec.js` | Setting up, the form for friends, approving, the queue, printing and failed copies, printers that can't be used, people, search, Help, themes and read aloud |
| `link.spec.js` | Linked phones: two devices with a pretend mailbox between them. Also that the mailbox can't read anything, and refuses changed notes |
| `data.spec.js` | Saved lists, damage, locked backups, PINs and recovery codes, locking, full storage, erasing, a second window |
| `feedback.spec.js` | Feedback, with a pretend answer, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in everything people can type, in requests, forms, private links, backups and answers from outside. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, using the app without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, the largest words, accessibility in each theme, light and dark, button size |

`tests/unit/data.test.js` checks the rules for links, requests, copies, printers, clearing and PINs.

The tests never reach the real feedback or mailbox script. The people in `tests/samples.js` are made up: Robin has the printers, and Fern and Moss are friends. The clock is set to noon on Wednesday, January 6, 2027. The PIN is scrambled with fewer rounds than a real one, so the tests don't wait.

`tests/browser/site.js` helps: `site.open()` starts the app with something saved, `unlock()` types the PIN, `phone()` opens a second person's phone, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('app.js')` makes a download fail.

A new screen that shows words from people, files or a service belongs in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name these.

- **Damaged saved data can be lost.** If the lists can't be read, the app keeps them and says so. But leaving the app and coming back turns that warning into an empty app, and the next change replaces what was saved. `data.spec.js` has a test that expects this to fail. It starts complaining as soon as it is fixed.
- **With the largest words on a phone,** a button whose words need two lines is cut off at the bottom, such as "Copy the message". Theme names run past their tiles. On the smallest phones, 320 by 568, "Link their phone" is cut off too. `layout.spec.js` has the limits.
- **On the smallest phones, where letters are wide,** "Standard" and "Largest" under Text size run a few pixels past their buttons. GitHub's computers have such letters, so it shows there and not on every computer.
- **Some things to tap are small.** Headings that open are 43 pixels tall, the button that chooses a backup file is 24, and the names of requests are 23 to 41. Our rule is 44.

One more was found by reading the code: **if only the PIN's record is damaged,** the app opens without a PIN. The app never saves one like that by itself.

If you find something and don't fix it, write it here, and give its test a clear name.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone you know uses the app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Send a request from one phone to another by text message, and paste it in
- [ ] Point a camera at the form's code, and at a private link's code
- [ ] Link a second phone, send a request, and see it arrive
- [ ] With a PIN, the lists lock when you leave the app for another one
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.

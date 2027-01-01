# 3D Print Requests

For anyone with a 3D printer whose family and friends keep asking for prints. Friends fill in a short form and send the request as a normal message. The owner pastes it in, approves it, picks a printer and checks it off.

**App:** https://jimperry-panda2770.github.io/3d-print-requests/

Everything stays on the owner's device, unless they turn on linking. There is no sign-up, no ads and no tracking.

**Linking** is optional. The owner gives a person a private link, and that person's requests arrive by themselves. Notes pass through a small online mailbox (`mailbox` in `version.js`). The phones scramble every note first, and the key is only in the link.

**Colors:** a friend can pick one from the owner's list, or name another one and add a link to it. The owner can add that color to the list.

## How a request travels

The form packs the request into the part of a link after `#`, which browsers never send to a website. The friend sends that link in a message from their own phone. The owner's app reads it back, checks every field, and adds it to Review. The same request is never added twice.

## Changing the app

Never change `main` directly: it is what people use. Make a branch, change the version in `version.js` and `CHANGELOG.md`, and open a pull request. The checks run by themselves. Merging publishes the app. The rules are in [CLAUDE.md](CLAUDE.md).

```
npm ci            # once, to get the test tools
npm run checks    # quick checks
npm test          # everything
npm start         # open the app on this computer
```

Nothing has to be built. How it works is in [docs/how-it-works.md](docs/how-it-works.md), and testing in [docs/testing.md](docs/testing.md).

## Files

| File | What it is |
| --- | --- |
| `app.js` | The screens |
| `link.js` | Linking: private links, scrambling, and passing notes through the mailbox |
| `data.js` | What is saved, reading links and requests, following a print, the PIN check, backups, deleting and clearing |
| `art.js` | The printer drawing |
| `guide.js` | The Print Manager guide: its words and our own drawings of Bambu Handy, with the date checked |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT License |
| `kit.js`, `kit.css` | The shared kit, the same in every app. Never edited here |
| `back.js`, `snapshot.js` and `back.css` | Also the shared kit: the phone's Back button, and the covered picture for feedback |
| `working.js`, `working.css` | The message while something is being saved or sent. The same in every app |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `theme.js`, `styles.css` | Colors, text sizes and layout |
| `version.js` | Version number, notes and addresses |
| `privacy.html` | The privacy page |
| `sw.js` | Works without a signal, and updates |
| `CHANGELOG.md`, `CLAUDE.md`, `docs/`, `scripts/`, `tests/`, `.github/`, `.claude/` | Notes, rules, guides and checks. Never downloaded by people |

## Rules to keep

- Nothing people type may be sent anywhere by the app itself, except scrambled notes between linked phones. The security policy in `index.html` allows only this site and the feedback address.
- Feedback carries no number for the phone, and its picture covers everything a person typed.
- Treat every pasted request as untrusted. `readRequests()` and `clean()` in `data.js` check everything.
- A new version must read requests and saved data made by an older one.
- Never put real names or requests in this repository.

The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, MIT License.

# 3D Print Requests

For anyone with a 3D printer whose family and friends keep asking for prints. Friends fill in a short form and send the request as a normal message. The owner pastes it in, approves it, picks a printer and checks it off.

**App:** https://jimperry-panda2770.github.io/3d-print-requests/

Everything stays on the owner's device, unless they turn on linking. There is no sign-up, no ads and no tracking.

**Linking** is optional. The owner gives a person a private link, and that person's requests arrive by themselves. Notes pass through a small online mailbox (`mailbox` in `version.js`). The phones scramble every note first, and the key is only in the link.

## How a request travels

The form packs the request into the part of a link after `#`, which browsers never send to a website. The friend sends that link in a message from their own phone. The owner's app reads it back, checks every field, and adds it to Review. The same request is never added twice.

## Publishing an update

1. Open `version.js`. Raise the version number and add a note at the top of the list.
2. Upload every changed file **together with `version.js`** in one commit to **main**. Start the commit title with the version.

If `version.js` is not changed, phones keep the old copy.

## Files

| File | What it is |
| --- | --- |
| `app.js` | The screens |
| `link.js` | Linking: private links, scrambling, and passing notes through the mailbox |
| `data.js` | What is saved, reading links and requests, following a print, the PIN check, backups, deleting and clearing |
| `art.js` | The printer drawing |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT License |
| `kit.js`, `kit.css` | Parts shared with our other apps. Feedback carries no ID, and read aloud uses only voices on the device |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `theme.js`, `styles.css` | Colors, text sizes and layout |
| `version.js` | Version number, notes and addresses |
| `privacy.html` | The privacy page |
| `sw.js` | Works without a signal, and updates |

## Rules to keep

- Nothing people type may be sent anywhere by the app itself. The security policy in `index.html` allows only this site and the feedback address.
- Treat every pasted request as untrusted. `readRequests()` and `clean()` in `data.js` check everything.
- A new version must read requests and saved data made by an older one.
- Never put real names or requests in this repository.

The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, MIT License.

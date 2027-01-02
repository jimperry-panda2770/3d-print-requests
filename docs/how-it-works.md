# How 3D Print Requests works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this app.

## The kinds of phone

| Phone | What it shows |
| --- | --- |
| **The owner's** | Review, Queue, Finished, People and Set up |
| **The owner's, with a PIN** | Two buttons until it is unlocked: Ask for a print, and Printer owner |
| **A friend's, from the form's link** | A short form. It makes a message, and keeps nothing but the nickname |
| **A friend's, linked** | Ask, and My requests |

## What is saved, and where

Everything is on the device. There are no accounts. **Only a backup file survives clearing the browser's data,** and a linked friend's phone needs its private link again.

| Name | Holds |
| --- | --- |
| `3d-print-requests.data` | The owner's lists: people, printers, colors, requests, settings and the PIN's scrambled check |
| `3d-print-requests.linked` | On a friend's linked phone: the link with its key, the last news, and what is waiting to be sent |
| `3d-print-requests.closing` | Mailboxes that still have to be deleted online. **Erasing everything keeps this,** so it still happens |
| `3d-print-requests.look` | The theme, light or dark, the text size and high contrast |
| `3d-print-requests.version` | The version last opened, to say "Updated to version X" once |
| `3d-print-requests.me` | The nickname last typed in the form |
| `3d-print-requests.home`, `.lhome` | That someone answered Not now about the Home Screen |
| `3d-print-requests.stars`, `.outbox` | The last rating, and feedback waiting to be sent |
| `3d-print-requests.voter`, `.votes`, `.votes.draft`, `.votes.wait`, `.ideas` | Voting |

All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape

```
{ v: 1, made, owner, set, link, people, printers, colors, reqs }
```

- `owner` has the scrambled checks of the PIN and the recovery code, and the count of wrong tries. It is `null` without a PIN.
- `link` is the owner's mailbox. Each person's own link is in `people[].link`.
- `reqs` are requests. `status` is `new`, `ok`, `no` or `cancel`. `src` is the number the request got on the friend's phone, so it is never added twice.
- **Copies:** `left` are approved copies without a printer. `jobs` are the rest, each `line`, `printing`, `printed` or `picked`. Together they are what was asked for.
- `newColor` is `true` on a request for a color that wasn't on the owner's list, and `colorUrl` is the link to it. **Both are left out when they aren't needed,** so most requests look as they did before 1.8.0. In messages and notes they are `x` and `y`.
- `printers[].off` says why a printer can't be used, from when and until when.

### Changing it is high risk

`clean()` checks everything each time: at every opening, and for backups. **It lets in only what it knows, so a new part that isn't added there disappears at the next opening.** Before any change:

1. Add a test that opens lists saved by the published version, and see it fail.
2. Teach `fresh()` and `clean()` the new part. Keep reading the old one.
3. Think of the other phones. A friend may have an older or a newer version than the owner.

If the information can't be read at all, it stays where it is until the person brings back a backup or starts over. If only the PIN record is damaged, the app stays closed and asks for the recovery code. In both cases `W` in `app.js` is set (`damaged` or `lost`), and nothing may be saved while it is.

## Links and messages

| Starts with | Made by | Read by |
| --- | --- | --- |
| `#ask=` | Share my request form | `readAsk()` in `data.js` |
| `#r=` | The friend's form | `readRequests()` in `data.js` |
| `#link=` | Link their phone | `readLink()` in `link.js` |

Browsers never send the part after `#` to a website. The app takes it out of the address right away. Every part is checked, and only secure web addresses are let in as a model's link.

## Linked phones

The owner's phone and a friend's phone pass notes through a small online mailbox: `mailbox` in `version.js`. It is a private Apps Script, and **it isn't in this repository**. Every note is scrambled on the phone first (AES-GCM, with a key of 256 random bits), and tied to its link and direction, so it can't be read, changed or passed off as another one. The key is only in the private link and on the two phones.

| The app sends | By | For |
| --- | --- | --- |
| `open`, `close` | The owner | Start or delete the whole mailbox |
| `link`, `unlink` | The owner | Start or delete one person's link |
| `check` | The owner | Leave news for each person, fetch their notes, and say which ones were safely saved |
| `send` | The friend | A request, a wish to cancel, or goodbye |
| `look` | The friend | Fetch the news |

A note is deleted online only after the owner's phone saved it. A friend's request keeps its number, so sending it again after a lost signal never adds it twice. A friend can cancel only their own request, and only until it prints.

The mailbox takes at most 6,000 scrambled characters for a note and 40,000 for a friend's list. `statusFor()` leaves links to colors out when a list gets close to that.

`tests/browser/mailbox.js` is a pretend mailbox that follows the same rules. If the real script ever changes, change it too.

## The PIN

The PIN keeps others out on a shared device. It isn't strong protection against someone skilled who has the unlocked phone, and Help says so. Only a scrambled check is kept (PBKDF2, 310,000 rounds). After 5 wrong tries there is a wait, counted before the check, so a reload can't undo it. Nobody can reset a forgotten PIN. The recovery code is the way back in, and a backup is the other.

### Locking

It locks after `LIMIT` (4 minutes) without a tap or away from the app. Phones pause timers in the background, so `since()` works the time out from the device's clock and the page's own, and takes the longer. A clock that was moved back locks. On leaving, `data-away` covers the screen. On coming back, `leftOrBack()` checks the time before the cover comes off.

`lock()` calls `hold()` first. It takes the open sheet, the half-typed form, feedback, the search and the place out of the page, and keeps them in `HELD`, which is only in memory. The last short message is cleared too. After the PIN, `reopen()` and `putBack()` bring them back. Three things to know before changing it:

- **Nothing in `HELD` may be drawn, read aloud or stored.** Someone else's request uses a new `A` and `draft`.
- Something private that is ready after a wait goes through `later()`, so it can't open on the locked screen. An action that waits for a PIN check has to check `owner()` again after it.
- The recovery code, erasing and bringing back a backup drop `HELD`. So does a reload. If another window changed the lists meanwhile, the screen comes back, but not the sheet, because it belongs to the old lists.

Backups are locked with the owner's own password (AES-GCM, with a key from 600,000 rounds), and never hold the PIN.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| Whoever the friend picks | When they send the message themselves | The nickname, the model's link and name, color, copies and note. For a color that isn't on the list, a link to it, if they add one |
| The mailbox script (Google) | Only with linking | Scrambled notes, random numbers for the mailbox and the links, and their secrets |
| The App Feedback script (Google) | When someone presses Send, also before setup or on a friend's form | Stars, kind, comment, the version and random numbers that are used once. Which screen and look, unless that is unticked. A covered picture of the screen, only if its box is ticked |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the app's name. To vote, the thumbs and a random number that is used only for votes |

The tests check each of these. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`. `privacy.html` and Help have to say so too.

### The picture for feedback

Everything is covered unless it's marked `data-safe`. In `app.js`, `FIXED` lists the headings and buttons that never change. A button or heading that isn't in it is covered, so a new one is safe by default. **Never add anything a person typed.** The recovery code is marked `data-private`. `tests/browser/standards.spec.js` opens every screen with made-up names, prints and printers, and fails if one is painted. `APP.context` uses the same list to name a screen.

## The phone's Back button

`depth()` says how deep a screen is, and `goBack()` goes one step back: from another tab to Review, and with a PIN from there to the shared screen, which locks the lists. On a linked phone, My requests is the first screen. A friend's form has nothing behind it. The first screen needs a second press. The kit closes pop-ups, and asks before something typed is lost. PIN forms are marked `data-saved`, so it doesn't ask there. Requests, forms and private links open the app through the address, so `fromLink()` keeps the place in the history when it cleans the address.

## Offline use and updates

`sw.js` keeps a copy of every file under the app's version. A new version downloads in the background and waits for **Update now**. It waits while a sheet is open, or someone is setting up or filling in the form. A download that fails is dropped, and the old version keeps working.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- It uses the shared kit since version 1.7.0. `lastingNumber: false` in `version.js` keeps feedback without a number for the phone.
- It has its own Appearance screen and `theme.js`, so `version.js` has no `looks`.
- Its own saving code, in `data.js`, and no `saves.js`.
- `qr.svg` has to be made again if the app's address ever changes.

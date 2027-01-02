# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.6.0 were copied from `version.js` when this file was started.

## [1.10.0] - 2027-01-01

### Changed
- With a PIN, the lists lock after 4 minutes away from the app, in place of at once, and after 4 minutes without a tap, in place of 2. The time comes from clocks, not timers, and is checked before the screen is uncovered. The two minutes that opening a model, a message or a file used to get are gone, because every way of leaving now has four.
- After the PIN, the same screen comes back with its search, scroll position, open sheet, half-typed form and feedback. `hold()` takes them out of the page into memory, and `reopen()` puts them back. PINs and passwords are emptied. The recovery code, erasing and a restored backup drop them.
- Updating waits while the owner has something open behind the PIN.
- `npm run check:standards` is the newer one from PWA-Template 1.5.2.

### Fixed
- Going back to a step of the walkthrough works, so it can return to the same one.
- The warning before it locks was hidden behind an open sheet. It now shows on top of it.

### Security
- The last short message, which could name a print, stayed in the page after locking.
- A private link, a recovery code or a PIN change that finished after it had locked could open on the locked screen. They now wait for the PIN, or change nothing.
- Read aloud stops when the app is left, with a PIN.

### Added
- `tests/browser/lock.spec.js`. Two older tests described the two minutes, and now expect four.

### Saved data
- No change. What is held is never stored.

## [1.9.3] - 2027-01-01

### Added
- `npm run check:standards`, with this app's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- Shared kit **2.3.1**. The Print guide and both walkthroughs use `Kit.walk()`, in place of the app's own code and styles.
- The kit keeps short messages above the buttons at the bottom, so the app's own style for that is gone.

### Saved data
- No change.

## [1.9.2] - 2027-01-01

### Fixed
- With read aloud showing, the guide's X wrapped to a second line. The guide is renamed Print guide, and its title and top buttons are kept on one line at every width and text size, with a test that gives the browser a voice.

## [1.9.1] - 2027-01-01

### Changed
- The Print Manager guide fills the screen's height and only the step scrolls. Close and See all moved to the top bar as icons, and the intro shows on the first step.
- A section header opens the list of sections, to jump between them.

## [1.9.0] - 2027-01-01

### Added
- **Print Manager guide**, in `guide.js`: fixed words and our own drawings, as inline SVG. Opened from the owner's Help and from a request with a model number. Owner only, and `own()` guards it with a PIN.
- `tests/browser/guide.spec.js`, and the guide in the PIN and picture tests.

## [1.8.0] - 2026-12-31

### Added
- **Another color**, in the request form: a name, and a link if someone likes. The owner sees that it's new, and can add it to the list with `addcolor`.
- **Print it again** on a linked phone, in My requests. It fills in the form, and asks first if something unsent is in it.

### Changed
- The owner's **Print again** is now **Print it again**. It opens the form, filled in, in place of adding the same request right away. It still goes to Queue, already approved.

### Saved data
- A request with a new color has `newColor: true`, and `colorUrl` when there is a link. `clean()` lets them in, and only a secure web address. Other requests are saved exactly as before.
- In messages, notes and a linked friend's status they are `x` and `y`. Older versions ignore them, and show the color's name from the same place as always.

## [1.7.0] - 2026-12-31

### Added
- The phone's Back button, with `back.js`. With a PIN, going back from Review locks the lists.
- Feedback on every screen, also before setup, on a friend's form and on a locked device. It names the screen and the look, and can include a covered picture.
- `tests/browser/standards.spec.js`, and Help topics about feedback and the Back button.

### Changed
- The app uses the shared kit, version 2.2.3, in place of its own older one. Feedback still has no number for the phone.
- Light or dark has the choices System, Light and Dark.

### Saved data
- No change.

## [1.6.1] - 2026-12-31

### Fixed
- The warning about damaged lists stays after leaving the app and coming back. Before, it turned into an empty app, and the next change replaced what was saved.
- A damaged PIN record no longer opens the lists without a PIN. The recovery code decides, or a new PIN if that is damaged too.
- Two-line buttons, theme names, Text size and Finished fit with the largest words and wide letters. Headings that open, request names and the button that chooses a backup are at least 44 pixels tall.

### Changed
- An update can be installed while the warning about damaged lists shows, because it may be the fix.

### Saved data
- Nothing changed. Damaged information is left as it is until someone chooses.

## [1.6.0] - 2026-12-30

### Changed
- Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number that’s used only for voting, so each phone counts once. Feedback still has no number.
- For developers: rules, automatic checks and tests. No file that people download changed for this.

## [1.5.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.4.0] - 2026-12-27

### Changed
- Waiting prints have a number. Number 1 is next.
- Tap a number to pick its place, or use the arrows as before.

## [1.3.0] - 2026-12-27

### Changed
- Open the app when a print should be done by now, and it asks: Finished, Still printing or It failed. Several can be answered together.
- Set time says how long a print takes, so the app knows when to ask. Without a time, it asks after 4 hours.
- Start a print on a busy printer, and you can mark the old one finished or failed right there.

## [1.2.0] - 2026-12-26

### Changed
- Linking a phone, sending a request, backups and feedback show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.1.0] - 2026-12-26

### Changed
- Give someone a private link or code. Their requests come straight to Review, and they can follow each one.
- Linked people see printer notices as they are now, and can cancel until a print starts.
- Linking is optional and off until you turn it on, under People. Requests by message work as before.
- Add a person yourself, under People.

## [1.0.0] - 2026-12-26

### Changed
- Friends fill in a short form and send you the request as a message. Paste it in, and it waits for your yes.
- Works with links from MakerWorld, Printables, Thingiverse and other sites.
- Each printer has its own list in order. Split copies between printers, and print failed ones again.
- Mark a printer unavailable, such as for maintenance. Friends see a notice on the form you share.
- Write a short update to tell someone their print is ready.
- Everything stays on this device. There is no sign-up, no ads and no tracking.
- Backups locked with a password, an optional PIN, six themes, four text sizes, high contrast and read aloud.

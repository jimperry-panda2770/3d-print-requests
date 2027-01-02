// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  id: '3d-print-requests',
  name: '3D Print Requests',
  version: '1.10.0',
  url: 'https://jimperry-panda2770.github.io/3d-print-requests/',
  // The address that receives feedback. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // Where scrambled notes pass between linked phones. Blank turns linking off.
  mailbox: 'https://script.google.com/macros/s/AKfycbzVwcgQ23E94UyZXsANjHFWDeiXTyDt3fTy5DHJdEBGmv1v3ZNAMCg44ZUp_gJOIC1_/exec',
  careful: 'Please leave out people\u2019s names.',
  // Feedback has no number for the phone. Each message gets its own, used once.
  lastingNumber: false,
  qr: 'qr.svg',
  // Pieces that read aloud reads as one.
  readParts: '.card',
  invite: 'Have a 3D printer? 3D Print Requests keeps track of what family and friends ask for. No sign-up, no ads.',
  more: 'https://jimperry-panda2770.github.io/app-list/',
  thanks: 'With thanks to the designers who share their models online. This app isn\u2019t connected with MakerWorld, Bambu Lab, Printables, Thingiverse or any other model site. QR codes are drawn with QR Code Generator by Kazuhiko Arase. Read aloud icon by Microsoft, from Fluent System Icons.',
  notes: [
    { version: '1.10.0', date: 'January 1, 2027', main: 'With a PIN, the app waits 4 minutes before it locks, and keeps your place.', items: [
      'If you use a PIN, your lists lock after 4 minutes away from the app. Before, they locked as soon as you left it.',
      'They also lock after 4 minutes without a tap, in place of 2. A message still shows 20 seconds before.',
      'After your PIN, you’re back on the same screen. An open form is still there, with anything you half typed.',
      'While it’s locked, nobody can see your form. Someone else asking for a print gets an empty one.',
      'Lock still locks at once, and so does going back from Review.',
      'The 20-second message now shows on top of an open form. It used to be hidden behind it.',
      'Two fixes: the last short message no longer stays behind the locked screen, and a private link that was being made waits for your PIN.'
    ] },
    { version: '1.9.3', date: 'January 1, 2027', main: 'A clearer walkthrough, and easier buttons in the print guide.', items: [
      'The walkthrough has one step on each screen. Back and Next always stay in the same place, and an X closes it.',
      'In the Print guide, the buttons at the top are larger on small phones, and the buttons at the bottom keep the same size on every step.',
      'Short messages stay above the buttons at the bottom, also when the screen turns.'
    ] },
    { version: '1.9.2', date: 'January 1, 2027', main: 'The print guide’s title and buttons fit on one line.', items: [
      'The guide is now called Print guide, so the X stays beside the other buttons at the top.'
    ] },
    { version: '1.9.1', date: 'January 1, 2027', main: 'The Print Manager guide has more room for each step.', items: [
      'Tap a section’s name to jump to another section.',
      'Close is now an X at the top right.',
      'See all on one page is now a small list button at the top.'
    ] },
    { version: '1.9.0', date: 'January 1, 2027', main: 'A picture guide shows how to queue a print in Bambu Handy.', items: [
      'Print Manager guide is for whoever starts the prints. It shows each screen as a drawing, with numbers on what to tap.',
      'Open it from Help, or from a request with How to queue a print.',
      'It covers adding a model, starting a queued print and managing the queue. It works without a signal.'
    ] },
    { version: '1.8.0', date: 'December 31, 2026', main: 'Print something again in one tap, and ask for a color that isn’t on the list.', items: [
      'Print it again fills in a new request with the same model, color, copies and note. Change what you like before you add it. It’s under Finished.',
      'On a linked phone, Print it again is under My requests, once a print is ready or picked up.',
      'Asking for a print has a new choice, Another color. Type the color you’d like, and add a link to it if you have one.',
      'If you have the printer: a new color is marked in Review. See the color opens its page, and Add to my colors puts it on your list.',
      'Phones that haven’t updated can still send and open requests. They show the new color’s name, without its link.'
    ] },
    { version: '1.7.0', date: 'December 31, 2026', main: 'Your phone’s Back button works, and Feedback is on every screen.', items: [
      'Your phone’s Back button closes what’s open or goes back a screen. On the first screen, press it twice to leave the app.',
      'If you typed something, Back asks before it’s lost. With a PIN, going back from Review locks your lists, the same as Lock.',
      'Feedback is on every screen, also during setup, on a form you were sent and when linking a phone. You can send another without starting over.',
      'Feedback can include a picture of the screen. It goes only if you tick its box, and tapping it shows all of it first. Nicknames, prints and links are covered.',
      'Feedback can say which screen and look you were using. You see it first, and can untick it.',
      'Light or dark now has the choices System, Light and Dark. System matches your phone, as before.',
      'Tap a short message to close it, or have it read aloud.'
    ] },
    { version: '1.6.1', date: 'December 31, 2026', main: 'Damaged lists stay safe, and large words fit.', items: [
      'If your saved lists are ever damaged, they stay on this device until you choose what to do, even after you leave the app and come back.',
      'If only your PIN is damaged, the app stays closed. Your recovery code lets you in, and everything you saved is still there.',
      'With the largest words on a phone, buttons and theme names fit. The names of requests are easier to tap.'
    ] },
    { version: '1.6.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number that’s used only for voting, so each phone counts once. Feedback still has no number.'
    ] },
    { version: '1.5.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.4.0', date: 'December 27, 2026', main: 'Each printer\u2019s list is numbered, so you can set what prints first.', items: [
      'Waiting prints have a number. Number 1 is next.',
      'Tap a number to pick its place, or use the arrows as before.'
    ] },
    { version: '1.3.0', date: 'December 27, 2026', main: 'The app asks if a print is done, in case you forgot to mark it.', items: [
      'Open the app when a print should be done by now, and it asks: Finished, Still printing or It failed. Several can be answered together.',
      'Set time says how long a print takes, so the app knows when to ask. Without a time, it asks after 4 hours.',
      'Start a print on a busy printer, and you can mark the old one finished or failed right there.'
    ] },
    { version: '1.2.0', date: 'December 26, 2026', main: 'A clear message shows while the app is working.', items: [
      'Linking a phone, sending a request, backups and feedback show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.1.0', date: 'December 26, 2026', main: 'Link people’s phones to your app.', items: [
      'Give someone a private link or code. Their requests come straight to Review, and they can follow each one.',
      'Linked people see printer notices as they are now, and can cancel until a print starts.',
      'Linking is optional and off until you turn it on, under People. Requests by message work as before.',
      'Add a person yourself, under People.'
    ] },
    { version: '1.0.0', date: 'December 26, 2026', main: 'The first version.', items: [
      'Friends fill in a short form and send you the request as a message. Paste it in, and it waits for your yes.',
      'Works with links from MakerWorld, Printables, Thingiverse and other sites.',
      'Each printer has its own list in order. Split copies between printers, and print failed ones again.',
      'Mark a printer unavailable, such as for maintenance. Friends see a notice on the form you share.',
      'Write a short update to tell someone their print is ready.',
      'Everything stays on this device. There is no sign-up, no ads and no tracking.',
      'Backups locked with a password, an optional PIN, six themes, four text sizes, high contrast and read aloud.'
    ] }
  ]
};

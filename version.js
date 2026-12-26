// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  id: '3d-print-requests',
  name: '3D Print Requests',
  version: '1.0.0',
  url: 'https://jimperry-panda2770.github.io/3d-print-requests/',
  // The address that receives feedback. It can only add feedback, never show it.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  careful: 'Please leave out people\u2019s names.',
  invite: 'Have a 3D printer? 3D Print Requests keeps track of what family and friends ask for. No sign-up, no ads.',
  more: 'https://jimperry-panda2770.github.io/app-list/',
  thanks: 'With thanks to the designers who share their models online. This app isn\u2019t connected with MakerWorld, Bambu Lab, Printables, Thingiverse or any other model site. QR codes are drawn with QR Code Generator by Kazuhiko Arase. Read aloud icon by Microsoft, from Fluent System Icons.',
  notes: [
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

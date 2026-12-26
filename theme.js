// Puts the saved look on the page before anything is drawn.
{ let l = {}; try { l = JSON.parse(localStorage.getItem('3d-print-requests.look')) || {}; } catch { /* starts plain */ }
  Object.assign(document.documentElement.dataset, { look: l.look || 'indigo', mode: l.mode || 'auto', text: l.text || 'normal', contrast: l.contrast ? 'high' : 'normal' }); }

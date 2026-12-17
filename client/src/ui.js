// In-app notifications, confirm box and form validation (no browser popups).
export function toast(text, bad) {
  const box = document.querySelector('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toasts' }));
  const t = Object.assign(document.createElement('div'), { className: 'toast' + (bad ? ' bad' : ''), textContent: text, role: 'status' });
  box.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

export const ask = (text, yes = 'Yes') => new Promise((done) => {
  const d = document.body.appendChild(document.createElement('dialog'));
  d.className = 'ask';
  d.innerHTML = '<p></p><form method="dialog"><button value="no">Keep it</button><button class="btn" value="yes"></button></form>';
  d.querySelector('p').textContent = text;
  d.querySelector('.btn').textContent = yes;
  d.onclose = () => { d.remove(); done(d.returnValue === 'yes'); };
  d.showModal();
});

export function valid(e) {
  e.preventDefault();
  const all = [...e.target.elements].filter((el) => el.willValidate);
  all.forEach((el) => el.classList.remove('bad'));
  const el = all.find((x) => !x.validity.valid || (x.required && !x.value.trim()));
  if (!el) return true;
  const v = el.validity, name = el.dataset.label || el.name || 'This field';
  el.classList.add('bad'); el.focus();
  toast(v.typeMismatch ? 'Enter a valid email address' : v.patternMismatch ? 'Phone number must be 10 digits' : v.tooShort ? `${name} needs at least ${el.minLength} characters` : v.rangeUnderflow || v.rangeOverflow ? `Check the ${name.toLowerCase()}` : `${name} is required`, true);
  return false;
}
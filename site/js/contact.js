// Remet en clair les e-mails et numéros de téléphone, codés dans la page pour décourager les robots de spam.
const decoder = (t) => [...atob(t)].reverse().join('');
document.querySelectorAll('a[data-m], a[data-t]').forEach((a) => {
  a.href = a.dataset.m ? 'mailto:' + decoder(a.dataset.m) : 'tel:' + decoder(a.dataset.t);
  a.querySelectorAll('[data-x]').forEach((s) => { s.textContent = decoder(s.dataset.x); });
});

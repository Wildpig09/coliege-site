// Menu « burger » sur téléphone : ouvre et ferme la liste des liens.
const entete = document.querySelector('.entete');
const bouton = document.querySelector('.burger');
bouton.addEventListener('click', () => {
  const ouvert = entete.classList.toggle('ouvert');
  bouton.setAttribute('aria-expanded', ouvert);
  bouton.textContent = ouvert ? '✕' : '☰';
});
document.querySelectorAll('#menu a').forEach((a) =>
  a.addEventListener('click', () => {
    entete.classList.remove('ouvert');
    bouton.setAttribute('aria-expanded', false);
    bouton.textContent = '☰';
  })
);

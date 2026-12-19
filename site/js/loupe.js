// Agrandir une image (cartes, « Save the date ») dans une fenêtre par-dessus la page.
// On ferme avec la croix, en cliquant à côté, avec Échap ou avec le bouton « retour » du navigateur.
const liens = document.querySelectorAll('a[href$=".png"], a[href$=".jpg"], a[href$=".webp"]');
if (liens.length) {
  const fenetre = document.createElement('dialog');
  fenetre.className = 'loupe';
  fenetre.innerHTML = '<button type="button" aria-label="Fermer">✕</button><img alt="">';
  document.body.append(fenetre);
  const image = fenetre.querySelector('img');

  // Fermer = revenir en arrière dans l'historique : le bouton « retour » fait donc la même chose.
  const fermer = () => { if (fenetre.open) history.back(); };
  window.addEventListener('popstate', () => { if (fenetre.open) fenetre.close(); });
  fenetre.querySelector('button').addEventListener('click', fermer);
  fenetre.addEventListener('click', (e) => { if (e.target === fenetre) fermer(); });
  fenetre.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });

  liens.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    image.src = a.href;
    image.alt = a.querySelector('img')?.alt || a.textContent.trim();
    history.pushState({ loupe: true }, '');
    fenetre.showModal();
  }));
}

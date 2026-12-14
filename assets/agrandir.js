// Agrandir les captures : un clic sur une image dans un cadre de téléphone
// l'ouvre en grand. On passe de l'une à l'autre avec les flèches, le clavier
// ou en glissant le doigt. Sans JavaScript, les images restent affichées
// dans la page, sans pouvoir s'ouvrir.
(() => {
  const images = [...document.querySelectorAll('.phone img')];
  if (images.length === 0 || typeof HTMLDialogElement !== 'function') return;

  const icon = (path) =>
    `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Image en grand');
  viewer.innerHTML = `
    <button type="button" class="viewer-button close" aria-label="Fermer">${icon('M6 6l12 12M18 6L6 18')}</button>
    <button type="button" class="viewer-button previous" aria-label="Image précédente">${icon('M15 5l-7 7 7 7')}</button>
    <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
    <button type="button" class="viewer-button next" aria-label="Image suivante">${icon('M9 5l7 7-7 7')}</button>`;
  document.body.append(viewer);

  const large = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  let current = 0;

  const show = (index) => {
    current = (index + images.length) % images.length;
    const image = images[current];
    large.width = image.getAttribute('width');
    large.height = image.getAttribute('height');
    large.src = image.src;
    large.alt = image.alt;
    caption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent ?? 'La traduction, au-dessus du jeu';
  };

  images.forEach((image, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom';
    button.setAttribute('aria-label', `Agrandir l'image. ${image.alt}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      show(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('.previous').addEventListener('click', () => show(current - 1));
  viewer.querySelector('.next').addEventListener('click', () => show(current + 1));
  // Un clic ailleurs que sur l'image ou les flèches ferme aussi.
  viewer.addEventListener('click', (event) => {
    if (event.target !== large && !event.target.closest('.previous, .next')) viewer.close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  // Glisser d'un doigt ; à deux doigts, on laisse le zoom du navigateur.
  let start = null;
  viewer.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  viewer.addEventListener('touchend', (event) => {
    if (!start) return;
    const x = event.changedTouches[0].clientX - start.clientX;
    const y = event.changedTouches[0].clientY - start.clientY;
    start = null;
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
    if (!zoomed && Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) show(current + (x < 0 ? 1 : -1));
  });
})();

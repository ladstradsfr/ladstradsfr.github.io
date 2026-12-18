// Dernière version de LADS FR, lue sur GitHub (la Release « latest » de ce
// dépôt) : numéro, date, taille, « Quoi de neuf » et empreinte SHA-256 vont
// dans les éléments marqués data-release="…". Sans réseau, ou si GitHub ne
// répond pas, la page garde le texte déjà écrit.
(async () => {
  const targets = document.querySelectorAll('[data-release]');
  if (targets.length === 0) return;
  try {
    const response = await fetch('https://api.github.com/repos/ladstradsfr/ladstradsfr.github.io/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return;
    const release = await response.json();
    const apk = (release.assets || []).find((asset) => asset.name === 'LADS-FR.apk');
    const values = {
      version: (release.tag_name || '').replace(/^v/, ''),
      date: release.published_at
        ? new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(release.published_at))
        : '',
      size: apk ? `${Math.round(apk.size / (1024 * 1024))} Mo` : '',
      sha256: apk && apk.digest ? apk.digest.replace(/^sha256:/, '') : '',
      notes: (release.body || '').replace(/\*\*/g, '').trim(),
    };
    for (const element of targets) {
      const value = values[element.dataset.release];
      if (value) element.textContent = value;
    }
  } catch {
    // Pas de réseau : le texte écrit dans la page reste.
  }
})();

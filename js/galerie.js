/* Visionneuse (lightbox) des albums de la galerie.
 *
 * Chaque album ayant des photos porte un bouton .album-ouvrir avec l'attribut
 * data-photos (identifiants séparés par des espaces) et data-titre. Au clic, on
 * ouvre une visionneuse plein écran ; la première photo est la couverture.
 * Les fichiers sont dans img/galerie/<id>.webp quand l'album porte
 * data-format="webp" (photos publiées par MyTCI depuis novembre 2026), sinon
 * img/galerie/<id>.jpg. Si une photo manque sous ce nom, l'autre format est
 * tenté une fois : un album qui mêle anciennes et nouvelles photos s'affiche.
 * Servi depuis le même domaine : autorisé par la politique de sécurité du site.
 *
 * Pages Résultats et Compétitions (photo du bilan d'une équipe), accueil (image
 * d'une info du jour) et Partenaires (image d'une offre) : chaque vignette est un
 * bouton .photo-ouvrir
 * qui porte directement les adresses des images (data-srcs, séparées par des
 * espaces) et sa position dans la série (data-depart). La visionneuse s'ouvre
 * sur cette photo, sans déduire de nom de fichier. data-legendes (facultatif)
 * donne, en JSON et dans le même ordre, la légende de chaque photo (l'équipe,
 * par exemple), affichée avant le titre.
 */
(function () {
  var ouvrables = Array.prototype.slice.call(document.querySelectorAll('.album-ouvrir, .photo-ouvrir'));
  if (!ouvrables.length) return;

  // Visionneuse construite une seule fois, ajoutée en fin de page.
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.hidden = true;
  lb.innerHTML =
    '<button class="lightbox-fermer" type="button" aria-label="Fermer">×</button>' +
    '<div class="lightbox-scene">' +
      '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Photo précédente">‹</button>' +
      '<img class="lightbox-img" alt="">' +
      '<button class="lightbox-btn lightbox-next" type="button" aria-label="Photo suivante">›</button>' +
      '<p class="lightbox-legende"></p>' +
      '<p class="lightbox-compteur"></p>' +
    '</div>';
  document.body.appendChild(lb);

  var img      = lb.querySelector('.lightbox-img');
  var legende  = lb.querySelector('.lightbox-legende');
  var compteur = lb.querySelector('.lightbox-compteur');
  var btnPrev  = lb.querySelector('.lightbox-prev');
  var btnNext  = lb.querySelector('.lightbox-next');
  var btnClose = lb.querySelector('.lightbox-fermer');

  var photos = [], legendes = [], index = 0, titre = '', declencheur = null, format = 'jpg', directs = false;

  function chemin(id, ext) { return directs ? id : 'img/galerie/' + id + '.' + ext; }

  // Photo introuvable sous le format attendu : on tente l'autre, une seule fois.
  img.addEventListener('error', function () {
    if (directs || !img.getAttribute('src') || img.dataset.repli) return;
    img.dataset.repli = '1';
    img.src = chemin(photos[index], format === 'webp' ? 'jpg' : 'webp');
  });

  function montrer() {
    delete img.dataset.repli;
    img.src = chemin(photos[index], format);
    var leg = legendes[index] || '';
    img.alt = leg || (titre + ' — photo ' + (index + 1));
    legende.textContent = leg ? leg + (titre ? ' · ' + titre : '') : titre;
    var multi = photos.length > 1;
    compteur.textContent = multi ? (index + 1) + ' / ' + photos.length : '';
    btnPrev.style.display = multi ? '' : 'none';
    btnNext.style.display = multi ? '' : 'none';
  }
  function ouvrir(a) {
    directs = a.hasAttribute('data-srcs');
    var data = (a.getAttribute(directs ? 'data-srcs' : 'data-photos') || '').split(/\s+/).filter(Boolean);
    if (!data.length) return;
    photos = data;
    index = Math.min(Math.max(parseInt(a.getAttribute('data-depart'), 10) || 0, 0), data.length - 1);
    format = a.getAttribute('data-format') === 'webp' ? 'webp' : 'jpg';
    titre = a.getAttribute('data-titre') || '';
    legendes = [];
    try { legendes = JSON.parse(a.getAttribute('data-legendes') || '[]'); } catch (e) {}
    if (!Array.isArray(legendes)) legendes = [];
    declencheur = a;
    montrer();
    lb.hidden = false;
    lb.classList.add('ouvert');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }
  function fermer() {
    lb.classList.remove('ouvert');
    lb.hidden = true;
    img.src = '';
    document.body.style.overflow = '';
    if (declencheur) declencheur.focus();
  }
  function bouger(d) {
    if (photos.length < 2) return;
    index = (index + d + photos.length) % photos.length;
    montrer();
  }

  ouvrables.forEach(function (a) {
    a.addEventListener('click', function () { ouvrir(a); });
  });
  btnPrev.addEventListener('click', function () { bouger(-1); });
  btnNext.addEventListener('click', function () { bouger(1); });
  btnClose.addEventListener('click', fermer);
  lb.addEventListener('click', function (e) { if (e.target === lb) fermer(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fermer();
    else if (e.key === 'ArrowLeft') bouger(-1);
    else if (e.key === 'ArrowRight') bouger(1);
  });
})();

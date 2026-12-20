// ============================================================
//  LIEN DE LA BOUTIQUE HELLOASSO
//  Remplace "#" par l'adresse de la boutique, entre guillemets,
//  par exemple : "https://www.helloasso.com/associations/..."
//  Tant que la valeur est "#", les boutons « Commander »
//  affichent « Boutique bientôt ouverte ».
// ============================================================
const HELLOASSO_URL = "https://www.helloasso.com/associations/esprit-trail-chanterac/boutiques/tenues-club-etc";

// ============================================================
//  ALBUM « LE CLUB EN IMAGES » (photos dans etc-images/club/)
//  Une ligne par photo : le nom du fichier, puis une courte
//  description (lue par les lecteurs d'écran).
//  grand: true  = la photo prend une place double dans l'album.
//  Pour retirer une photo, supprime sa ligne.
// ============================================================
const CLUB_PHOTOS = [
  { src: "saison-2026-2027.jpg", alt: "Le groupe du club réuni sur un chemin de campagne, saison 2026-2027", grand: true },
  { src: "groupe-eglise.jpg",    alt: "Des membres du club en veste rouge devant une église" },
  { src: "arche-dordogne.jpg",   alt: "Des coureurs du club devant une arche de course Dordogne", grand: true },
  { src: "medailles.jpg",        alt: "Trois coureuses avec leur médaille après une course" },
  { src: "groupe-pluie.jpg",     alt: "Le groupe réuni sous la pluie avant une course" },
  { src: "repas-club.jpg",       alt: "Un repas du club autour d'une grande table" },
  { src: "dossards.jpg",         alt: "Deux coureuses souriantes avec leur dossard" },
  { src: "groupe-chien.jpg",     alt: "Des coureurs avec un chien et une poussette au départ d'un trail" },
  { src: "selfie-village.jpg",   alt: "Quatre membres du club en selfie dans une rue de village" },
  { src: "podium.jpg",           alt: "Des coureuses médaillées sur un podium" },
  { src: "selfie-depart.jpg",    alt: "Selfie du groupe dans la foule d'un départ de course" },
  { src: "remise-prix.jpg",      alt: "Une remise de prix en plein air" },
  { src: "soiree-club.jpg",      alt: "Une soirée du club réunissant de nombreux membres" },
  { src: "salle-club.jpg",       alt: "Des membres du club réunis dans une salle" },
];


(function () {
  "use strict";

  const CLUB_DIR = "etc-images/club/";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Boutons « Commander » ---
  const shopOpen = HELLOASSO_URL && HELLOASSO_URL !== "#";
  const toast = document.querySelector(".toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3000);
  }

  const haWidget = document.getElementById("haWidget");
  document.querySelectorAll("[data-order]").forEach(function (btn) {
    if (haWidget) {
      btn.href = "#commander";          // descend vers la boutique intégrée
    } else if (shopOpen) {
      btn.href = HELLOASSO_URL;
    } else {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        showToast("Boutique bientôt ouverte");
      });
    }
  });

  // --- Boutique HelloAsso intégrée : la hauteur s'ajuste au contenu ---
  if (haWidget) {
    window.addEventListener("message", function (e) {
      if (e.source !== haWidget.contentWindow || !e.data) return;
      const h = Number(e.data.height);
      if (h > 0) haWidget.style.height = h + "px";
    });
  }

  // --- Logo : affiché seulement s'il existe ---
  const logo = document.querySelector(".logo");
  const logoProbe = new Image();
  logoProbe.onload = function () {
    logo.src = logoProbe.src;
    logo.alt = "Logo Esprit Trail Chantérac";
    logo.hidden = false;
  };
  logoProbe.src = CLUB_DIR + "logo.png";

  // --- Sweat : face / dos ---
  document.querySelectorAll("[data-flip]").forEach(function (media) {
    const buttons = media.parentElement.querySelectorAll(".view-btn");
    function show(view) {
      media.classList.toggle("is-back", view === "back");
      buttons.forEach(function (b) {
        const on = b.dataset.view === view;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); show(b.dataset.view); });
    });
    // Toucher la photo sur mobile bascule aussi
    media.addEventListener("click", function () {
      if (!window.matchMedia("(hover: hover)").matches) {
        show(media.classList.contains("is-back") ? "front" : "back");
      }
    });
  });

  // --- Coupe Femme / Homme : même prix, coupes différentes ---
  const cutButtons = document.querySelectorAll(".cut-btn");
  function showCut(cut) {
    cutButtons.forEach(function (b) {
      const on = b.dataset.cut === cut;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll(".product .cut").forEach(function (el) {
      el.textContent = "Coupe " + cut;
    });
    // Un article réservé à une coupe (ex. la jupe-short) est masqué pour l'autre
    document.querySelectorAll(".product[data-only]").forEach(function (card) {
      card.hidden = card.dataset.only !== cut;
    });
  }
  cutButtons.forEach(function (b) {
    b.addEventListener("click", function () { showCut(b.dataset.cut); });
  });
  if (cutButtons.length) showCut("femme");

  // --- Photo produit absente : cadre « Photo à venir » ---
  document.querySelectorAll(".product-media .product-img").forEach(function (img) {
    function missing() {
      img.hidden = true;
      if (!img.classList.contains("back") && !img.parentElement.querySelector(".img-missing")) {
        const ph = document.createElement("div");
        ph.className = "img-missing";
        ph.textContent = "Photo à venir";
        img.after(ph);
      }
    }
    img.addEventListener("error", missing);
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) missing();
  });

  // --- Photos du club : mur du haut de page + carrousel 3D ---
  const gallery = document.querySelector(".gallery");
  const wall = document.querySelector(".wall");
  const stage = document.querySelector(".carousel-stage");
  const counter = document.querySelector(".carousel-count");
  let photos = CLUB_PHOTOS.slice();
  let cards = [];
  let pos = 0;          // position du carrousel (index, peut être décimal pendant le glissement)
  let spacing = 200;    // distance entre deux photos, recalculée selon la largeur

  function wrap(i) { const n = cards.length; return ((i % n) + n) % n; }

  if (photos.length) gallery.hidden = false;

  // Mur de photos : 6 colonnes qui défilent lentement, en sens alternés.
  // Chaque colonne reçoit les photos dans un ordre décalé, répété deux fois
  // pour une boucle sans à-coup.
  if (wall && photos.length) {
    for (let c = 0; c < 6; c++) {
      const col = document.createElement("div");
      col.className = "wall-col";
      const track = document.createElement("div");
      track.className = "wall-track";
      track.style.setProperty("--dur", (70 + c * 9) + "s");
      const order = photos.slice(c * 2 % photos.length).concat(photos.slice(0, c * 2 % photos.length)).slice(0, 7);
      order.concat(order).forEach(function (photo) {
        const img = document.createElement("img");
        img.src = CLUB_DIR + photo.src;
        img.alt = "";
        img.decoding = "async";
        img.addEventListener("error", function () { img.remove(); });
        track.appendChild(img);
      });
      col.appendChild(track);
      wall.appendChild(col);
    }
  }

  // Carrousel
  photos.forEach(function (photo) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "c-card";
    card.setAttribute("aria-label", photo.alt);
    const img = document.createElement("img");
    img.src = CLUB_DIR + photo.src;
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.addEventListener("error", function () {
      const i = cards.indexOf(card);
      if (i < 0) return;
      cards.splice(i, 1);
      photos.splice(i, 1);
      card.remove();
      if (!cards.length) { gallery.hidden = true; return; }
      layout();
    });
    card.appendChild(img);
    stage.appendChild(card);
    cards.push(card);
  });

  function layout() {
    const n = cards.length;
    if (!n) return;
    cards.forEach(function (card, i) {
      let d = i - pos;
      d = ((d % n) + n) % n;
      if (d > n / 2) d -= n;
      const ad = Math.abs(d);
      const side = Math.max(-1, Math.min(1, d));
      card.style.transform =
        "translate(-50%, -50%) translateX(" + (d * spacing).toFixed(1) + "px) " +
        "translateZ(" + (-ad * 170).toFixed(1) + "px) " +
        "rotateY(" + (-side * 24).toFixed(1) + "deg)";
      card.style.opacity = ad > 3.5 ? "0" : String(Math.max(0, 1 - Math.max(0, ad - 1.5) * 0.35));
      card.style.zIndex = String(100 - Math.round(ad * 10));
      const center = ad < 0.5;
      card.classList.toggle("is-center", center);
      card.tabIndex = center ? 0 : -1;
      card.style.pointerEvents = ad > 3.5 ? "none" : "";
    });
    counter.textContent = (wrap(Math.round(pos)) + 1) + " / " + n;
  }

  function measure() {
    if (!cards.length) return;
    spacing = cards[0].offsetWidth * 0.55;
    layout();
  }
  function goTo(p) { pos = p; layout(); }
  function step(delta) { goTo(Math.round(pos) + delta); }

  document.querySelector(".c-prev").addEventListener("click", function () { step(-1); pauseAuto(); });
  document.querySelector(".c-next").addEventListener("click", function () { step(1); pauseAuto(); });

  // Clic : la photo du centre s'ouvre, une photo de côté vient au centre
  let dragged = false;
  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      if (dragged) return;
      const i = cards.indexOf(card);
      let d = i - wrap(Math.round(pos));
      const n = cards.length;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      if (d === 0) openLightbox(i, card);
      else goTo(Math.round(pos) + d);
      pauseAuto();
    });
  });

  // Glisser au doigt ou à la souris
  let startX = 0, startPos = 0, pointerId = null;
  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startPos = pos;
    dragged = false;
  });
  stage.addEventListener("pointermove", function (e) {
    if (e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    if (!dragged && Math.abs(dx) > 6) {
      dragged = true;
      stage.classList.add("is-dragging");
      stage.setPointerCapture(pointerId);
      pauseAuto();
    }
    if (dragged) { pos = startPos - dx / spacing; layout(); }
  });
  function endDrag(e) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    if (dragged) {
      stage.classList.remove("is-dragging");
      goTo(Math.round(pos));
      setTimeout(function () { dragged = false; }, 0);
    }
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  // Flèches du clavier quand le carrousel a le focus
  stage.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); stage.querySelector(".is-center").focus(); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); stage.querySelector(".is-center").focus(); }
  });

  // Défilement automatique, en pause dès qu'on interagit
  let autoTimer = null, resumeTimer = null, inView = false;
  function startAuto() {
    if (reduceMotion || autoTimer || !inView || cards.length < 2) return;
    autoTimer = setInterval(function () {
      if (document.hidden || !lb.hidden) return;
      step(1);
    }, 4000);
  }
  function stopAuto() { clearInterval(autoTimer); autoTimer = null; }
  function pauseAuto() {
    stopAuto();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(startAuto, 8000);
  }
  const carousel = document.querySelector(".carousel");
  carousel.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") stopAuto(); });
  carousel.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") startAuto(); });
  carousel.addEventListener("focusin", stopAuto);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) startAuto(); else stopAuto();
    }, { threshold: 0.4 }).observe(carousel);
  }

  window.addEventListener("resize", measure);
  measure();

  // --- Visionneuse plein écran ---
  const lb = document.querySelector(".lightbox");
  const lbImg = lb.querySelector(".lb-img");
  const lbCount = lb.querySelector(".lb-count");
  const lbClose = lb.querySelector(".lb-close");
  const lbPrev = lb.querySelector(".lb-prev");
  const lbNext = lb.querySelector(".lb-next");
  let current = 0;
  let opener = null;

  function render() {
    const p = photos[current];
    lbImg.classList.remove("is-loaded");
    lbImg.onload = function () { lbImg.classList.add("is-loaded"); };
    lbImg.src = CLUB_DIR + p.src;
    lbImg.alt = p.alt;
    lbCount.textContent = (current + 1) + " / " + photos.length;
  }
  function openLightbox(i, from) {
    if (i < 0) return;
    current = i;
    opener = from;
    render();
    lb.hidden = false;
    document.documentElement.classList.add("no-scroll");
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    lbClose.focus();
  }
  function closeLightbox() {
    goTo(Math.round(pos) + (function () {
      let d = current - wrap(Math.round(pos)); const n = cards.length;
      if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d;
    })());
    opener = cards[current] || opener;
    lb.classList.remove("is-open");
    document.documentElement.classList.remove("no-scroll");
    setTimeout(function () { lb.hidden = true; }, reduceMotion ? 0 : 250);
    if (opener) opener.focus();
  }
  function lbStep(delta) {
    current = (current + delta + photos.length) % photos.length;
    render();
  }

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () { lbStep(-1); });
  lbNext.addEventListener("click", function () { lbStep(1); });
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lb-stage")) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") lbStep(-1);
    else if (e.key === "ArrowRight") lbStep(1);
    else if (e.key === "Tab") {
      // garde le focus dans la visionneuse
      const items = [lbClose, lbPrev, lbNext];
      const at = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(at + (e.shiftKey ? items.length - 1 : 1)) % items.length].focus();
    }
  });

  // Glisser du doigt pour changer de photo
  let touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) lbStep(dx < 0 ? 1 : -1);
    touchX = null;
  });

  // --- Effets liés au défilement : photo 3D, parallaxe, phrase mot par mot ---
  const csFrame = document.querySelector(".cs-frame");
  const productImgs = document.querySelectorAll(".product-img.studio");
  const words = document.querySelector("[data-words]");
  let wordEls = [];
  if (words) {
    const text = words.textContent.trim().split(/\s+/);
    words.setAttribute("aria-label", words.textContent.trim());
    words.textContent = "";
    text.forEach(function (w, i) {
      const span = document.createElement("span");
      span.className = "w";
      span.setAttribute("aria-hidden", "true");
      span.textContent = w;
      words.appendChild(span);
      if (i < text.length - 1) words.appendChild(document.createTextNode(" "));
      wordEls.push(span);
    });
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function onScrollEffects() {
    scrollTicking = false;
    const vh = window.innerHeight;

    // Photo 3D : inclinée en arrivant, droite au milieu de l'écran
    if (csFrame) {
      const r = csFrame.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
      csFrame.style.setProperty("--cs-rot", ((1 - p) * 28).toFixed(2) + "deg");
      csFrame.style.setProperty("--cs-scale", (0.86 + p * 0.14).toFixed(3));
    }

    // Parallaxe des photos de tenues dans leur cadre
    productImgs.forEach(function (img) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const off = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = "translateY(" + (off * -18).toFixed(1) + "px)";
    });

    // Phrase qui s'allume mot par mot
    if (wordEls.length) {
      const r = words.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.45), 0, 1);
      const lit = Math.round(p * wordEls.length);
      wordEls.forEach(function (w, i) { w.classList.toggle("on", i < lit); });
    }
  }

  let scrollTicking = false;
  if (!reduceMotion) {
    window.addEventListener("scroll", function () {
      if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScrollEffects); }
    }, { passive: true });
    window.addEventListener("resize", onScrollEffects);
    onScrollEffects();
  } else {
    wordEls.forEach(function (w) { w.classList.add("on"); });
  }

  // --- Sweat du haut de page qui suit légèrement la souris ---
  const hero = document.querySelector(".hero");
  const sweat = document.querySelector(".hero-sweat");
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      sweat.style.setProperty("--px", (x * 24).toFixed(1) + "px");
      sweat.style.setProperty("--py", (y * 16).toFixed(1) + "px");
    });
    hero.addEventListener("pointerleave", function () {
      sweat.style.setProperty("--px", "0px");
      sweat.style.setProperty("--py", "0px");
    });
  }

  // --- Halo qui suit la souris sur les étapes ---
  document.querySelectorAll("[data-spotlight] li").forEach(function (li) {
    li.addEventListener("pointermove", function (e) {
      const r = li.getBoundingClientRect();
      li.style.setProperty("--mx", (e.clientX - r.left) + "px");
      li.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
    li.addEventListener("pointerleave", function () {
      li.style.setProperty("--mx", "-999px");
    });
  });

  // --- Apparition douce au défilement ---
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }
})();

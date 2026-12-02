// ============================================================
//  LIEN DE LA BOUTIQUE HELLOASSO
//  Remplace "#" par l'adresse de la boutique, entre guillemets,
//  par exemple : "https://www.helloasso.com/associations/..."
//  Tant que la valeur est "#", les boutons « Commander »
//  affichent « Boutique bientôt ouverte ».
// ============================================================
const HELLOASSO_URL = "#";

// ============================================================
//  PHOTOS DU CLUB (dossier etc-images/club/)
//  Un nom de fichier par ligne, entre guillemets, suivi d'une virgule.
//  Exemple :  "sortie-foret.jpg",
//  La première remplace le sweat en haut de la page ; toutes
//  apparaissent dans « Le club en images ».
//  Liste vide = sweat en haut de page, galerie cachée.
// ============================================================
const CLUB_PHOTOS = [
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

  document.querySelectorAll("[data-order]").forEach(function (btn) {
    if (shopOpen) {
      btn.href = HELLOASSO_URL;
    } else {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        showToast("Boutique bientôt ouverte");
      });
    }
  });

  // --- Logo : affiché seulement s'il existe ---
  const logo = document.querySelector(".logo");
  const logoProbe = new Image();
  logoProbe.onload = function () {
    logo.src = logoProbe.src;
    logo.alt = "Logo Esprit Trail Chantérac";
    logo.hidden = false;
  };
  logoProbe.src = CLUB_DIR + "logo.png";

  // --- Haut de page : photo du club si disponible ---
  if (CLUB_PHOTOS.length) {
    const hero = document.querySelector(".hero");
    const heroImg = document.querySelector(".hero-img");
    const probe = new Image();
    probe.onload = function () {
      heroImg.src = probe.src;
      heroImg.alt = "Le club Esprit Trail Chantérac";
      hero.classList.add("has-photo");
    };
    probe.src = CLUB_DIR + CLUB_PHOTOS[0];
  }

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

  // --- Galerie « Le club en images » ---
  const gallery = document.querySelector(".gallery");
  const track = document.querySelector(".gallery-track");
  if (CLUB_PHOTOS.length) gallery.hidden = false;
  CLUB_PHOTOS.forEach(function (name, i) {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = "Le club Esprit Trail Chantérac, photo " + (i + 1);
    img.addEventListener("error", function () {
      figure.remove();
      if (!track.children.length) gallery.hidden = true;
    });
    img.src = CLUB_DIR + name;
    figure.appendChild(img);
    track.appendChild(figure);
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

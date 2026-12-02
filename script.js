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
//  La première sert de fond au bandeau d'accueil ; toutes
//  apparaissent dans « Le club en images ».
//  Liste vide = sweat dans le bandeau, galerie cachée.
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
    toast.hidden = true;
    void toast.offsetWidth; // relance l'animation
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3500);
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

  // --- En-tête : fond flou après le début du défilement ---
  const header = document.querySelector(".site-header");
  function onScrollHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  // --- Logo : affiché seulement s'il existe ---
  const logo = document.querySelector(".logo");
  const logoProbe = new Image();
  logoProbe.onload = function () {
    logo.src = logoProbe.src;
    logo.alt = "Logo Esprit Trail Chantérac";
    logo.hidden = false;
  };
  logoProbe.src = CLUB_DIR + "logo.png";

  // --- Bandeau : photo du club si disponible, sinon le sweat ---
  const hero = document.querySelector(".hero");
  const heroImg = document.querySelector(".hero-img");
  hero.classList.add("is-product");
  if (CLUB_PHOTOS.length) {
    const probe = new Image();
    probe.onload = function () {
      heroImg.src = probe.src;
      hero.classList.remove("is-product");
    };
    probe.src = CLUB_DIR + CLUB_PHOTOS[0];
  }

  // --- Sweat : face / dos (survol sur ordinateur, toucher sur mobile) ---
  document.querySelectorAll("[data-flip]").forEach(function (media) {
    const btn = media.querySelector(".flip-btn");
    const label = btn.querySelector(".flip-label");
    function toggle() {
      const back = !media.classList.contains("is-back");
      media.classList.toggle("is-back", back);
      btn.setAttribute("aria-pressed", String(back));
      label.textContent = back ? "Voir la face" : "Voir le dos";
    }
    btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
    media.addEventListener("click", function () {
      if (!window.matchMedia("(hover: hover)").matches) toggle();
    });
  });

  // --- Photo produit absente : cadre « Photo à venir » ---
  document.querySelectorAll(".card-media .media-img").forEach(function (img) {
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

  // Parallaxe légère : chaque photo glisse un peu moins vite que son cadre
  if (!reduceMotion) {
    let ticking = false;
    function parallax() {
      ticking = false;
      const center = window.innerWidth / 2;
      track.querySelectorAll("figure").forEach(function (fig) {
        const r = fig.getBoundingClientRect();
        const offset = (r.left + r.width / 2 - center) / window.innerWidth;
        fig.firstChild.style.setProperty("--px", (offset * -6).toFixed(2) + "%");
      });
    }
    function request() {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }
    track.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();
  }

  // --- Apparition au scroll (fondu + montée, en cascade) ---
  const revealEls = document.querySelectorAll(".reveal");
  const stepsTrack = document.querySelector(".steps-track");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
    stepsTrack.classList.add("is-drawn");
  } else {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target === stepsTrack ? "is-drawn" : "is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    io.observe(stepsTrack);
  }
})();

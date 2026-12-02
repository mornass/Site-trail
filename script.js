// ============================================================
//  LIEN DE LA BOUTIQUE HELLOASSO
//  Remplace "#" par l'adresse de la boutique, entre guillemets,
//  par exemple : "https://www.helloasso.com/associations/..."
//  Tant que la valeur est "#", les boutons « Commander »
//  affichent « Boutique bientôt ouverte ».
// ============================================================
const HELLOASSO_URL = "#";


(function () {
  "use strict";

  const shopOpen = HELLOASSO_URL && HELLOASSO_URL !== "#";

  // --- Boutons « Commander » ---
  const toast = document.querySelector(".toast");
  let toastTimer;

  function showToast(message) {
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

  // --- Sweat : voir la face / le dos ---
  document.querySelectorAll(".flip-btn").forEach(function (btn) {
    const img = btn.parentElement.querySelector(".product-img");
    if (!img || !img.dataset.back) return;

    // Précharge la photo du dos pour une bascule instantanée
    new Image().src = img.dataset.back;

    btn.addEventListener("click", function () {
      const showBack = btn.getAttribute("aria-pressed") !== "true";
      img.src = showBack ? img.dataset.back : img.dataset.front;
      img.alt = showBack ? img.dataset.altBack : img.dataset.altFront;
      btn.textContent = showBack ? "Voir la face" : "Voir le dos";
      btn.setAttribute("aria-pressed", String(showBack));
    });
  });

  // --- Images absentes : logo masqué, photo produit remplacée ---
  function handleMissing(img) {
    if (img.hasAttribute("data-hide-if-missing")) {
      img.hidden = true;
      return;
    }
    if (img.classList.contains("product-img")) {
      img.hidden = true;
      if (!img.parentElement.querySelector(".img-missing")) {
        const ph = document.createElement("div");
        ph.className = "img-missing";
        ph.textContent = "Photo à venir";
        img.after(ph);
      }
    }
  }

  function restore(img) {
    img.hidden = false;
    const ph = img.parentElement.querySelector(".img-missing");
    if (ph) ph.remove();
  }

  document.querySelectorAll(".logo, .product-img").forEach(function (img) {
    img.addEventListener("error", function () { handleMissing(img); });
    img.addEventListener("load", function () { restore(img); });
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) {
      handleMissing(img);
    }
  });
})();

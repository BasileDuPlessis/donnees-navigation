// Fait apparaître chaque section quand on arrive dessus
const observateur = new IntersectionObserver((entrees) => {
  entrees.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      observateur.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".apparait").forEach((el) => observateur.observe(el));

// Menu : sur téléphone (pas de survol), le clic sur les 3 traits ouvre/ferme le menu
const menu = document.getElementById("menu");
const burger = menu.querySelector(".burger");
burger.addEventListener("click", () => {
  const ouvert = menu.classList.toggle("ouvert");
  burger.setAttribute("aria-expanded", ouvert);
});
// Ferme le menu après avoir cliqué sur un lien
menu.querySelectorAll(".panneau a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("ouvert");
    burger.setAttribute("aria-expanded", "false");
    document.activeElement.blur();
  })
);

// Effet 3D : les cartes et photos s'inclinent vers la souris
document.querySelectorAll(".carte, .tilt").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) scale(1.04)`;
  });
  el.addEventListener("mouseleave", () => (el.style.transform = ""));
});

// Barre de progression en haut de la page
const progres = document.getElementById("progres");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progres.style.width = (window.scrollY / max) * 100 + "%";
});

// Clic sur une photo : affichage en grand
const lightbox = document.getElementById("lightbox");
const lbImg = lightbox.querySelector("img");
const lbTexte = lightbox.querySelector("p");
document.querySelectorAll(".photo").forEach((p) =>
  p.addEventListener("click", () => {
    // petit délai pour laisser passer un double-clic (like)
    clearTimeout(p._t);
    p._t = setTimeout(() => {
      const img = p.querySelector("img");
      lbImg.src = img.src.replace("w=800", "w=1600");
      lbImg.alt = img.alt;
      lbTexte.textContent = p.dataset.legende || "";
      lightbox.classList.add("ouvert");
    }, 260);
  })
);
lightbox.addEventListener("click", () => lightbox.classList.remove("ouvert"));
document.addEventListener("keydown", (e) => e.key === "Escape" && lightbox.classList.remove("ouvert"));

// Double-clic sur une photo : like avec cœur qui éclate + compteur
document.querySelectorAll(".photo").forEach((p) => {
  const compteur = document.createElement("span");
  compteur.className = "likes";
  let n = 12 + Math.floor(Math.random() * 40);
  let aime = false;
  const maj = () => (compteur.textContent = (aime ? "♥ " : "♡ ") + n);
  maj();
  p.appendChild(compteur);
  p.addEventListener("dblclick", (e) => {
    clearTimeout(p._t);
    if (!aime) { aime = true; n++; maj(); compteur.classList.add("aime"); }
    const coeur = document.createElement("span");
    coeur.className = "coeur";
    coeur.textContent = "♥";
    const r = p.getBoundingClientRect();
    coeur.style.left = e.clientX - r.left + "px";
    coeur.style.top = e.clientY - r.top + "px";
    p.appendChild(coeur);
    setTimeout(() => coeur.remove(), 900);
  });
});

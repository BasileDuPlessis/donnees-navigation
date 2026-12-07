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
    menu.classList.add("ferme"); // force la fermeture même si la souris est encore dessus
    burger.setAttribute("aria-expanded", "false");
    document.activeElement.blur();
  })
);

// Le menu peut de nouveau s'ouvrir au survol dès que la souris le quitte
menu.addEventListener("mouseleave", () => menu.classList.remove("ferme"));

// Barre de progression en haut de la page
const progres = document.getElementById("progres");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progres.style.width = (window.scrollY / max) * 100 + "%";
});



// Fond : défile plus lentement que la page
const sections = document.querySelectorAll(".section");
function parallaxe() {
  sections.forEach((s) => {
    const r = s.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    s.style.setProperty("--sy", r.top * -0.18 + "px");
  });
}
window.addEventListener("scroll", parallaxe);
parallaxe();



// ===== Titre en machine à écrire =====
(function () {
  const h1 = document.querySelector("#accueil h1");
  const texte = h1.textContent;
  h1.setAttribute("aria-label", texte);
  h1.textContent = "";
  const lettres = [];
  texte.split(" ").forEach((mot, i, tab) => {
    const m = document.createElement("span");
    m.className = "mot"; m.setAttribute("aria-hidden", "true");
    [...mot].forEach((ch) => {
      const l = document.createElement("span");
      l.className = "lettre"; l.textContent = ch; m.appendChild(l); lettres.push(l);
    });
    h1.appendChild(m);
    if (i < tab.length - 1) h1.appendChild(document.createTextNode(" "));
  });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { lettres.forEach((l) => l.classList.add("ecrite")); return; }
  let i = 0;
  setTimeout(function frappe() {
    if (i > 0) lettres[i - 1].classList.remove("curseur-ecriture");
    if (i < lettres.length) {
      lettres[i].classList.add("ecrite", "curseur-ecriture");
      i++;
      setTimeout(frappe, 70 + Math.random() * 60);
    } else {
      lettres[lettres.length - 1].classList.add("curseur-ecriture");
      setTimeout(() => lettres[lettres.length - 1].classList.remove("curseur-ecriture"), 3000);
    }
  }, 600);
})();

// ===== Points de navigation (défilement plein écran) =====
const pointsNav = document.getElementById("points");
const toutesSections = [...document.querySelectorAll("header.section, section.section")];
toutesSections.forEach((sec) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "Aller à la section " + (sec.querySelector("h1, h2")?.textContent || sec.id));
  b.addEventListener("click", () => sec.scrollIntoView({ behavior: "smooth" }));
  pointsNav.appendChild(b);
  sec._point = b;
});
const obsSections = new IntersectionObserver((entrees) => {
  entrees.forEach((e) => e.isIntersecting && toutesSections.forEach((s) => s._point.classList.toggle("actif", s === e.target)));
}, { threshold: 0.55 });
toutesSections.forEach((s) => obsSections.observe(s));

// ===== Démo : ce que ton navigateur sait =====
(function () {
  const ua = navigator.userAgent;
  const navigateur = /Edg\//.test(ua) ? "Microsoft Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Inconnu";
  const systeme = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS"
    : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Inconnu";
  const debut = Date.now();
  const nbCookies = () => (document.cookie ? document.cookie.split(";").length : 0);
  let sx2 = 0, sy3 = 0;
  window.addEventListener("mousemove", (e) => { sx2 = e.clientX; sy3 = e.clientY; });
  const infos = [
    ["🌐", "Navigateur", () => navigateur],
    ["💻", "Système", () => systeme],
    ["🗣️", "Langue", () => navigator.language],
    ["🌍", "Fuseau horaire", () => Intl.DateTimeFormat().resolvedOptions().timeZone],
    ["🕒", "Heure chez toi", () => new Date().toLocaleTimeString("fr-FR"), true],
    ["🖥️", "Écran", () => `${screen.width} × ${screen.height} px`],
    ["🪟", "Fenêtre", () => `${innerWidth} × ${innerHeight} px`, true],
    ["🔍", "Netteté de l'écran", () => `×${window.devicePixelRatio}`],
    ["🧠", "Cœurs du processeur", () => navigator.hardwareConcurrency || "Non communiqué"],
    ["🍪", "Cookies autorisés", () => (navigator.cookieEnabled ? "Oui" : "Non")],
    ["📒", "Cookies lisibles ici", () => nbCookies()],
    ["🎨", "Thème préféré", () => (matchMedia("(prefers-color-scheme: dark)").matches ? "Sombre" : "Clair")],
    ["📶", "Connexion", () => (navigator.onLine ? "En ligne" : "Hors ligne") + (navigator.connection?.effectiveType ? " (" + navigator.connection.effectiveType + ")" : "")],
    ["↩️", "Venu de", () => document.referrer || "Directement (ou fichier local)"],
    ["⏱️", "Temps passé ici", () => Math.floor((Date.now() - debut) / 1000) + " s", true],
    ["🖱️", "Position de la souris", () => `${sx2}, ${sy3}`, true],
  ];
  const conteneur = document.getElementById("infos");
  const vals = infos.map(([ico, etiq, f, live]) => {
    const c = document.createElement("article");
    c.className = "carte" + (live ? " live" : "");
    const e = document.createElement("div"); e.className = "etiq"; e.textContent = ico + " " + etiq;
    const v = document.createElement("div"); v.className = "val";
    c.append(e, v); conteneur.appendChild(c);
    return [v, f, live];
  });
  const maj = (toutes) => vals.forEach(([v, f, live]) => { if (toutes || live) v.textContent = f(); });
  maj(true);
  setInterval(() => maj(false), 250);
})();

// ===== Schéma interactif du cookie =====
(function () {
  const schema = document.getElementById("cookie-schema");
  const etapes = [
    { t: "1. Tu visites un site pour la première fois", m: "→ « Bonjour, je veux voir la page ! »", mem: "📒 Ne te connaît pas",
      p: "Ton navigateur envoie une demande au site. Le site ne sait pas qui tu es." },
    { t: "2. Le site dépose un cookie", m: "← « Voici la page… et un cookie 🍪 »", mem: "📒 Note : « visiteur n°4827 »",
      p: "En plus de la page, le site envoie un petit fichier : le cookie. Ton navigateur le range dans son stockage." },
    { t: "3. Tu reviens plus tard", m: "→ « Re-bonjour ! Voici mon cookie 🍪 »", mem: "📒 Lit le cookie…",
      p: "À chaque nouvelle visite, ton navigateur renvoie automatiquement le cookie au site." },
    { t: "4. Le site te reconnaît", m: "← « Content de te revoir ! Ton panier t'attend 🛒 »", mem: "📒 « C'est le visiteur n°4827 ! »",
      p: "Grâce au cookie, le site te reconnaît : tu restes connecté, ton panier et tes préférences sont retrouvés… et il peut aussi noter ce que tu regardes." },
  ];
  let n = 0, auto = null;
  const points = document.getElementById("cs-points");
  etapes.forEach((_, i) => {
    const p = document.createElement("i");
    p.addEventListener("click", () => aller(i)); points.appendChild(p);
  });
  const msg = document.getElementById("cs-message");
  function aller(i) {
    n = (i + etapes.length) % etapes.length;
    const e = etapes[n];
    schema.dataset.etape = n + 1;
    msg.textContent = e.m; msg.classList.remove("pop"); void msg.offsetWidth; msg.classList.add("pop");
    document.getElementById("cs-memoire").textContent = e.mem;
    document.getElementById("cs-titre").textContent = e.t;
    document.getElementById("cs-texte").textContent = e.p;
    [...points.children].forEach((p, k) => p.classList.toggle("actif", k === n));
  }
  document.getElementById("cs-suiv").addEventListener("click", () => aller(n + 1));
  document.getElementById("cs-prec").addEventListener("click", () => aller(n - 1));
  const bAuto = document.getElementById("cs-auto");
  bAuto.addEventListener("click", () => {
    if (auto) { clearInterval(auto); auto = null; bAuto.classList.remove("actif"); }
    else { auto = setInterval(() => aller(n + 1), 3500); bAuto.classList.add("actif"); }
  });
  aller(0);
})();

// ===== Compteurs animés =====
const obsCompteurs = new IntersectionObserver((entrees) => {
  entrees.forEach((e) => {
    if (!e.isIntersecting) return;
    obsCompteurs.unobserve(e.target);
    const el = e.target, cible = +el.dataset.cible, depart = +(el.dataset.depart || 0), t0 = performance.now(), duree = 1800;
    (function pas(t) {
      const k = Math.min((t - t0) / duree, 1);
      el.textContent = Math.round(depart + (cible - depart) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(pas);
    })(t0);
  });
}, { threshold: 0.6 });
document.querySelectorAll(".compte").forEach((el) => obsCompteurs.observe(el));


// ===== Bandeau cookies + pubs fictives =====
(function () {
  const bandeau = document.getElementById("bandeau");
  const toast = document.getElementById("toast");
  const statut = document.getElementById("statut-cookies");
  let choix = null;            // "accepte" | "refuse" | null
  try { choix = sessionStorage.getItem("cookies"); } catch (e) {}
  let interets = [];

  const PUBS = {
    sport:      ["⚽", "Crampons Pro −30 %", "Les chaussures de foot des champions. Livraison offerte !"],
    jeux:       ["🎮", "GameBox X", "La console + 2 jeux à prix cassé ce week-end seulement."],
    voyage:     ["✈️", "VolsMalins", "Barcelone dès 39 € : réserve avant minuit !"],
    chaussures: ["👟", "Sneakerz", "Les baskets que tu regardais t'attendent : −20 % aujourd'hui."],
    musique:    ["🎧", "SonoMax", "Casque sans fil à 49 € : ta playlist mérite mieux."],
    generique:  ["📢", "Super soldes !", "Des offres pour tout le monde, sans rapport avec toi."],
  };
  const NOMS = { sport: "le sport", jeux: "les jeux vidéo", voyage: "les voyages", chaussures: "les chaussures", musique: "la musique" };

  function message(txt) {
    toast.textContent = txt; toast.classList.add("visible");
    clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove("visible"), 4500);
  }
  function enregistrer(valeur, txt) {
    choix = valeur;
    try { sessionStorage.setItem("cookies", valeur); } catch (e) {}
    bandeau.hidden = true;
    message(txt);
    majPub(); majStatut(); tentePopup();
  }
  document.getElementById("b-accepte").addEventListener("click", () =>
    enregistrer("accepte", "✅ Tu as accepté : un vrai site pourrait maintenant te suivre. (Ici, rien n'est enregistré.)"));
  document.getElementById("b-refuse").addEventListener("click", () =>
    enregistrer("refuse", "🚫 Tu as refusé : pas de pub personnalisée. Bien joué !"));
  const options = document.getElementById("bandeau-options");
  const bParam = document.getElementById("b-param");
  bParam.addEventListener("click", () => {
    if (options.hidden) { options.hidden = false; bParam.textContent = "Enregistrer mes choix"; }
    else {
      const pub = document.getElementById("opt-pub").checked;
      enregistrer(pub ? "accepte" : "refuse", pub ? "✅ Pub personnalisée activée : un vrai site pourrait te suivre." : "🚫 Pub personnalisée refusée.");
    }
  });
  function ouvrirBandeau() {
    options.hidden = true; bParam.textContent = "Paramétrer";
    bandeau.hidden = false; bandeau.style.animation = "none"; void bandeau.offsetWidth; bandeau.style.animation = "";
  }
  document.getElementById("revoir-cookies").addEventListener("click", (e) => { e.preventDefault(); ouvrirBandeau(); });
  if (!choix) setTimeout(ouvrirBandeau, 1500);

  // --- démo de pub ciblée ---
  const corps = document.getElementById("pub-corps");
  const profil = document.getElementById("profil-texte");
  const explication = document.getElementById("pub-explication");
  function majPub() {
    const perso = choix === "accepte" && interets.length > 0;
    const cle = perso ? interets[interets.length - 1] : "generique";
    const [emoji, titre, texte] = PUBS[cle];
    corps.innerHTML = "";
    const e = Object.assign(document.createElement("div"), { className: "pub-emoji", textContent: emoji });
    const t = Object.assign(document.createElement("h4"), { textContent: titre });
    const p = Object.assign(document.createElement("p"), { textContent: texte });
    const b = Object.assign(document.createElement("span"), { className: "pub-btn", textContent: "Voir l'offre" });
    corps.append(e, t, p, b);
    corps.style.animation = "none"; void corps.offsetWidth; corps.style.animation = "";
    profil.textContent = choix === "accepte"
      ? (interets.length ? interets.map((i) => NOMS[i]).join(", ") : "Vide pour l'instant.")
      : "Rien : tu n'as pas accepté les cookies, rien n'est noté.";
    explication.textContent = perso
      ? `Cette pub s'affiche parce que tu as montré de l'intérêt pour ${NOMS[cle]}. Un site pisteur l'aurait noté dans ton profil et revendu à des annonceurs.`
      : choix === "accepte"
        ? "Cette pub est générique : on ne sait encore rien sur toi. Clique sur un centre d'intérêt !"
        : "Cette pub est générique : tu as refusé les cookies, donc elle n'est pas personnalisée.";
  }
  function majStatut() {
    statut.innerHTML = "";
    const txt = document.createTextNode(
      choix === "accepte" ? "🍪 Cookies acceptés : la pub est personnalisée. "
      : choix === "refuse" ? "🚫 Cookies refusés : pub non personnalisée. "
      : "⏳ Tu n'as pas encore fait de choix sur les cookies. ");
    const a = Object.assign(document.createElement("a"), { textContent: choix ? "Changer mon choix" : "Faire mon choix" });
    a.addEventListener("click", ouvrirBandeau);
    statut.append(txt, a);
  }
  document.getElementById("interets").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (choix !== "accepte") { message("🍪 Accepte les cookies (bandeau) pour voir la pub se personnaliser !"); if (!choix) ouvrirBandeau(); return; }
    const i = b.dataset.i;
    const k = interets.indexOf(i);
    if (k >= 0) { interets.splice(k, 1); b.classList.remove("actif"); } else { interets.push(i); b.classList.add("actif"); }
    majPub();
  });
  document.getElementById("pub-pourquoi").addEventListener("click", () => { explication.hidden = !explication.hidden; });
  majPub(); majStatut();

  // --- fausse pop-up ---
  const popup = document.getElementById("popup-pub");
  let vuSection = false, popupMontree = false;
  new IntersectionObserver((en) => { if (en[0].isIntersecting) { vuSection = true; tentePopup(); } }, { threshold: 0.4 })
    .observe(document.getElementById("publicite"));
  function tentePopup() {
    if (vuSection && !popupMontree && choix) {
      popupMontree = true;
      setTimeout(() => { popup.hidden = false; }, 1500);
    }
  }
  document.getElementById("popup-fermer").addEventListener("click", () => { popup.hidden = true; });
  document.getElementById("popup-btn").addEventListener("click", () => {
    document.getElementById("popup-corps").innerHTML = "";
    const p = Object.assign(document.createElement("p"), { textContent: "😅 Heureusement, c'est une fausse pub ! Les vraies pubs « Tu as gagné » sont souvent des arnaques qui volent des données ou de l'argent." });
    p.style.fontWeight = "700";
    document.getElementById("popup-corps").appendChild(p);
  });
})();

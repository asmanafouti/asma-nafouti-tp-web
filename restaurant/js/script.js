// ===== Menu hamburger =====
const boutonMenu = document.getElementById("bouton-menu");
const menu = document.getElementById("menu");

// Ouvre ou ferme le menu et informe les lecteurs d'écran
function changerMenu(ouvrir) {
  menu.classList.toggle("ouvert", ouvrir);
  boutonMenu.setAttribute("aria-expanded", ouvrir);
}

boutonMenu.addEventListener("click", () => {
  changerMenu(!menu.classList.contains("ouvert"));
});

// Ferme le menu après un clic sur un lien
menu.querySelectorAll("a").forEach((lien) => {
  lien.addEventListener("click", () => changerMenu(false));
});

// ===== Formulaire de réservation =====
const formulaire = document.getElementById("formulaire");
const recapitulatif = document.getElementById("recapitulatif");

// Date locale d'aujourd'hui au format AAAA-MM-JJ (celui du champ date)
function dateDuJour() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${jour}`;
}

// Renvoie la valeur d'un champ sans les espaces inutiles
function lire(id) {
  return document.getElementById(id).value.trim();
}

// Affiche le message d'un champ (vide = pas d'erreur) et indique s'il est valide
function verifier(id, estValide, message) {
  document.getElementById("erreur-" + id).textContent = estValide ? "" : message;
  document.getElementById(id).setAttribute("aria-invalid", !estValide);
  return estValide;
}

// Vérifie tous les champs obligatoires
function formulaireValide() {
  const personnes = Number(lire("personnes"));
  // Numéro tunisien : 8 chiffres, avec ou sans +216, espaces acceptés
  const telephone = lire("telephone").replaceAll(" ", "");

  const resultats = [
    verifier("nom", lire("nom") !== "", "Saisissez votre nom et prénom."),
    verifier("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lire("email")), "Saisissez une adresse comme nom@exemple.com."),
    verifier("telephone", /^(\+216)?\d{8}$/.test(telephone), "Saisissez 8 chiffres, avec ou sans +216."),
    verifier("date", lire("date") !== "" && lire("date") >= dateDuJour(), "Choisissez aujourd'hui ou une date future."),
    verifier("heure", lire("heure") !== "", "Choisissez une heure."),
    verifier("personnes", Number.isInteger(personnes) && personnes >= 1 && personnes <= 20, "Entrez un nombre entier de 1 à 20.")
  ];

  return !resultats.includes(false);
}

// textContent affiche la saisie comme du texte, jamais comme du code HTML
function afficherRecapitulatif() {
  recapitulatif.textContent = `Simulation : aucune réservation n'a été envoyée.
Nom : ${lire("nom")}
E-mail : ${lire("email")}
Téléphone : ${lire("telephone")}
Date : ${lire("date").split("-").reverse().join("/")} à ${lire("heure")}
Personnes : ${lire("personnes")}
Message : ${lire("message") || "aucun"}`;
}

document.getElementById("date").min = dateDuJour();

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault(); // empêche le rechargement de la page
  recapitulatif.textContent = "";
  if (formulaireValide()) {
    afficherRecapitulatif();
  }
});

// Efface l'ancien récapitulatif dès qu'un champ est modifié
formulaire.addEventListener("input", () => {
  recapitulatif.textContent = "";
});

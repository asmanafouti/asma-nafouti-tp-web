// Éléments de la page
const boutonMenu = document.querySelector("#bouton-menu");
const liens = document.querySelector("#liens");
const boutonTheme = document.querySelector("#bouton-theme");
const boutonHaut = document.querySelector("#bouton-haut");
const formulaire = document.querySelector("#formulaire");
const confirmation = document.querySelector("#confirmation");
const champs = formulaire.querySelectorAll("input, textarea");

// Menu hamburger : ouvrir et fermer
function basculerMenu() {
    const estOuvert = liens.classList.toggle("ouvert");
    boutonMenu.setAttribute("aria-expanded", estOuvert);
}

// Fermer le menu après le choix d'un lien
function fermerMenu() {
    liens.classList.remove("ouvert");
    boutonMenu.setAttribute("aria-expanded", "false");
}

// Appliquer le thème clair ou sombre
function appliquerTheme(theme) {
    document.body.classList.toggle("sombre", theme === "sombre");
    boutonTheme.textContent = theme === "sombre" ? "Mode clair" : "Mode sombre";
}

// Changer de thème et le mémoriser
function changerTheme() {
    const nouveauTheme = document.body.classList.contains("sombre") ? "clair" : "sombre";
    appliquerTheme(nouveauTheme);
    localStorage.setItem("theme-portfolio", nouveauTheme);
}

// Afficher le bouton après 300 pixels de défilement
function afficherBoutonHaut() {
    boutonHaut.hidden = window.scrollY < 300;
}

function remonter() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Vérifier un champ et afficher son erreur
function verifierChamp(champ) {
    const erreur = document.querySelector("#erreur-" + champ.id);
    const valeur = champ.value.trim();
    let message = "";

    if (valeur === "") {
        message = "Ce champ est obligatoire.";
    } else if (champ.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur)) {
        message = "Saisissez une adresse valide, par exemple nom@domaine.com.";
    }

    erreur.textContent = message;
    champ.setAttribute("aria-invalid", message !== "");
    return message === "";
}

// Valider tout le formulaire (aucun message n'est envoyé)
function validerFormulaire(evenement) {
    evenement.preventDefault();
    let estValide = true;

    champs.forEach(function (champ) {
        if (!verifierChamp(champ)) {
            estValide = false;
        }
    });

    confirmation.textContent = estValide
        ? "Formulaire valide. Aucun message n’a été envoyé (site sans serveur)."
        : "";
}

// Événements
boutonMenu.addEventListener("click", basculerMenu);
liens.addEventListener("click", fermerMenu);
boutonTheme.addEventListener("click", changerTheme);
boutonHaut.addEventListener("click", remonter);
window.addEventListener("scroll", afficherBoutonHaut);
formulaire.addEventListener("submit", validerFormulaire);

// Au chargement : reprendre le thème enregistré
appliquerTheme(localStorage.getItem("theme-portfolio"));

const POINTS_POUR_GAGNER = 5;

// Les trois choix possibles
const noms = { pierre: "Pierre", feuille: "Feuille", ciseaux: "Ciseaux" };

// Règles : chaque choix bat celui qui lui est associé
const bat = { pierre: "ciseaux", feuille: "pierre", ciseaux: "feuille" };

// Éléments de la page
const boutonsChoix = document.querySelectorAll(".bouton-choix");
const boutonRejouer = document.getElementById("rejouer");
const zoneScoreJoueur = document.getElementById("score-joueur");
const zoneScoreOrdinateur = document.getElementById("score-ordinateur");
const zoneChoixJoueur = document.getElementById("choix-joueur");
const zoneChoixOrdinateur = document.getElementById("choix-ordinateur");
const zoneResultat = document.getElementById("resultat");
const listeHistorique = document.getElementById("historique");

// État de la partie
let scoreJoueur = 0;
let scoreOrdinateur = 0;
let numeroManche = 0;

// L'ordinateur tire un choix au hasard (indice 0, 1 ou 2)
function choisirOrdinateur() {
    const choixPossibles = Object.keys(noms);
    const indice = Math.floor(Math.random() * choixPossibles.length);
    return choixPossibles[indice];
}

// Compare les deux choix
function determinerResultat(joueur, ordinateur) {
    if (joueur === ordinateur) {
        return "egalite";
    }
    return bat[joueur] === ordinateur ? "gagne" : "perdu";
}

// Affiche un message et relance l'animation CSS
function afficherMessage(message, resultat) {
    zoneResultat.textContent = message;
    zoneResultat.className = "resultat " + resultat;
    // Lire la largeur oblige le navigateur à oublier l'ancienne animation
    void zoneResultat.offsetWidth;
    zoneResultat.classList.add("anime");
}

function afficherScores() {
    zoneScoreJoueur.textContent = scoreJoueur;
    zoneScoreOrdinateur.textContent = scoreOrdinateur;
}

// Ajoute la manche en haut de l'historique (la plus récente d'abord)
function ajouterHistorique(joueur, ordinateur, message) {
    const ligne = document.createElement("li");
    ligne.textContent = "Manche " + numeroManche + " : " + noms[joueur] +
        " contre " + noms[ordinateur] + ". " + message;
    listeHistorique.prepend(ligne);
}

function activerChoix(actif) {
    boutonsChoix.forEach(function (bouton) {
        bouton.disabled = !actif;
    });
}

// Si un joueur atteint 5 points, la partie s'arrête
function verifierFinPartie() {
    if (scoreJoueur < POINTS_POUR_GAGNER && scoreOrdinateur < POINTS_POUR_GAGNER) {
        return;
    }
    if (scoreJoueur === POINTS_POUR_GAGNER) {
        afficherMessage("Bravo, vous remportez la partie !", "gagne");
    } else {
        afficherMessage("L’ordinateur remporte la partie.", "perdu");
    }
    activerChoix(false);
    boutonRejouer.focus();
}

// Déroulement d'une manche
function jouerManche(evenement) {
    // data-choix du bouton cliqué
    const joueur = evenement.currentTarget.dataset.choix;
    const ordinateur = choisirOrdinateur();
    const resultat = determinerResultat(joueur, ordinateur);
    const messages = { gagne: "Gagné !", perdu: "Perdu !", egalite: "Égalité !" };

    numeroManche++;
    if (resultat === "gagne") {
        scoreJoueur++;
    } else if (resultat === "perdu") {
        scoreOrdinateur++;
    }

    zoneChoixJoueur.textContent = noms[joueur];
    zoneChoixOrdinateur.textContent = noms[ordinateur];
    afficherScores();
    afficherMessage(messages[resultat], resultat);
    ajouterHistorique(joueur, ordinateur, messages[resultat]);
    verifierFinPartie();
}

// Remet tout à zéro
function reinitialiser() {
    scoreJoueur = 0;
    scoreOrdinateur = 0;
    numeroManche = 0;
    afficherScores();
    zoneChoixJoueur.textContent = "—";
    zoneChoixOrdinateur.textContent = "—";
    listeHistorique.textContent = "";
    afficherMessage("À vous de jouer !", "");
    activerChoix(true);
}

// Événements
boutonsChoix.forEach(function (bouton) {
    bouton.addEventListener("click", jouerManche);
});
boutonRejouer.addEventListener("click", reinitialiser);

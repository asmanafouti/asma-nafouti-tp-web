// Données des unités.
// facteur : valeur de l'unité exprimée dans la plus petite unité (mm ou mg).
// minimum : zéro absolu, la plus basse température possible.
const categories = {
    longueur: {
        km: { nom: "Kilomètre (km)", symbole: "km", facteur: 1000000 },
        m: { nom: "Mètre (m)", symbole: "m", facteur: 1000 },
        cm: { nom: "Centimètre (cm)", symbole: "cm", facteur: 10 },
        mm: { nom: "Millimètre (mm)", symbole: "mm", facteur: 1 }
    },
    masse: {
        t: { nom: "Tonne (t)", symbole: "t", facteur: 1000000000 },
        kg: { nom: "Kilogramme (kg)", symbole: "kg", facteur: 1000000 },
        g: { nom: "Gramme (g)", symbole: "g", facteur: 1000 },
        mg: { nom: "Milligramme (mg)", symbole: "mg", facteur: 1 }
    },
    temperature: {
        C: { nom: "Celsius (°C)", symbole: "°C", minimum: -273.15 },
        F: { nom: "Fahrenheit (°F)", symbole: "°F", minimum: -459.67 },
        K: { nom: "Kelvin (K)", symbole: "K", minimum: 0 }
    }
};

// Éléments de la page
const listeCategorie = document.getElementById("categorie");
const champValeur = document.getElementById("valeur");
const listeDepart = document.getElementById("unite-depart");
const listeArrivee = document.getElementById("unite-arrivee");
const boutonInverser = document.getElementById("inverser");
const zoneErreur = document.getElementById("erreur");
const zoneResultat = document.getElementById("resultat");

// Nombre simple : signe facultatif, chiffres, virgule ou point
const motifNombre = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

// Affichage à la française, avec 10 chiffres significatifs au maximum :
// pas de décimales inutiles et les très petites valeurs restent visibles
const formatNombre = new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: 10 });

// Remplit les deux listes avec les unités de la catégorie choisie
function remplirUnites() {
    const unites = categories[listeCategorie.value];
    listeDepart.length = 0;
    listeArrivee.length = 0;

    for (const code in unites) {
        listeDepart.add(new Option(unites[code].nom, code));
        listeArrivee.add(new Option(unites[code].nom, code));
    }

    listeArrivee.selectedIndex = 1;

    // Le clavier "decimal" de certains téléphones n'a pas le signe moins
    champValeur.inputMode = listeCategorie.value === "temperature" ? "text" : "decimal";
}

// Longueur et masse : on passe par la plus petite unité
function convertirAvecFacteurs(valeur, depart, arrivee) {
    const unites = categories[listeCategorie.value];
    return valeur * unites[depart].facteur / unites[arrivee].facteur;
}

// Température : on convertit d'abord en Celsius, puis vers l'unité voulue
function convertirTemperature(valeur, depart, arrivee) {
    if (depart === arrivee) {
        return valeur;
    }

    let celsius = valeur;
    if (depart === "F") {
        celsius = (valeur - 32) * 5 / 9; // °C = (°F − 32) × 5/9
    } else if (depart === "K") {
        celsius = valeur - 273.15; // °C = K − 273,15
    }

    let resultat = celsius;
    if (arrivee === "F") {
        resultat = celsius * 9 / 5 + 32; // °F = °C × 9/5 + 32
    } else if (arrivee === "K") {
        resultat = celsius + 273.15; // K = °C + 273,15
    }

    // L'ordinateur peut obtenir 0,00000000000006 au lieu de 0
    return Math.abs(resultat) < 1e-9 ? 0 : resultat;
}

// Renvoie un message d'erreur, ou un texte vide si la saisie est correcte
function verifierSaisie(texte) {
    if (texte === "") {
        return "Veuillez saisir une valeur à convertir.";
    }
    if (!motifNombre.test(texte)) {
        return "Valeur non numérique. Exemple de saisie correcte : 12,5";
    }

    const valeur = Number(texte.replace(",", "."));
    const unite = categories[listeCategorie.value][listeDepart.value];

    if (!Number.isFinite(valeur)) {
        return "Cette valeur est trop grande.";
    }
    if (listeCategorie.value !== "temperature" && valeur < 0) {
        return "Une longueur ou une masse ne peut pas être négative.";
    }
    if (listeCategorie.value === "temperature" && valeur < unite.minimum) {
        return "Impossible : la valeur est sous le zéro absolu (" +
            formatNombre.format(unite.minimum) + " " + unite.symbole + ").";
    }
    return "";
}

// Fonction principale : vérifie, convertit et affiche
function afficherResultat() {
    const texte = champValeur.value.trim();
    const message = verifierSaisie(texte);

    zoneErreur.textContent = message;
    champValeur.setAttribute("aria-invalid", message !== "");

    if (message !== "") {
        zoneResultat.textContent = "—";
        return;
    }

    const valeur = Number(texte.replace(",", "."));
    const depart = listeDepart.value;
    const arrivee = listeArrivee.value;
    const convertir = listeCategorie.value === "temperature"
        ? convertirTemperature
        : convertirAvecFacteurs;
    const resultat = convertir(valeur, depart, arrivee);

    if (!Number.isFinite(resultat)) {
        zoneErreur.textContent = "Le résultat est trop grand.";
        zoneResultat.textContent = "—";
        return;
    }

    // "+ 0" évite l'affichage de "-0"
    zoneResultat.textContent = formatNombre.format(resultat + 0) + " " +
        categories[listeCategorie.value][arrivee].symbole;
}

// Échange l'unité de départ et l'unité d'arrivée
function inverserUnites() {
    const ancienDepart = listeDepart.value;
    listeDepart.value = listeArrivee.value;
    listeArrivee.value = ancienDepart;
    afficherResultat();
}

function changerCategorie() {
    remplirUnites();
    afficherResultat();
}

// Événements
listeCategorie.addEventListener("change", changerCategorie);
champValeur.addEventListener("input", afficherResultat);
listeDepart.addEventListener("change", afficherResultat);
listeArrivee.addEventListener("change", afficherResultat);
boutonInverser.addEventListener("click", inverserUnites);

// Premier affichage
changerCategorie();

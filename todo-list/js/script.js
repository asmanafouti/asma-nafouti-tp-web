// Éléments de la page
const formulaire = document.getElementById("formulaire");
const champ = document.getElementById("champ");
const erreur = document.getElementById("erreur");
const liste = document.getElementById("liste");
const compteur = document.getElementById("compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

// Données
let taches = chargerTaches();
let filtreActuel = "toutes";
let idModification = null; // tâche en cours de modification

// Lire les tâches enregistrées (tableau vide la première fois)
function chargerTaches() {
  return JSON.parse(localStorage.getItem("taches")) || [];
}

// localStorage ne garde que du texte, d'où JSON.stringify
function sauvegarderTaches() {
  localStorage.setItem("taches", JSON.stringify(taches));
}

function ajouterTache(texte) {
  taches.push({ id: Date.now(), texte: texte, terminee: false });
  sauvegarderTaches();
  afficherTaches();
}

function terminerTache(tache) {
  tache.terminee = !tache.terminee;
  sauvegarderTaches();
  afficherTaches();
}

function supprimerTache(id) {
  taches = taches.filter(function (tache) {
    return tache.id !== id;
  });
  sauvegarderTaches();
  afficherTaches();
}

function modifierTache(tache, nouveauTexte) {
  if (nouveauTexte === "") {
    erreur.textContent = "La tâche ne peut pas être vide.";
    return;
  }
  tache.texte = nouveauTexte;
  idModification = null;
  erreur.textContent = "";
  sauvegarderTaches();
  afficherTaches();
}

function changerFiltre(bouton) {
  filtreActuel = bouton.dataset.filtre;
  boutonsFiltre.forEach(function (b) {
    b.classList.toggle("actif", b === bouton);
  });
  afficherTaches();
}

function creerBouton(texte, action) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

// Ligne normale : case à cocher, texte et boutons
function afficherLigne(li, tache) {
  const label = document.createElement("label");
  const caseACocher = document.createElement("input");
  const span = document.createElement("span");

  caseACocher.type = "checkbox";
  caseACocher.checked = tache.terminee;
  caseACocher.addEventListener("change", function () {
    terminerTache(tache);
  });
  span.textContent = tache.texte;
  label.append(caseACocher, span);

  const modifier = creerBouton("Modifier", function () {
    idModification = tache.id;
    afficherTaches();
  });
  const supprimer = creerBouton("Supprimer", function () {
    supprimerTache(tache.id);
  });

  li.append(label, modifier, supprimer);
}

// Ligne en modification : un petit formulaire
function afficherModification(li, tache) {
  const form = document.createElement("form");
  const saisie = document.createElement("input");
  const bouton = document.createElement("button");

  saisie.type = "text";
  saisie.value = tache.texte;
  saisie.maxLength = 100;
  saisie.setAttribute("aria-label", "Modifier la tâche");
  bouton.textContent = "Enregistrer";

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    modifierTache(tache, saisie.value.trim());
  });

  form.append(saisie, bouton);
  li.append(form);
}

function afficherTaches() {
  liste.textContent = ""; // vider avant de reconstruire
  let restantes = 0;

  taches.forEach(function (tache) {
    if (!tache.terminee) {
      restantes++;
    }

    // Ne pas afficher les tâches exclues par le filtre
    if (filtreActuel === "actives" && tache.terminee) return;
    if (filtreActuel === "terminees" && !tache.terminee) return;

    const li = document.createElement("li");
    if (tache.terminee) {
      li.classList.add("terminee");
    }

    if (tache.id === idModification) {
      afficherModification(li, tache);
    } else {
      afficherLigne(li, tache);
    }
    liste.append(li);
  });

  compteur.textContent = "Tâches restantes : " + restantes;
}

formulaire.addEventListener("submit", function (event) {
  event.preventDefault(); // empêche le rechargement de la page
  const texte = champ.value.trim();

  if (texte === "") {
    erreur.textContent = "Écrivez une tâche avant d'ajouter.";
    return;
  }
  erreur.textContent = "";
  ajouterTache(texte);
  champ.value = "";
});

boutonsFiltre.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    changerFiltre(bouton);
  });
});

afficherTaches();

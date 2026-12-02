"use strict";

// Sprint E11, profil « FT Agence » : ce que l'enregistrement de la fiche envoie a
// Grist (CHAMPS_JAMAIS_ENVOYES_AGENCE, operationsEnregistrementFiche, saveEdit).
//
// La page est reconstruite a partir du HTML que renderEdit() ecrit : on « ouvre »
// la fiche, on lit les valeurs affichees comme le ferait un navigateur, un test en
// change quelques-unes, puis on appelle le vrai saveEdit. On verifie les
// operations recues par applyUserActions.
//
// Toutes les donnees sont fictives (adresses en exemple.fr).

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const AGENCE = "FT Agence";
const MESSAGE_RAISON = "La raison du refus est obligatoire pour le statut « Non retenue ».";
const INTERDITS = ["Agence", "Budget", "Ouvert_au_financement", "Club", "Corbeille"];

// Les objets du bac a sable n'ont pas le prototype de l'hote.
const plain = (value) => JSON.parse(JSON.stringify(value));

// Midi heure locale : le jour affiche est le meme dans tous les fuseaux.
const DATE_ACTION = new Date(2026, 2, 15, 12).getTime() / 1000;
// Minuit heure locale, en secondes : ce que la fiche envoie.
const MINUIT_15_MARS = new Date(2026, 2, 15).getTime() / 1000;
const MINUIT_20_AVRIL = new Date(2026, 3, 20).getTime() / 1000;

const ACTION = {
  id: 41,
  Intitule: "Action fictive",
  Code_MEE: "1234",
  Raison_du_refus: "",
  Dispositif: 3,
  Jauge: 12,
  Format: "Journée",
  Ville: "Ville-Exemple",
  Lieu: "Gymnase fictif",
  Commentaire: "Première ligne\nDeuxième ligne",
  // Volontairement dans un autre ordre que les cases a cocher de la page.
  Public: ["L", "Jeunes", "QPV"],
  Agence: 5,
  Statut: "Planifiée",
  Date: DATE_ACTION,
  Periode_approx: "",
  Budget: 1000,
  Ouvert_au_financement: true,
  Club: 7,
  Corbeille: false,
};

// Ce que la fiche envoie pour une agence quand seul le commentaire change.
const ENVOI_AGENCE = {
  Intitule: "Action fictive",
  Dispositif: 3,
  Jauge: 12,
  Format: "Journée",
  Ville: "Ville-Exemple",
  Lieu: "Gymnase fictif",
  Commentaire: "Nouveau commentaire",
  Public: ["L", "QPV", "Jeunes"],
  Statut: "Planifiée",
  Date: MINUIT_15_MARS,
  Periode_approx: "",
  Code_MEE: "1234",
  Raison_du_refus: "",
};

const COFINANCEMENTS = [
  {id: 101, Action: 41, Financement: 11, Montant: 300, Statut_Versement: "Versé"},
  {id: 102, Action: 41, Financement: 12, Montant: 200, Statut_Versement: ""},
  {id: 104, Action: 41, Financement: 11, Montant: 100, Statut_Versement: "En cours"},
];

function enColonnes(lignes) {
  const noms = new Set(["id"]);
  lignes.forEach((l) => Object.keys(l).forEach((nom) => noms.add(nom)));
  return Object.fromEntries([...noms].map((nom) => [nom, lignes.map((l) => l[nom])]));
}

function tables({action, cofinancements, profil, sansColonnes}) {
  const ligne = {...ACTION, ...action};
  sansColonnes.forEach((colonne) => delete ligne[colonne]);
  return {
    Actions: [ligne],
    Cofinancements: cofinancements,
    Agences: [{id: 5, Libelle_agence: "AGENCE FICTIVE 1"}, {id: 6, Libelle_agence: "AGENCE FICTIVE 2"}],
    Dispositifs: [{id: 3, Dispositif: "Dispositif Un"}, {id: 4, Dispositif: "Dispositif Deux"}],
    Structures: [{id: 7, Nom: "Club Exemple"}],
    Financements: [
      {id: 11, Nom_complet: "Financement fictif A"},
      {id: 12, Nom_complet: "Financement fictif B"},
      {id: 13, Nom_complet: "Financement fictif C"},
    ],
    Utilisateurs: profil === null ? [] : [{id: 1, Email: "compte@exemple.fr", Profil: profil, Agence: profil === AGENCE ? 5 : 0}],
    _grist_Tables: [{id: 1, tableId: "Actions"}],
    _grist_Tables_column: [
      {id: 1, parentId: 1, colId: "Statut", widgetOptions: JSON.stringify({choices: ["A confirmer", "Planifiée", "Réalisée", "Annulée", "Non retenue"]})},
      {id: 2, parentId: 1, colId: "Raison_du_refus", widgetOptions: JSON.stringify({choices: ["Raison fictive A", "Raison fictive B"]})},
    ],
  };
}

// ---------------------------------------------------------------------------
// Lecture du HTML de la fiche, comme le ferait un navigateur.
// ---------------------------------------------------------------------------

const ENTITES = {amp: "&", lt: "<", gt: ">", quot: "\""};
const decoder = (texte) => texte.replace(/&(#\d+|amp|lt|gt|quot);/g,
  (tout, code) => (code[0] === "#" ? String.fromCharCode(Number(code.slice(1))) : ENTITES[code]));
const attribut = (balise, nom) => {
  const trouve = new RegExp(`\\s${nom}="([^"]*)"`).exec(balise);
  return trouve ? decoder(trouve[1]) : "";
};
const aDrapeau = (balise, nom) => new RegExp(`\\s${nom}(?=[\\s>=])`).test(balise.replace(/="[^"]*"/g, "=\"\""));
// Un champ <input> d'une seule ligne retire les retours a la ligne.
const uneLigne = (texte) => texte.replace(/[\r\n]/g, "");

function baliseInput(html, id) {
  const trouve = new RegExp(`<input\\b[^>]*\\sid="${id}"[^>]*>`).exec(html);
  return trouve ? trouve[0] : null;
}

// Valeur d'une liste : option « selected », sinon la premiere option possible.
function valeurListe(contenu) {
  const options = contenu.match(/<option\b[^>]*>/g) || [];
  const choisie = options.find((o) => aDrapeau(o, "selected")) || options.find((o) => !aDrapeau(o, "disabled"));
  return choisie ? attribut(choisie, "value") : "";
}

function contenuListe(html, id) {
  const trouve = new RegExp(`<select\\b[^>]*\\sid="${id}"[^>]*>([\\s\\S]*?)</select>`).exec(html);
  return trouve ? trouve[1] : null;
}

function lirePage(html) {
  const champs = {};
  const poser = (id, valeur) => {
    champs[id] = makeElement();
    champs[id].value = valeur;
  };
  for (const id of ["editTitle", "editParticipants", "editVille", "editLieu", "editCodeMee", "editBudget"]) {
    const balise = baliseInput(html, id);
    if (balise) poser(id, uneLigne(attribut(balise, "value")));
  }
  for (const id of ["editDispositif", "editFormat", "editAgency", "editRaisonRefus"]) {
    const contenu = contenuListe(html, id);
    if (contenu !== null) poser(id, valeurListe(contenu));
  }
  const zone = /<textarea\b[^>]*\sid="editCommentaire"[^>]*>([\s\S]*?)<\/textarea>/.exec(html);
  poser("editCommentaire", decoder(zone[1].replace(/\r\n?/g, "\n").replace(/^\n/, "")));
  // La case n'existe pas sur la fiche d'une agence (financement en consultation).
  const caseOuvert = baliseInput(html, "editOpenToFunding");
  if (caseOuvert) {
    poser("editOpenToFunding", "on");
    champs.editOpenToFunding.checked = aDrapeau(caseOuvert, "checked");
  }

  const publics = (html.match(/<input class="form-check-input public-choice"[^>]*>/g) || [])
    .filter((b) => aDrapeau(b, "checked")).map((b) => attribut(b, "value"));
  const radio = (html.match(/<input class="form-check-input" type="radio"[^>]*name="editStatus"[^>]*>/g) || [])
    .find((b) => aDrapeau(b, "checked"));

  // Un champ date ou periode par statut ; seul celui du statut coche est visible.
  const periodes = new Map();
  const motif = /<div class="status-period[^"]*" data-status-date="([^"]*)">\s*(<ft-datepicker\b[^>]*>|<input class="form-control edit-status-period"[^>]*>)?/g;
  for (const [, statut, balise] of html.matchAll(motif)) {
    if (!balise) continue;
    const element = makeElement();
    const genre = attribut(balise, "data-period-kind");
    element.dataset.periodKind = genre;
    if (genre === "date") element.dataset.isoValue = attribut(balise, "data-iso-value");
    else element.value = uneLigne(attribut(balise, "value"));
    periodes.set(decoder(statut), element);
  }

  const lignes = html.split("<div class=\"finance-row\"").slice(1).map((morceau) => {
    const liste = /<select\b[^>]*finance-select[^>]*>([\s\S]*?)<\/select>/.exec(morceau)[1];
    const montant = /<input class="form-control finance-amount"[^>]*>/.exec(morceau)[0];
    return {
      id: attribut(morceau.slice(0, morceau.indexOf(">") + 1), "data-cofinancement-id"),
      financement: valeurListe(liste),
      montant: attribut(montant, "value"),
      statut: attribut(/<div class="finance-status"[^>]*>/.exec(morceau)[0], "data-statut"),
    };
  });

  // Fiche d'une agence : le nom de l'agence est un texte (null si ce texte n'est pas la).
  const texte = /<strong>Agence :<\/strong> <span>([^<]*)<\/span>/.exec(html);
  const agence = texte ? decoder(texte[1]) : null;

  return {champs, publics, statut: radio ? attribut(radio, "value") : "", periodes, lignes, agence};
}

// Elements que renderEdit ne cree pas pour une agence : comme dans un navigateur,
// getElementById rend null s'ils ne sont pas dans le HTML de la fiche.
const ABSENTS_POSSIBLES = ["editAgency", "deleteAction", "editBudget", "editOpenToFunding", "addFinance", "financeRows"];

function elementLigne(ligne) {
  const parties = {
    ".finance-select": {value: ligne.financement},
    ".finance-amount": {value: ligne.montant},
    ".finance-status": {dataset: {statut: ligne.statut}},
  };
  return {dataset: {cofinancementId: ligne.id}, querySelector: (selecteur) => parties[selecteur] || null};
}

// Charge le widget avec une action fictive, ouvre sa fiche et rend la page.
//   profil : valeur de Utilisateurs.Profil, ou null (table vide = profil inconnu).
async function ouvrirFiche({profil = AGENCE, action = {}, cofinancements = COFINANCEMENTS, sansColonnes = [], agences, financements} = {}) {
  const donnees = tables({action, cofinancements, profil, sansColonnes});
  if (agences) donnees.Agences = agences;
  if (financements) donnees.Financements = financements;
  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  const filtres = makeElement();
  Object.defineProperty(filtres, "innerHTML", {get: () => "", set: () => premierAffichage()});
  const w = loadWidget({
    elements: new Map([["filters", filtres]]),
    fetchTable: (nom) => Promise.resolve(enColonnes(donnees[nom] || [])),
  });
  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché ses filtres")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  w.state.view = "edit";
  w.state.editingId = 41;
  // Pose AVANT renderEdit : il cherche et relie ses boutons pendant l'affichage.
  const origine = w.document.getElementById;
  const vue = origine("editView");
  w.document.getElementById = (id) => {
    if (ABSENTS_POSSIBLES.includes(id) && !vue.innerHTML.includes(`id="${id}"`)) return null;
    return origine(id);
  };
  // On garde les actions reliees a « Annuler », au formulaire (« Enregistrer »), au budget
  // et a « + Ajouter un financeur ».
  const ecouteurs = {};
  for (const id of ["cancelEdit", "editForm", "editBudget", "addFinance"]) {
    origine(id).addEventListener = (type, fonction) => { ecouteurs[`${id}:${type}`] = fonction; };
  }
  w.renderEdit();
  const html = vue.innerHTML;
  const page = lirePage(html);
  // Identifiants que le test declare absents de la page.
  const absents = new Set();

  const parId = w.document.getElementById;
  const unSeul = w.document.querySelector;
  w.document.getElementById = (id) => {
    if (absents.has(id)) return null;
    if (id in page.champs) return page.champs[id];
    // Ces champs n'existent pas si le HTML de la fiche ne les contient pas.
    if (id === "editCodeMee" || id === "editRaisonRefus") return null;
    return parId(id);
  };
  w.document.querySelector = (selecteur) => {
    if (selecteur === ".status-period:not(.is-hidden) .edit-status-period") return page.periodes.get(page.statut) || null;
    if (selecteur === "[name=\"editStatus\"]:checked") return page.statut ? {value: page.statut} : null;
    return unSeul(selecteur);
  };
  w.document.querySelectorAll = (selecteur) => {
    if (selecteur === ".public-choice:checked") return page.publics.map((value) => ({value}));
    if (selecteur === ".finance-row") return page.lignes.map(elementLigne);
    return [];
  };

  const envois = [];
  w.grist.docApi.applyUserActions = async (operations) => { envois.push(plain(operations)); return {}; };

  return {
    w, page, absents, envois, html, ecouteurs,
    action: () => w.state.actions.find((a) => a.id === 41),
    champ: (id) => page.champs[id],
    enregistrer: () => w.saveEdit({preventDefault() {}}, w.state.actions.find((a) => a.id === 41)),
    message: () => parId("editMessage").querySelector(".alert-content").textContent,
  };
}

// La fiche s'est refermee sans rien envoyer et sans message.
function rienEnvoye(fiche, contexte = "") {
  assert.deepEqual(fiche.envois, [], `aucune opération attendue ${contexte}`);
  assert.equal(fiche.message(), "", `aucun message attendu ${contexte}`);
  assert.equal(fiche.w.state.view, "dashboard", `fiche refermée ${contexte}`);
  assert.equal(fiche.w.state.editingId, null, contexte);
}

// Un seul envoi fait d'une seule mise a jour de l'action : rend les champs envoyes.
function champsEnvoyes(fiche) {
  assert.equal(fiche.message(), "");
  assert.equal(fiche.envois.length, 1, "un seul envoi");
  assert.equal(fiche.envois[0].length, 1, "une seule opération");
  const [verbe, table, id, champs] = fiche.envois[0][0];
  assert.deepEqual([verbe, table, id], ["UpdateRecord", "Actions", 41]);
  return champs;
}

// Saisie « tout rempli », y compris ce qu'une agence ne doit pas envoyer.
function saisiePiegee(changements = {}) {
  return {
    intitule: "Intitulé changé", dispositif: "4", participants: "30", format: "Demi-journée",
    ville: "Autre ville", lieu: "Autre lieu", commentaire: "Autre", publics: ["BRSA"],
    statut: "Réalisée", periode: "2026-04-20", raison: "", colonneRaison: true, codeMee: "999",
    agence: "6", budget: "9999", ouvertAuFinancement: false,
    financements: [
      {id: 101, financement: 13, montant: 1, statutVersement: "Versé"},
      {id: 0, financement: 12, montant: 50, statutVersement: ""},
    ],
    club: 8, Club: 8, corbeille: true, Corbeille: true,
    ...changements,
  };
}

// ---------------------------------------------------------------------------
// La carte « Financement » de la fiche.
// ---------------------------------------------------------------------------

// Les montants sont ecrits avec des espaces speciaux : on les rend ordinaires pour comparer.
const espaces = (texte) => texte.replace(/\s/g, " ");

// La carte entiere : sa balise d'ouverture et son contenu.
function carteFinancement(html) {
  const [, balise, contenu] = /(<section class="edit-card finance-card"[^>]*>)([\s\S]*?)<\/section>/.exec(html);
  return {balise, contenu: espaces(contenu)};
}

// Les lignes du tableau en consultation : [financeur, montant, statut], en HTML brut.
function lignesTableau(html) {
  const motif = /<tr>\s*<th scope="row">([\s\S]*?)<\/th>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/g;
  return [...carteFinancement(html).contenu.matchAll(motif)].map((ligne) => ligne.slice(1));
}

const STATUT_VIDE = "<span aria-hidden=\"true\">—</span><span class=\"sr-only\">Statut de versement non renseigné</span>";
const LIGNES_AFFICHEES = [
  ["Financement fictif A", "300 €", "Versé"],
  ["Financement fictif B", "200 €", STATUT_VIDE],
  ["Financement fictif A", "100 €", "En cours"],
];

// Page piegee : on y remet ce que l'ancienne fiche contenait (budget, case, lignes),
// avec des valeurs differentes. Une agence ne doit rien en lire ni en envoyer.
function piegerPage(fiche) {
  fiche.page.champs.editBudget = makeElement();
  fiche.page.champs.editBudget.value = "9999";
  fiche.page.champs.editOpenToFunding = makeElement();
  fiche.page.champs.editOpenToFunding.checked = false;
  // La ligne 101 est modifiee, 102 et 104 sont retirees, une ligne est ajoutee.
  fiche.page.lignes.push(
    {id: "101", financement: "13", montant: "999", statut: "Versé"},
    {id: "", financement: "13", montant: "50", statut: ""},
  );
}

// Note les identifiants et les selecteurs lus dans la page a partir de maintenant.
function surveillerLectures(fiche) {
  const lus = [];
  for (const methode of ["getElementById", "querySelector", "querySelectorAll"]) {
    const origine = fiche.w.document[methode];
    fiche.w.document[methode] = (cle) => { lus.push(cle); return origine(cle); };
  }
  return lus;
}

// ---------------------------------------------------------------------------
// 0. Controle de la page reconstruite.
// ---------------------------------------------------------------------------

test("contrôle du test : la page reconstruite contient bien les valeurs affichées par la fiche", async () => {
  // Échoue si renderEdit change sa structure : les autres tests ne seraient alors plus fiables.
  const f = await ouvrirFiche();
  assert.equal(f.champ("editTitle").value, "Action fictive");
  assert.equal(f.champ("editDispositif").value, "3");
  // Pour une agence : pas de liste, le nom de l'agence de l'action (id 5) en texte.
  assert.equal(f.champ("editAgency"), undefined);
  assert.equal(f.w.document.getElementById("editAgency"), null);
  assert.equal(f.action().agencyId, 5);
  assert.equal(f.page.agence, "AGENCE FICTIVE 1");
  // Pour une agence : budget et case en texte, sans champ.
  for (const id of ["editBudget", "editOpenToFunding"]) {
    assert.equal(f.champ(id), undefined, id);
    assert.equal(f.w.document.getElementById(id), null, id);
  }
  const {contenu} = carteFinancement(f.html);
  assert.ok(contenu.includes("<strong>Budget total :</strong> 1 000 €</div>"));
  assert.ok(contenu.includes("<strong>Ouvert au financement :</strong> Oui</div>"));
  assert.equal(f.action().budget, 1000);
  assert.equal(f.action().ouvertAuFinancement, true);
  assert.equal(f.champ("editCommentaire").value, "Première ligne\nDeuxième ligne");
  assert.deepEqual(f.page.publics, ["QPV", "Jeunes"]);
  assert.equal(f.page.statut, "Planifiée");
  assert.equal(f.page.periodes.get("Planifiée").dataset.isoValue, "2026-03-15");
  // Aucune ligne modifiable ; les trois financements de l'action sont dans le tableau.
  assert.deepEqual(f.page.lignes, []);
  assert.deepEqual(lignesTableau(f.html), LIGNES_AFFICHEES);
  assert.deepEqual(plain(f.action().financeurs.map((c) => [c.id, c.Financement, c.montant, c.statutVersement])),
    [[101, 11, 300, "Versé"], [102, 12, 200, ""], [104, 11, 100, "En cours"]]);
  assert.equal(f.w.state.personne.profil, AGENCE);
});

// ---------------------------------------------------------------------------
// 10. La liste des champs jamais envoyes.
// ---------------------------------------------------------------------------

test("la liste des champs jamais envoyés par une agence contient exactement les cinq champs, sans doublon", async () => {
  // Échoue si un champ est retiré, ajouté ou écrit deux fois dans CHAMPS_JAMAIS_ENVOYES_AGENCE.
  const {w} = await ouvrirFiche();
  const liste = plain(vm.runInContext("CHAMPS_JAMAIS_ENVOYES_AGENCE", w.window));
  assert.equal(liste.length, 5);
  assert.equal(new Set(liste).size, 5);
  assert.deepEqual([...liste].sort(), [...INTERDITS].sort());
});

// ---------------------------------------------------------------------------
// 1 a 3. Fonction pure, profil Agence.
// ---------------------------------------------------------------------------

test("agence : même avec une saisie qui contient les cinq champs interdits, aucun n'est dans les opérations", async () => {
  // Échoue si la suppression des champs interdits est retirée (Agence, Budget, Ouvert_au_financement partiraient)
  // ou si Club ou Corbeille sont un jour ajoutés à la mise à jour.
  const f = await ouvrirFiche();
  const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisiePiegee(), AGENCE));
  assert.equal(ops.length, 1);
  assert.deepEqual(ops[0].slice(0, 3), ["UpdateRecord", "Actions", 41]);
  for (const champ of INTERDITS) assert.ok(!(champ in ops[0][3]), `${champ} ne doit pas être envoyé`);
});

test("agence : seuls les champs interdits et les financements diffèrent, la liste d'opérations est vide", async () => {
  // Échoue si ficheAgenceModifiee compte l'agence, le budget, la case ou les financements comme un changement.
  const f = await ouvrirFiche();
  const saisie = saisiePiegee({
    intitule: "Action fictive", dispositif: "3", participants: "12", format: "Journée",
    ville: "Ville-Exemple", lieu: "Gymnase fictif", commentaire: "Première ligne\nDeuxième ligne",
    publics: ["QPV", "Jeunes"], statut: "Planifiée", periode: "2026-03-15", codeMee: "1234",
  });
  assert.deepEqual(plain(f.w.operationsEnregistrementFiche(f.action(), saisie, AGENCE)), []);
});

test("agence : aucune opération sur Cofinancements, même avec des financements saisis, ajoutés ou retirés", async () => {
  // Échoue si le retour anticipé de l'agence est retiré (Update, Add et Remove de Cofinancements apparaîtraient).
  const f = await ouvrirFiche();
  const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisiePiegee(), AGENCE));
  assert.deepEqual(ops.map((o) => o[1]), ["Actions"]);
});

test("agence : un dispositif vide, nul, absent ou à zéro n'est jamais envoyé", async () => {
  // Échoue si Dispositif: 0 reste dans la mise à jour (le dispositif de l'action serait effacé).
  const f = await ouvrirFiche();
  for (const dispositif of ["", "0", 0, null, undefined]) {
    const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisiePiegee({dispositif}), AGENCE));
    assert.equal(ops.length, 1);
    assert.ok(!("Dispositif" in ops[0][3]), `Dispositif = ${String(dispositif)}`);
  }
});

// ---------------------------------------------------------------------------
// 2 et 3. Par saveEdit, profil Agence.
// ---------------------------------------------------------------------------

test("agence : une action avec des financements (dont « Versé ») n'écrit que l'action, même si la page contenait des lignes", async () => {
  // Échoue si une suppression de financements est envoyée parce que la page n'a pas de lignes,
  // ou si des lignes présentes dans la page sont écrites dans Cofinancements pour une agence.
  for (const piege of [false, true]) {
    const f = await ouvrirFiche();
    if (piege) piegerPage(f);
    f.champ("editCommentaire").value = "Nouveau commentaire";
    await f.enregistrer();
    assert.deepEqual(champsEnvoyes(f), ENVOI_AGENCE, `page piégée : ${piege}`);
  }
});

test("agence : un financement non lisible (financeur inconnu) est affiché, jamais modifié ni supprimé", async () => {
  // Échoue si la ligne disparaît du tableau, ou si elle déclenche un RemoveRecord ou un UpdateRecord,
  // par la page comme par appel direct de operationsEnregistrementFiche.
  const cofinancements = [{id: 103, Action: 41, Financement: 99, Montant: 50, Statut_Versement: "Versé"}];
  for (const piege of [false, true]) {
    const f = await ouvrirFiche({cofinancements});
    assert.deepEqual(lignesTableau(f.html), [["Financeur", "50 €", "Versé"]]);
    // L'ancienne page affichait « Choisir un financeur » (valeur vide) sur cette ligne.
    if (piege) f.page.lignes.push({id: "103", financement: "", montant: "50", statut: "Versé"});
    f.champ("editCommentaire").value = "Nouveau commentaire";
    const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisiePiegee({financements: []}), AGENCE));
    assert.deepEqual(ops.map((o) => [o[0], o[1]]), [["UpdateRecord", "Actions"]]);
    await f.enregistrer();
    assert.deepEqual(champsEnvoyes(f), ENVOI_AGENCE, `page piégée : ${piege}`);
  }
});

test("agence : la fonction qui prépare l'envoi accepte une saisie sans agence, budget, case ni financements", async () => {
  // Échoue si operationsEnregistrementFiche lit saisie.financements (absent) pour une agence,
  // ou envoie Budget, Agence ou Ouvert_au_financement avec une valeur par défaut (0, undefined).
  const f = await ouvrirFiche();
  const saisie = saisiePiegee();
  for (const cle of ["agence", "budget", "ouvertAuFinancement", "financements"]) delete saisie[cle];
  const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisie, AGENCE));
  assert.deepEqual(ops.map((o) => [o[0], o[1]]), [["UpdateRecord", "Actions"]]);
  for (const champ of INTERDITS) assert.ok(!(champ in ops[0][3]), champ);
});

test("agence : le budget, la case et les financements ne sont ni modifiables ni lus, et rien n'est envoyé sans autre changement", async () => {
  // Échoue si saveEdit lit #editAgency, #editBudget, #editOpenToFunding ou les lignes de financement
  // pour une agence, ou si une de ces valeurs est comptée comme un changement.
  const f = await ouvrirFiche();
  for (const id of ["editAgency", "editBudget", "editOpenToFunding"]) {
    assert.equal(f.w.document.getElementById(id), null, `${id} n'est pas modifiable`);
  }
  piegerPage(f);
  const lus = surveillerLectures(f);
  await f.enregistrer();
  rienEnvoye(f);
  assert.ok(lus.includes("editTitle"), "la surveillance fonctionne");
  for (const cle of ["editAgency", "editBudget", "editOpenToFunding", ".finance-row"]) {
    assert.ok(!lus.includes(cle), `${cle} ne doit pas être lu`);
  }
});

test("agence : un nouveau choix de dispositif, seul changement de la fiche, est envoyé", async () => {
  // Échoue si Dispositif est toujours retiré pour une agence, ou si un changement de dispositif seul n'est pas vu.
  const f = await ouvrirFiche();
  f.champ("editDispositif").value = "4";
  await f.enregistrer();
  assert.equal(champsEnvoyes(f).Dispositif, 4);
});

test("agence : une action sans dispositif reçoit celui que l'agence choisit", async () => {
  // Échoue si le premier choix d'un dispositif (avant : aucun) est ignoré.
  const f = await ouvrirFiche({action: {Dispositif: 0}});
  f.champ("editDispositif").value = "4";
  await f.enregistrer();
  assert.equal(champsEnvoyes(f).Dispositif, 4);
});

for (const [nom, dispositif] of [["aucun dispositif", 0], ["un dispositif non lisible", 99]]) {
  test(`agence : action avec ${nom}, le champ Dispositif n'est pas envoyé quand le commentaire change`, async () => {
    // Échoue si Dispositif: 0 est envoyé alors que la liste affiche « Choisir un dispositif ».
    const f = await ouvrirFiche({action: {Dispositif: dispositif}});
    assert.equal(f.champ("editDispositif").value, "");
    f.champ("editCommentaire").value = "Nouveau commentaire";
    await f.enregistrer();
    assert.ok(!("Dispositif" in champsEnvoyes(f)));
  });

  test(`agence : action avec ${nom}, sans aucun changement rien n'est envoyé`, async () => {
    // Échoue si un dispositif non affiché est comparé à celui de l'action (faux changement).
    const f = await ouvrirFiche({action: {Dispositif: dispositif}});
    await f.enregistrer();
    rienEnvoye(f);
  });
}

// ---------------------------------------------------------------------------
// 4. Chaque champ modifiable, change SEUL, est envoye.
// ---------------------------------------------------------------------------

const CHANGEMENTS = [
  ["le commentaire", {}, (f) => { f.champ("editCommentaire").value = "Nouveau commentaire"; }, "Commentaire", "Nouveau commentaire"],
  ["le commentaire effacé", {}, (f) => { f.champ("editCommentaire").value = ""; }, "Commentaire", ""],
  ["une ligne ajoutée au commentaire", {}, (f) => { f.champ("editCommentaire").value += "\nTroisième"; }, "Commentaire", "Première ligne\nDeuxième ligne\nTroisième"],
  ["un caractère au bout d'un très long commentaire", {Commentaire: "a".repeat(10000)}, (f) => { f.champ("editCommentaire").value += "b"; }, "Commentaire", `${"a".repeat(10000)}b`],
  ["le statut", {}, (f) => { f.page.statut = "Réalisée"; }, "Statut", "Réalisée"],
  ["la date", {}, (f) => { f.page.periodes.get("Planifiée").dataset.isoValue = "2026-04-20"; }, "Date", MINUIT_20_AVRIL],
  ["la date effacée", {}, (f) => { f.page.periodes.get("Planifiée").dataset.isoValue = ""; }, "Date", null],
  ["la période approximative", {Statut: "A confirmer", Date: null, Periode_approx: "Printemps"}, (f) => { f.page.periodes.get("A confirmer").value = "Automne"; }, "Periode_approx", "Automne"],
  ["un public ajouté", {}, (f) => { f.page.publics.push("BRSA"); }, "Public", ["L", "QPV", "Jeunes", "BRSA"]],
  ["un public retiré", {}, (f) => { f.page.publics.pop(); }, "Public", ["L", "QPV"]],
  ["le format", {}, (f) => { f.champ("editFormat").value = "Demi-journée"; }, "Format", "Demi-journée"],
  ["le lieu", {}, (f) => { f.champ("editLieu").value = "Stade fictif"; }, "Lieu", "Stade fictif"],
  ["la ville", {}, (f) => { f.champ("editVille").value = "Autre-Ville"; }, "Ville", "Autre-Ville"],
  ["le nombre de participants", {}, (f) => { f.champ("editParticipants").value = "13"; }, "Jauge", 13],
  ["le code MEE", {}, (f) => { f.champ("editCodeMee").value = "5678"; }, "Code_MEE", "5678"],
  ["l'intitulé", {}, (f) => { f.champ("editTitle").value = "Autre intitulé"; }, "Intitule", "Autre intitulé"],
];

for (const [nom, action, changer, colonne, attendu] of CHANGEMENTS) {
  test(`agence : changer seulement ${nom} envoie ${colonne} avec la nouvelle valeur`, async () => {
    // Échoue si ficheAgenceModifiee oublie ce champ (rien ne partirait) ou si la mauvaise valeur est envoyée.
    const f = await ouvrirFiche({action});
    changer(f);
    await f.enregistrer();
    const champs = champsEnvoyes(f);
    assert.deepEqual(champs[colonne], attendu);
    for (const interdit of INTERDITS) assert.ok(!(interdit in champs), interdit);
  });
}

// ---------------------------------------------------------------------------
// 5. Statut « Non retenue ».
// ---------------------------------------------------------------------------

function bloque(fiche) {
  assert.deepEqual(fiche.envois, []);
  assert.equal(fiche.message(), MESSAGE_RAISON);
  assert.equal(fiche.w.state.editingId, 41, "la fiche reste ouverte");
  assert.equal(fiche.champ("editRaisonRefus").getAttribute("aria-invalid"), "true");
}

test("agence : passer à « Non retenue » sans raison bloque l'enregistrement avec un message", async () => {
  // Échoue si le contrôle de la raison est sauté pour une agence.
  const f = await ouvrirFiche();
  f.page.statut = "Non retenue";
  await f.enregistrer();
  bloque(f);
});

test("agence : action déjà « Non retenue » sans raison, changer le commentaire exige la raison", async () => {
  // Échoue si la raison n'est exigée que lorsque le statut change.
  const f = await ouvrirFiche({action: {Statut: "Non retenue"}});
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.enregistrer();
  bloque(f);
});

test("agence : action déjà « Non retenue » sans raison et sans changement, ni opération ni erreur", async () => {
  // Échoue si le contrôle de la raison passe avant la détection « rien n'a changé ».
  const f = await ouvrirFiche({action: {Statut: "Non retenue"}});
  await f.enregistrer();
  rienEnvoye(f);
});

test("agence : « Non retenue » avec une raison choisie envoie le statut et la raison", async () => {
  // Échoue si la raison est effacée ou non lue.
  const f = await ouvrirFiche();
  f.page.statut = "Non retenue";
  f.champ("editRaisonRefus").value = "Raison fictive A";
  await f.enregistrer();
  const champs = champsEnvoyes(f);
  assert.equal(champs.Statut, "Non retenue");
  assert.equal(champs.Raison_du_refus, "Raison fictive A");
  assert.equal(champs.Date, null);
});

test("agence : changer seulement la raison du refus est envoyé", async () => {
  // Échoue si ficheAgenceModifiee ne compare pas la raison.
  const f = await ouvrirFiche({action: {Statut: "Non retenue", Raison_du_refus: "Raison fictive A"}});
  f.champ("editRaisonRefus").value = "Raison fictive B";
  await f.enregistrer();
  assert.equal(champsEnvoyes(f).Raison_du_refus, "Raison fictive B");
});

test("agence : quitter « Non retenue » efface la raison du refus", async () => {
  // Échoue si l'ancienne raison est gardée avec un autre statut.
  const f = await ouvrirFiche({action: {Statut: "Non retenue", Raison_du_refus: "Raison fictive A"}});
  f.page.statut = "A confirmer";
  await f.enregistrer();
  const champs = champsEnvoyes(f);
  assert.equal(champs.Statut, "A confirmer");
  assert.equal(champs.Raison_du_refus, "");
});

test("agence : une ancienne raison hors « Non retenue » ne compte pas comme un changement, puis est effacée si on enregistre autre chose", async () => {
  // Échoue si la raison cachée est comparée (faux changement) ou si elle est renvoyée telle quelle.
  const action = {Raison_du_refus: "Raison fictive A"};
  const intacte = await ouvrirFiche({action});
  await intacte.enregistrer();
  rienEnvoye(intacte);

  const modifiee = await ouvrirFiche({action});
  modifiee.champ("editCommentaire").value = "Nouveau commentaire";
  await modifiee.enregistrer();
  assert.equal(champsEnvoyes(modifiee).Raison_du_refus, "");
});

// ---------------------------------------------------------------------------
// 6. Sans aucun changement : rien n'est envoye (faux changements).
// ---------------------------------------------------------------------------

const SANS_CHANGEMENT = [
  ["la fiche telle quelle (date, publics dans un autre ordre, commentaire sur deux lignes)", {}],
  ["une date rangée à minuit UTC", {Date: Date.UTC(2026, 2, 15) / 1000}],
  ["un commentaire avec des fins de ligne Windows", {Commentaire: "Une\r\nDeux\r\nTrois"}],
  ["un commentaire qui commence par un retour à la ligne", {Commentaire: "\nAprès une ligne vide\n"}],
  ["des espaces avant et après les textes", {Intitule: "  Action  ", Ville: " Ville ", Lieu: "Lieu  ", Commentaire: "  texte  ", Code_MEE: " 1234 "}],
  ["des guillemets, chevrons et esperluettes", {Intitule: "A \"B\" <C> & D's", Commentaire: "<b> & \"x\"", Lieu: "&amp;"}],
  ["toutes les valeurs vides ou absentes", {Intitule: "", Code_MEE: null, Dispositif: 0, Jauge: null, Format: null, Ville: null, Lieu: null, Commentaire: null, Public: null, Statut: "", Date: null, Periode_approx: null}],
  ["une liste de publics vide au format Grist", {Public: ["L"]}],
  ["un code MEE enregistré comme un nombre", {Code_MEE: 1234}],
  ["une période approximative avec des espaces", {Statut: "A confirmer", Date: null, Periode_approx: "  Printemps  "}],
  ["un statut « Annulée » qui garde une ancienne date et une ancienne période", {Statut: "Annulée", Periode_approx: "Été"}],
  ["un statut « A confirmer » qui garde une ancienne date", {Statut: "A confirmer", Periode_approx: ""}],
  ["un statut « Planifiée » qui garde une ancienne période", {Periode_approx: "Été"}],
  ["un très long commentaire", {Commentaire: "a".repeat(10000)}],
];

for (const [nom, action] of SANS_CHANGEMENT) {
  test(`agence sans changement, ${nom} : aucune opération et la fiche se ferme`, async () => {
    // Échoue si une différence de format entre la page et la valeur enregistrée est prise pour un changement.
    const f = await ouvrirFiche({action});
    await f.enregistrer();
    rienEnvoye(f);
  });
}

test("agence : ajouter seulement des espaces ou des lignes vides autour des textes n'envoie rien", async () => {
  // Échoue si la comparaison ne retire pas les espaces autour du texte.
  const f = await ouvrirFiche();
  f.champ("editTitle").value = "  Action fictive  ";
  f.champ("editVille").value = "Ville-Exemple ";
  f.champ("editLieu").value = " Gymnase fictif";
  f.champ("editCommentaire").value = "\r\n Première ligne\r\nDeuxième ligne \n\n";
  f.champ("editCodeMee").value = " 1234 ";
  await f.enregistrer();
  rienEnvoye(f);
});

test("agence sans changement, un intitulé et un lieu enregistrés avec un retour à la ligne : aucune opération", async () => {
  // Échoue si la comparaison ne tient pas compte des retours à la ligne retirés par un champ d'une seule ligne.
  const f = await ouvrirFiche({action: {Intitule: "Action\nfictive", Lieu: "Gymnase\nfictif"}});
  await f.enregistrer();
  rienEnvoye(f);
});

// Les champs d'UNE seule ligne de la fiche (<input>).
//   enregistre : l'action avec « valeur » dans ce champ ;
//   element : le champ de la page ; cle : son nom dans la saisie ; colonne : dans Grist.
const periodeEnregistree = (valeur) => ({Statut: "A confirmer", Date: null, Periode_approx: valeur});
const CHAMPS_UNE_LIGNE = [
  {nom: "l'intitulé", colonne: "Intitule", cle: "intitule", debut: "Action ", fin: "fictive",
    enregistre: (valeur) => ({Intitule: valeur}), element: (f) => f.champ("editTitle")},
  {nom: "la ville", colonne: "Ville", cle: "ville", debut: "Ville-", fin: "Exemple",
    enregistre: (valeur) => ({Ville: valeur}), element: (f) => f.champ("editVille")},
  {nom: "le lieu", colonne: "Lieu", cle: "lieu", debut: "Gymnase ", fin: "fictif",
    enregistre: (valeur) => ({Lieu: valeur}), element: (f) => f.champ("editLieu")},
  {nom: "le code MEE", colonne: "Code_MEE", cle: "codeMee", debut: "12", fin: "34",
    enregistre: (valeur) => ({Code_MEE: valeur}), element: (f) => f.champ("editCodeMee")},
  {nom: "la période approximative", colonne: "Periode_approx", cle: "periode", debut: "Printemps ", fin: "fictif",
    enregistre: periodeEnregistree, element: (f) => f.page.periodes.get("A confirmer")},
];
const RETOURS = [["\\n", "\n"], ["\\r\\n", "\r\n"]];

for (const {nom, debut, fin, enregistre, element} of CHAMPS_UNE_LIGNE) {
  for (const [ecrit, retour] of RETOURS) {
    test(`agence sans changement, ${nom} avec un retour à la ligne ${ecrit} dans Grist : aucune opération et la fiche se ferme`, async () => {
      // Échoue si ce champ est comparé avec texteCompare au lieu de texteCompareUneLigne, si
      // texteCompareUneLigne ne retire pas \r et \n, ou les remplace par une espace.
      const f = await ouvrirFiche({action: enregistre(`${debut}${retour}${fin}`)});
      assert.equal(element(f).value, `${debut}${fin}`, "le champ affiche la valeur sans retour à la ligne");
      await f.enregistrer();
      rienEnvoye(f);
    });
  }
}

for (const {nom, colonne, debut, fin, enregistre, element} of CHAMPS_UNE_LIGNE) {
  for (const [ecrit, retour] of RETOURS) {
    test(`agence : ${nom} enregistré avec ${ecrit} puis vraiment modifié, ${colonne} est envoyé`, async () => {
      // Échoue si un champ enregistré avec un retour à la ligne n'est plus comparé du tout,
      // ou si ce champ est oublié dans ficheAgenceModifiee.
      const f = await ouvrirFiche({action: enregistre(`${debut}${retour}${fin}`)});
      element(f).value = "Nouvelle valeur";
      await f.enregistrer();
      assert.equal(champsEnvoyes(f)[colonne], "Nouvelle valeur");
    });
  }
}

for (const {nom, colonne, cle, debut, fin, enregistre} of CHAMPS_UNE_LIGNE) {
  test(`agence : une saisie différente de ${nom} qui contient un retour à la ligne est détectée`, async () => {
    // Échoue si un retour à la ligne dans la saisie fait ignorer le champ, ou si ce champ est
    // oublié dans ficheAgenceModifiee.
    // Appel direct : un vrai champ d'une seule ligne ne laisse pas saisir ce caractère.
    const f = await ouvrirFiche({action: enregistre(`${debut}${fin}`)});
    const saisie = {
      intitule: f.action().intitule, dispositif: "3", participants: "12", format: "Journée",
      ville: f.action().ville, lieu: f.action().lieu, commentaire: "Première ligne\nDeuxième ligne",
      publics: ["QPV", "Jeunes"], statut: f.action().statut, codeMee: f.action().codeMee,
      periode: f.action().statut === "A confirmer" ? f.action().periodeApprox : "2026-03-15",
      raison: "", colonneRaison: true,
    };
    assert.deepEqual(plain(f.w.operationsEnregistrementFiche(f.action(), saisie, AGENCE)), [], "saisie de départ inchangée");
    for (const [ecrit, retour] of RETOURS) {
      const ops = plain(f.w.operationsEnregistrementFiche(f.action(), {...saisie, [cle]: `${debut}${retour}autre`}, AGENCE));
      assert.deepEqual(ops.map((o) => [o[0], o[1]]), [["UpdateRecord", "Actions"]], ecrit);
      assert.ok(ops[0][3][colonne].endsWith("autre"), `${ecrit} : la nouvelle valeur est envoyée`);
    }
  });
}

for (const {nom, debut, fin, enregistre, element} of CHAMPS_UNE_LIGNE) {
  for (const [ecrit, retour] of RETOURS) {
    test(`agence : un retour à la ligne ${ecrit} ajouté par la saisie dans ${nom} n'est pas un changement`, async () => {
      // Échoue si les retours à la ligne ne sont retirés que de la valeur enregistrée, pas de la saisie,
      // ou si ce champ est comparé avec texteCompare.
      for (const saisi of [`${debut}${retour}${fin}`, `${debut}${fin}${retour}`, `${retour}${debut}${fin}`]) {
        const f = await ouvrirFiche({action: enregistre(`${debut}${fin}`)});
        element(f).value = saisi;
        await f.enregistrer();
        rienEnvoye(f, JSON.stringify(saisi));
      }
    });
  }
}

// Le commentaire est une zone a plusieurs lignes : ses retours a la ligne comptent.
const TROIS_LIGNES = ["Ligne une", "Ligne deux", "Ligne trois"];

for (const [ecrit, retour] of RETOURS) {
  test(`agence : un commentaire de trois lignes (${ecrit}) inchangé n'envoie rien`, async () => {
    // Échoue si texteCompare ne met plus les fins de ligne au même format, ou si les retours à la
    // ligne sont retirés d'un seul des deux côtés de la comparaison.
    const f = await ouvrirFiche({action: {Commentaire: TROIS_LIGNES.join(retour)}});
    assert.equal(f.champ("editCommentaire").value, TROIS_LIGNES.join("\n"));
    await f.enregistrer();
    rienEnvoye(f);
  });

  test(`agence : dans un commentaire de trois lignes (${ecrit}), une seule ligne changée est détectée`, async () => {
    // Échoue si seule la première ligne du commentaire est comparée, ou si le commentaire est oublié.
    const f = await ouvrirFiche({action: {Commentaire: TROIS_LIGNES.join(retour)}});
    f.champ("editCommentaire").value = "Ligne une\nLigne changée\nLigne trois";
    await f.enregistrer();
    assert.equal(champsEnvoyes(f).Commentaire, "Ligne une\nLigne changée\nLigne trois");
  });

  test(`agence : coller deux lignes d'un commentaire (${ecrit}), sans changer le texte, est détecté`, async () => {
    // Échoue si le commentaire est comparé avec texteCompareUneLigne (retours à la ligne ignorés).
    const f = await ouvrirFiche({action: {Commentaire: TROIS_LIGNES.join(retour)}});
    f.champ("editCommentaire").value = "Ligne uneLigne deux\nLigne trois";
    await f.enregistrer();
    assert.equal(champsEnvoyes(f).Commentaire, "Ligne uneLigne deux\nLigne trois");
  });
}

// ---------------------------------------------------------------------------
// 7. Elements absents de la page, colonnes absentes, refus de Grist.
// ---------------------------------------------------------------------------

function retirerElementsReserves(fiche) {
  ["editAgency", "editBudget", "editOpenToFunding", "financeRows", "editFinanced", "editRemaining", "editProgress"]
    .forEach((id) => fiche.absents.add(id));
  fiche.page.lignes.length = 0;
}

test("agence : sans agence, budget, case ni financements dans la page, l'enregistrement aboutit sans erreur", async () => {
  // Échoue si saveEdit lit un de ces éléments pour une agence (erreur « null »), ou envoie une suppression.
  const f = await ouvrirFiche();
  retirerElementsReserves(f);
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.enregistrer();
  assert.deepEqual(champsEnvoyes(f), ENVOI_AGENCE);
});

test("agence : sans ces éléments et sans changement, la fiche se ferme sans erreur", async () => {
  // Échoue si un élément absent est lu avant la détection « rien n'a changé ».
  const f = await ouvrirFiche();
  retirerElementsReserves(f);
  await f.enregistrer();
  rienEnvoye(f);
});

test("agence : sans la liste Dispositif ni la liste des raisons, aucune erreur et le dispositif n'est pas envoyé", async () => {
  // Échoue si saveEdit lit la valeur d'une liste absente, ou envoie Dispositif: 0.
  const f = await ouvrirFiche();
  retirerElementsReserves(f);
  f.absents.add("editDispositif");
  f.absents.add("editRaisonRefus");
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.enregistrer();
  const attendu = {...ENVOI_AGENCE};
  delete attendu.Dispositif;
  assert.deepEqual(champsEnvoyes(f), attendu);
});

test("agence : sans la liste Dispositif et sans changement, rien n'est envoyé", async () => {
  // Échoue si l'absence de la liste est comptée comme un dispositif effacé.
  const f = await ouvrirFiche();
  f.absents.add("editDispositif");
  await f.enregistrer();
  rienEnvoye(f);
});

test("agence : document sans colonnes Code_MEE ni Raison_du_refus, elles ne sont pas envoyées", async () => {
  // Échoue si une colonne inexistante est lue dans la page ou envoyée (Grist refuserait tout).
  const f = await ouvrirFiche({sansColonnes: ["Code_MEE", "Raison_du_refus"]});
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.enregistrer();
  const champs = champsEnvoyes(f);
  assert.ok(!("Code_MEE" in champs));
  assert.ok(!("Raison_du_refus" in champs));
});

test("agence : si Grist refuse l'écriture, un message s'affiche et la fiche reste ouverte", async () => {
  // Échoue si l'erreur est avalée, si la fiche se ferme ou si le bouton reste désactivé.
  const f = await ouvrirFiche();
  f.w.grist.docApi.applyUserActions = async () => { throw new Error("Refus fictif"); };
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.enregistrer();
  assert.equal(f.message(), "L'enregistrement n'a pas abouti : Refus fictif");
  assert.equal(f.w.state.editingId, 41);
  assert.equal(f.w.document.getElementById("saveEdit").disabled, false);
});

// ---------------------------------------------------------------------------
// La fiche affichee : bouton « Supprimer » et carte « Agence ».
// ---------------------------------------------------------------------------

// Les boutons de l'en-tete de la fiche, dans l'ordre : [identifiant, libelle].
function boutonsEntete(html) {
  const entete = /<div class="edit-header-actions">([\s\S]*?)<\/div>/.exec(html)[1];
  return [...entete.matchAll(/<button\b[^>]*\sid="([^"]*)"[^>]*><span class="btn-content">([^<]*)<\/span><\/button>/g)]
    .map(([, id, libelle]) => [id, libelle]);
}

// Le contenu de la carte « Agence ».
const carteAgence = (html) => /<span>Agence<\/span><\/div>([\s\S]*?)<\/section>/.exec(html)[1];

test("agence : la fiche n'a pas de bouton « Supprimer », seulement « Annuler » et « Enregistrer »", async () => {
  // Échoue si #deleteAction est créé pour une agence (même caché), ou si un autre bouton disparaît ou s'ajoute.
  const f = await ouvrirFiche();
  assert.ok(!f.html.includes("deleteAction"));
  assert.equal((/<div class="edit-header-actions">([\s\S]*?)<\/div>/.exec(f.html)[1].match(/<button\b/g) || []).length, 2);
  assert.deepEqual(boutonsEntete(f.html), [["cancelEdit", "Annuler"], ["saveEdit", "Enregistrer"]]);
});

test("agence : la carte « Agence » affiche le nom de l'agence en texte, sans liste", async () => {
  // Échoue si la liste #editAgency revient, si le texte manque ou s'il montre une autre agence que celle de l'action.
  for (const [id, nom] of [[5, "AGENCE FICTIVE 1"], [6, "AGENCE FICTIVE 2"]]) {
    const f = await ouvrirFiche({action: {Agence: id}});
    const carte = carteAgence(f.html);
    assert.ok(carte.includes(`<strong>Agence :</strong> <span>${nom}</span>`));
    assert.ok(!/<(select|input|label)\b/.test(carte));
    assert.ok(!f.html.includes("editAgency"));
    assert.ok(carte.indexOf("Agence :") < carte.indexOf("id=\"editDd\""), "l'agence est avant la DD");
    assert.ok(carte.indexOf("id=\"editDd\"") < carte.indexOf("id=\"editDr\""));
  }
});

for (const [nom, agence] of [["l'action n'a pas d'agence", 0], ["l'agence de l'action est introuvable", 99]]) {
  test(`agence : la carte « Agence » indique « non renseignée » quand ${nom}`, async () => {
    // Échoue si le texte de remplacement manque (ligne vide, « undefined » ou le numéro de l'agence).
    const f = await ouvrirFiche({action: {Agence: agence}});
    assert.ok(carteAgence(f.html).includes("<strong>Agence :</strong> <span>non renseignée</span>"));
  });
}

test("agence : un nom d'agence qui contient du HTML est affiché comme du texte, pas interprété", async () => {
  // Échoue si escapeHtml est retiré du nom de l'agence dans renderEdit.
  const nom = "<img src=x onerror=\"alert(1)\"> & l'agence";
  const f = await ouvrirFiche({agences: [{id: 5, Libelle_agence: nom}]});
  const carte = carteAgence(f.html);
  assert.ok(!carte.includes("<img"));
  assert.ok(carte.includes("<span>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; l&#39;agence</span>"));
  assert.equal(f.page.agence, nom);
});

for (const [nom, profil] of [
  ["FT National", "FT National"],
  ["FT Régional", "FT Régional"],
  ["FT Départemental", "FT Départemental"],
  ["inconnu (table Utilisateurs vide)", null],
]) {
  test(`profil ${nom} : « Supprimer » et la liste « Agence » sont toujours là, dans le même ordre`, async () => {
    // Échoue si le retrait réservé à l'agence s'applique à ce profil, ou si l'ordre des éléments change.
    const f = await ouvrirFiche({profil});
    assert.deepEqual(boutonsEntete(f.html),
      [["deleteAction", "Supprimer"], ["cancelEdit", "Annuler"], ["saveEdit", "Enregistrer"]]);
    const carte = carteAgence(f.html);
    assert.ok(carte.includes("<label class=\"form-label\" for=\"editAgency\">Agence</label><select class=\"form-control\" id=\"editAgency\""));
    assert.equal(f.champ("editAgency").value, "5");
    assert.equal(f.page.agence, null, "pas de texte « Agence : » en plus de la liste");
    const positions = ["id=\"editAgency\"", "id=\"editDd\"", "id=\"editDr\""].map((repere) => carte.indexOf(repere));
    assert.ok(positions.every((position) => position >= 0));
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  });
}

// ---------------------------------------------------------------------------
// Les boutons de la fiche d'une agence, quand ces deux elements n'existent pas.
// L'affichage (ouvrirFiche) les voit deja absents : une erreur y ferait echouer.
// ---------------------------------------------------------------------------

function sansSupprimerNiListe(fiche) {
  assert.equal(fiche.w.document.getElementById("deleteAction"), null);
  assert.equal(fiche.w.document.getElementById("editAgency"), null);
}

test("agence : sans bouton « Supprimer » ni liste Agence, « Annuler » ferme la fiche sans erreur ni envoi", async () => {
  // Échoue si renderEdit relie #deleteAction sans vérifier qu'il existe (« Annuler » ou l'affichage casserait),
  // ou si closeEdit lit un de ces éléments.
  const f = await ouvrirFiche();
  sansSupprimerNiListe(f);
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.ecouteurs["cancelEdit:click"]();
  rienEnvoye(f);
});

test("agence : sans bouton « Supprimer » ni liste Agence, « Enregistrer » envoie le changement sans erreur", async () => {
  // Échoue si le formulaire n'est plus relié à saveEdit, ou si saveEdit lit #editAgency pour une agence.
  const f = await ouvrirFiche();
  sansSupprimerNiListe(f);
  assert.ok(/<button\b[^>]*type="submit" form="editForm" id="saveEdit"/.test(f.html));
  f.champ("editCommentaire").value = "Nouveau commentaire";
  await f.ecouteurs["editForm:submit"]({preventDefault() {}});
  assert.deepEqual(champsEnvoyes(f), ENVOI_AGENCE);
});

// ---------------------------------------------------------------------------
// 8 et 9. Les autres profils : memes operations qu'avant.
// Reference : code d'avant le commit abd1c23 (diff lu par la session principale).
// ---------------------------------------------------------------------------

const AUTRES_PROFILS = [
  ["FT National", "FT National"],
  ["FT Régional", "FT Régional"],
  ["FT Départemental", "FT Départemental"],
  ["inconnu (table Utilisateurs vide)", null],
  ["non prévu", "Profil fictif"],
];

const ACTION_AVANT = {
  Intitule: "Action fictive",
  Dispositif: 3,
  Jauge: 12,
  Format: "Journée",
  Ville: "Ville-Exemple",
  Lieu: "Gymnase fictif",
  Commentaire: "Première ligne\nDeuxième ligne",
  Public: ["L", "QPV", "Jeunes"],
  Agence: 5,
  Statut: "Planifiée",
  Date: MINUIT_15_MARS,
  Periode_approx: "",
  Budget: 1000,
  Ouvert_au_financement: true,
  Code_MEE: "1234",
  Raison_du_refus: "",
};

const cofinancement = (Financement, Montant, Statut_Versement) => ({Financement, Montant, Action: 41, Statut_Versement});

function sansClubNiCorbeille(operations) {
  for (const [verbe, table, , champs] of operations) {
    assert.ok(table === "Actions" || table === "Cofinancements", `table inattendue : ${table}`);
    if (table === "Actions") assert.equal(verbe, "UpdateRecord");
    assert.ok(!champs || (!("Club" in champs) && !("Corbeille" in champs)), "écriture sur Club ou Corbeille");
  }
}

for (const [nom, profil] of AUTRES_PROFILS) {
  test(`profil ${nom} : enregistrer sans rien changer envoie toujours l'action et ses financements`, async () => {
    // Échoue si la règle « rien n'a changé » ou le filtrage de l'agence s'applique à ce profil.
    const f = await ouvrirFiche({profil});
    await f.enregistrer();
    assert.equal(f.message(), "");
    assert.deepEqual(f.envois, [[
      ["UpdateRecord", "Actions", 41, ACTION_AVANT],
      ["UpdateRecord", "Cofinancements", 101, cofinancement(11, 300, "Versé")],
      ["UpdateRecord", "Cofinancements", 102, cofinancement(12, 200, "")],
      ["UpdateRecord", "Cofinancements", 104, cofinancement(11, 100, "En cours")],
    ]]);
    sansClubNiCorbeille(f.envois[0]);
  });

  test(`profil ${nom} : agence, budget, case, ajout, modification et suppression de financements, dans l'ordre`, async () => {
    // Échoue si un champ ou une opération Cofinancements manque, change de valeur ou change d'ordre.
    const f = await ouvrirFiche({profil});
    f.champ("editAgency").value = "6";
    f.champ("editBudget").value = "2500";
    f.champ("editOpenToFunding").checked = false;
    f.page.lignes[1].montant = "250";
    f.page.lignes.splice(2, 1);
    f.page.lignes.push({id: "", financement: "13", montant: "400", statut: ""});
    // Ligne ajoutee sans financeur choisi : ignoree.
    f.page.lignes.push({id: "", financement: "", montant: "70", statut: ""});
    await f.enregistrer();
    assert.equal(f.message(), "");
    assert.deepEqual(f.envois, [[
      ["UpdateRecord", "Actions", 41, {...ACTION_AVANT, Agence: 6, Budget: 2500, Ouvert_au_financement: false}],
      ["UpdateRecord", "Cofinancements", 101, cofinancement(11, 300, "Versé")],
      ["UpdateRecord", "Cofinancements", 102, cofinancement(12, 250, "")],
      ["AddRecord", "Cofinancements", null, cofinancement(13, 400, "")],
      ["RemoveRecord", "Cofinancements", 104],
    ]]);
    sansClubNiCorbeille(f.envois[0]);
  });

  test(`profil ${nom} : action sans dispositif ni financement, Dispositif vaut 0 comme avant`, async () => {
    // Échoue si le retrait du Dispositif vide, réservé à l'agence, s'applique à ce profil.
    const f = await ouvrirFiche({profil, action: {Dispositif: 0}, cofinancements: []});
    await f.enregistrer();
    assert.deepEqual(f.envois, [[["UpdateRecord", "Actions", 41, {...ACTION_AVANT, Dispositif: 0}]]]);
  });

  test(`profil ${nom} : « Non retenue » sans raison reste bloqué`, async () => {
    // Échoue si le contrôle de la raison a disparu pour ce profil.
    const f = await ouvrirFiche({profil, action: {Statut: "Non retenue"}});
    await f.enregistrer();
    bloque(f);
  });

  test(`profil ${nom} : la fonction ignore Club et Corbeille présents dans la saisie`, async () => {
    // Échoue si operationsEnregistrementFiche recopie Club ou Corbeille dans une opération.
    const f = await ouvrirFiche({profil});
    const ops = plain(f.w.operationsEnregistrementFiche(f.action(), saisiePiegee(), f.w.state.personne.profil));
    sansClubNiCorbeille(ops);
    assert.equal(ops[0][3].Agence, 6);
    assert.equal(ops[0][3].Budget, 9999);
  });
}

// ---------------------------------------------------------------------------
// Tache 3.4 : le bloc « Financement » d'une agence est en consultation seule.
// ---------------------------------------------------------------------------

// Une action avec financeurs, puis une action sans financeur.
const AVEC_ET_SANS = [["avec financeurs", COFINANCEMENTS], ["sans financeur", []]];

test("agence : le bloc Financement n'a aucun champ de saisie, ni « + Ajouter un financeur », ni « Retirer »", async () => {
  // Échoue si un champ, une liste ou un bouton (même caché ou désactivé) est créé pour une agence.
  for (const [nom, cofinancements] of AVEC_ET_SANS) {
    const f = await ouvrirFiche({cofinancements});
    const {contenu} = carteFinancement(f.html);
    assert.ok(!/<(input|select|textarea|button|label)\b/.test(contenu), nom);
    for (const repere of ["id=\"editBudget\"", "id=\"editOpenToFunding\"", "id=\"financeRows\"", "id=\"addFinance\"",
      "finance-row", "finance-select", "finance-amount", "finance-remove", "Ajouter un financeur", "Retirer"]) {
      assert.ok(!f.html.includes(repere), `${nom} : ${repere}`);
    }
  }
});

for (const [nom, action, budget, ouvert] of [
  ["budget 1000, ouvert", {}, "1 000 €", "Oui"],
  ["budget 1000, fermé", {Ouvert_au_financement: false}, "1 000 €", "Non"],
  ["budget et case vides", {Budget: null, Ouvert_au_financement: null}, "0 €", "Non"],
  ["budget à virgule", {Budget: 1000.6}, "1 001 €", "Oui"],
  ["budget très grand", {Budget: 1234567890}, "1 234 567 890 €", "Oui"],
  ["budget au mauvais format (texte)", {Budget: "abc", Ouvert_au_financement: "Oui"}, "0 €", "Non"],
]) {
  test(`agence : budget et « Ouvert au financement » affichés en texte avec leur libellé (${nom})`, async () => {
    // Échoue si un libellé manque, si Oui et Non sont inversés, ou si le montant affiché n'est pas celui de l'action.
    const f = await ouvrirFiche({action});
    const {contenu} = carteFinancement(f.html);
    assert.ok(contenu.includes(`<div><strong>Budget total :</strong> ${budget}</div>`), contenu);
    assert.ok(contenu.includes(`<div><strong>Ouvert au financement :</strong> ${ouvert}</div>`), contenu);
  });
}

test("agence : la phrase « Financement en consultation seule. » est absente et le bloc Financement commence par « Budget total : », avec ou sans financeur", async () => {
  // Échoue si la phrase revient (avec ou sans financeur), ou si un texte ou un élément
  // est ajouté entre l'en-tête de la carte et « Budget total : ».
  for (const [nom, cofinancements] of AVEC_ET_SANS) {
    const f = await ouvrirFiche({cofinancements});
    assert.ok(!espaces(f.html).includes("consultation seule"), nom);
    const {contenu} = carteFinancement(f.html);
    assert.ok(!contenu.includes("help-block"), nom);
    // Ce qui suit l'en-tête de la carte (titre, « Financé », barre, « Reste à financer »).
    const [, bloc] = /<div class="finance-summary">[\s\S]*?<\/div>\s*<\/div>([\s\S]*)$/.exec(contenu);
    assert.match(bloc, /^\s*<div class="finance-open">\s*<div><strong>Budget total :<\/strong>/, nom);
  }
});

test("agence : la carte Financement est une région nommée « Financement »", async () => {
  // Échoue si aria-labelledby ou l'identifiant du titre est retiré, ou si les deux ne correspondent plus.
  const f = await ouvrirFiche();
  const {balise, contenu} = carteFinancement(f.html);
  assert.ok(balise.includes("aria-labelledby=\"financeTitle\""));
  assert.ok(contenu.includes("<span id=\"financeTitle\">Financement</span>"));
  assert.equal(f.html.split("id=\"financeTitle\"").length - 1, 1);
});

test("agence : le tableau des financeurs affiche financeur, montant et statut, et un tiret lu pour un statut vide", async () => {
  // Échoue si une colonne, un en-tête ou une ligne manque, si l'ordre change, ou si le statut vide
  // laisse une case vide ou un tiret sans texte pour lecteur d'écran.
  const autreAction = {id: 200, Action: 999, Financement: 13, Montant: 7777, Statut_Versement: "Versé"};
  const f = await ouvrirFiche({cofinancements: [...COFINANCEMENTS, autreAction]});
  const {contenu} = carteFinancement(f.html);
  assert.equal(contenu.split("<table").length - 1, 1);
  assert.ok(contenu.includes("<caption class=\"sr-only\">Financeurs de l'action</caption>"));
  assert.deepEqual([...contenu.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map((m) => m[1]),
    ["Financeur", "Montant", "Statut de versement"]);
  // Le financement d'une autre action n'apparait pas.
  assert.deepEqual(lignesTableau(f.html), LIGNES_AFFICHEES);
  assert.ok(!contenu.includes("Aucun financeur ajouté."));
});

test("agence : montant vide et statut absent du document donnent « 0 € » et le tiret lu", async () => {
  // Échoue si « undefined », « null » ou « NaN » est affiché.
  const f = await ouvrirFiche({cofinancements: [{id: 105, Action: 41, Financement: 11, Montant: null}]});
  assert.deepEqual(lignesTableau(f.html), [["Financement fictif A", "0 €", STATUT_VIDE]]);
});

test("agence : sans financeur, « Aucun financeur ajouté. » et pas de tableau", async () => {
  // Échoue si un tableau vide est affiché ou si la phrase manque.
  const f = await ouvrirFiche({cofinancements: []});
  const {contenu} = carteFinancement(f.html);
  assert.equal(contenu.split("Aucun financeur ajouté.").length - 1, 1);
  assert.ok(!/<(table|thead|tbody|tr)\b/.test(contenu));
});

test("agence : un nom de financeur ou un statut qui contient du HTML est affiché comme du texte", async () => {
  // Échoue si escapeHtml est retiré du nom du financeur ou du statut dans financeLectureHtml.
  // (Le nom de l'agence est couvert par le test de la carte « Agence » plus haut.)
  const financements = [{id: 11, Nom_complet: "<img src=x onerror=\"alert(1)\"> & l'aide"}];
  const cofinancements = [{id: 101, Action: 41, Financement: 11, Montant: 300, Statut_Versement: "<b>Versé</b>"}];
  const f = await ouvrirFiche({financements, cofinancements});
  assert.ok(!f.html.includes("<img src=x"));
  assert.ok(!f.html.includes("<b>Versé</b>"));
  assert.deepEqual(lignesTableau(f.html), [[
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; l&#39;aide",
    "300 €",
    "&lt;b&gt;Versé&lt;/b&gt;",
  ]]);
});

test("agence : un nom de financeur très long est affiché en entier", async () => {
  // Échoue si le nom est coupé ou si la ligne disparaît.
  const long = "Financement fictif ".repeat(300).trim();
  const f = await ouvrirFiche({financements: [{id: 11, Nom_complet: long}], cofinancements: [COFINANCEMENTS[0]]});
  assert.deepEqual(lignesTableau(f.html), [[long, "300 €", "Versé"]]);
});

for (const [nom, budget, finance, reste, pourcent] of [
  ["budget partiellement couvert", 1000, "600 €", "400 €", 60],
  ["financements au-dessus du budget", 500, "600 €", "0 €", 100],
  ["budget à zéro", 0, "600 €", "0 €", 0],
]) {
  test(`agence : « Financé », « Reste à financer » et la barre sont les mêmes que pour National (${nom})`, async () => {
    // Échoue si la consultation retire ou recalcule autrement les totaux ou la barre.
    const resume = (html) => espaces(/<div class="finance-summary">([\s\S]*?)<\/div>/.exec(html)[1]);
    const agence = await ouvrirFiche({action: {Budget: budget}});
    const national = await ouvrirFiche({action: {Budget: budget}, profil: "FT National"});
    const bloc = resume(agence.html);
    assert.equal(bloc, resume(national.html));
    assert.ok(bloc.includes(`Financé : <strong id="editFinanced">${finance}</strong>`));
    assert.ok(bloc.includes(`Reste à financer : <strong id="editRemaining">${reste}</strong>`));
    assert.ok(bloc.includes(`aria-valuenow="${pourcent}"`));
    assert.ok(bloc.includes(`id="editProgress" style="width:${pourcent}%"`));
  });
}

for (const [nom, profil] of AUTRES_PROFILS) {
  test(`profil ${nom} : budget, case, liste des financeurs, « + Ajouter un financeur » et « Retirer » sont toujours là, dans le même ordre`, async () => {
    // Échoue si la consultation s'applique à ce profil, si un élément manque, change d'ordre
    // ou n'est plus relié à son action.
    const f = await ouvrirFiche({profil});
    const {balise, contenu} = carteFinancement(f.html);
    const positions = ["id=\"editBudget\"", "id=\"editOpenToFunding\"", "class=\"finance-list-head\"", "id=\"financeRows\"", "id=\"addFinance\""]
      .map((repere) => contenu.indexOf(repere));
    assert.ok(positions.every((position) => position >= 0), String(positions));
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
    assert.equal((contenu.match(/<div class="finance-row"/g) || []).length, 3);
    assert.equal((contenu.match(/<select class="form-control finance-select"/g) || []).length, 3);
    assert.equal((contenu.match(/<input class="form-control finance-amount"/g) || []).length, 3);
    // Le financement « Versé » ne se retire pas : deux boutons pour trois lignes.
    assert.equal((contenu.match(/<span class="btn-content">Retirer<\/span>/g) || []).length, 2);
    assert.ok(contenu.includes("<span class=\"btn-content\">+ Ajouter un financeur</span>"));
    assert.deepEqual(f.page.lignes.map((l) => [l.id, l.financement, l.montant, l.statut]),
      [["101", "11", "300", "Versé"], ["102", "12", "200", ""], ["104", "11", "100", "En cours"]]);
    assert.equal(f.champ("editBudget").value, "1000");
    assert.equal(f.champ("editOpenToFunding").checked, true);
    assert.equal(typeof f.ecouteurs["editBudget:input"], "function");
    assert.equal(typeof f.ecouteurs["addFinance:click"], "function");
    // Rien de la consultation.
    assert.ok(!balise.includes("aria-labelledby"));
    for (const repere of ["consultation seule", "finance-lecture", "financeTitle"]) {
      assert.ok(!f.html.includes(repere), repere);
    }
  });
}

function sansChampsDeFinancement(fiche) {
  for (const id of ["editBudget", "editOpenToFunding", "financeRows", "addFinance"]) {
    assert.equal(fiche.w.document.getElementById(id), null, id);
  }
  assert.equal(fiche.ecouteurs["editBudget:input"], undefined);
  assert.equal(fiche.ecouteurs["addFinance:click"], undefined);
}

for (const [nom, cofinancements] of AVEC_ET_SANS) {
  test(`agence, ${nom} : sans champs de financement, « Annuler » et « Enregistrer » fonctionnent sans erreur`, async () => {
    // Échoue si renderEdit ou bindFinanceRows utilise un élément absent sans vérifier qu'il existe,
    // ou si closeEdit ou saveEdit le lit au clic.
    const annulee = await ouvrirFiche({cofinancements});
    sansChampsDeFinancement(annulee);
    await annulee.ecouteurs["cancelEdit:click"]();
    rienEnvoye(annulee);

    const inchangee = await ouvrirFiche({cofinancements});
    await inchangee.ecouteurs["editForm:submit"]({preventDefault() {}});
    rienEnvoye(inchangee);

    const modifiee = await ouvrirFiche({cofinancements});
    modifiee.champ("editCommentaire").value = "Nouveau commentaire";
    await modifiee.ecouteurs["editForm:submit"]({preventDefault() {}});
    assert.deepEqual(champsEnvoyes(modifiee), ENVOI_AGENCE);
  });
}

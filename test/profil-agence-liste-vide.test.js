"use strict";

// Sprint E11, profil « FT Agence » : message de la liste vide
// (docs/ux/profil-agence.md §3.1 et §9, decision 6) : afficherMessageListeVide,
// appelee par renderRows, et le repere state.actionsChargees.
//
// Le texte lu est celui de l'element #empty et de la zone d'annonce #rcProStatus.
// #empty part comme dans index.html : cache, avec le texte ecrit dans la page.
//
// Toutes les donnees sont fictives (adresses en exemple.fr).

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const NOUVEAU = "Aucune action pour votre agence pour le moment.";
const FILTRES = "Aucune action ne correspond aux filtres.";
const ILLISIBLE = "Impossible de lire les tables Grist. Vérifiez que le widget a l'accès complet.";

const HTML = fs.readFileSync(path.join(__dirname, "..", "src", "actions-dashboard", "index.html"), "utf8");

const ACTIONS = {
  id: [1, 2],
  Intitule: ["Action fictive 1", "Action fictive 2"],
  Agence: [2, 2],
  Statut: ["Planifiée", "Réalisée"],
  Budget: [1000, 2000],
};

const ligne = (Profil, Agence = 0) => ({id: 1, Email: "compte@exemple.fr", Profil, Agence});
const AGENCE = ligne("FT Agence", 2);
const AUTRES_PROFILS = {
  "FT National": [ligne("FT National")],
  "FT Régional": [ligne("FT Régional")],
  "FT Départemental": [ligne("FT Départemental")],
  "inconnu (table Utilisateurs vide)": [],
  "non prévu": [ligne("Profil fictif")],
  "non prévu, proche de « FT Agence » (espace en trop)": [ligne("FT Agence ", 2)],
};

function enColonnes(lignes) {
  const noms = ["id", "Email", "Profil", "Agence"];
  return Object.fromEntries(noms.map((nom) => [nom, lignes.map((l) => l[nom])]));
}

// Le texte lu par la personne : on retire les balises puis on decode les entites.
const ENTITES = {amp: "&", lt: "<", gt: ">", quot: "\""};
const decoder = (texte) => texte.replace(/&(#\d+|amp|lt|gt|quot);/g,
  (tout, code) => (code[0] === "#" ? String.fromCharCode(Number(code.slice(1))) : ENTITES[code]));

// Un element qui garde la liste de tout ce qui a ete ecrit dans son texte.
function elementSuivi(texte = "") {
  const element = makeElement();
  const ecritures = [];
  let valeur = texte;
  Object.defineProperty(element, "textContent", {
    get: () => valeur,
    set: (nouvelle) => { valeur = String(nouvelle); ecritures.push(valeur); },
  });
  element.ecritures = ecritures;
  return element;
}

// La page avant tout affichage : #empty, la zone d'annonce et les boutons.
function creerPage() {
  const balise = /<div class="empty is-hidden" id="empty">([^<]*)<\/div>/.exec(HTML);
  assert.ok(balise, "élément #empty introuvable dans index.html");
  const vide = elementSuivi(balise[1]);
  vide.classList.add("is-hidden");
  const zone = elementSuivi();
  const clics = {};
  const elements = new Map([["empty", vide], ["rcProStatus", zone]]);
  for (const id of ["resetBtn", "toggleSummary", "exportBtn", "addActionBtn"]) {
    const bouton = makeElement();
    bouton.addEventListener = (type, fonction) => { if (type === "click") clics[id] = fonction; };
    elements.set(id, bouton);
  }
  return {elements, vide, zone, clics};
}

//   utilisateurs : lignes de Utilisateurs, ou "refusee".
//   tables : tables fournies (au format colonnes) ; les autres sont vides.
//   refusees : noms des tables que Grist refuse de lire.
async function demarrer({utilisateurs = [AGENCE], tables = {}, refusees = []} = {}) {
  const page = creerPage();
  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  // Les filtres sont dessines au debut de render() ; le reste de render() suit
  // sans pause, donc tout est affiche quand l'attente se termine.
  const filtres = makeElement();
  let html = "";
  Object.defineProperty(filtres, "innerHTML", {
    get: () => html,
    set: (valeur) => { html = valeur; premierAffichage(); },
  });
  page.elements.set("filters", filtres);

  const erreurs = [];
  const w = loadWidget({
    elements: page.elements,
    console: {log() {}, warn() {}, info() {}, error: (...args) => { erreurs.push(args.map(String).join(" ")); }},
    fetchTable: (nom) => {
      if (refusees.includes(nom) || (nom === "Utilisateurs" && utilisateurs === "refusee")) {
        return Promise.reject(new Error("table refusée (fictif)"));
      }
      if (nom === "Utilisateurs") return Promise.resolve(enColonnes(utilisateurs));
      return Promise.resolve(tables[nom] || {id: []});
    },
  });

  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché sa page")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  let csv = null;
  w.window.Blob = class { constructor(parties) { csv = parties.join(""); } };
  w.window.URL = {createObjectURL: () => "blob:fictif", revokeObjectURL() {}};

  return {
    ...page, w, erreurs,
    liste: () => page.elements.get("rows").innerHTML,
    estCache: () => page.vide.classList.contains("is-hidden"),
    exporter: () => { csv = null; page.clics.exportBtn(); return csv.replace(/^﻿/, "").split("\n"); },
  };
}

function verifierMessageAgence(t) {
  assert.equal(t.vide.textContent, NOUVEAU);
  assert.equal(t.estCache(), false, "#empty doit être visible");
  assert.equal(t.zone.textContent, NOUVEAU);
}

// Le nouveau message n'a jamais ete ecrit, meme un instant.
function verifierJamaisEcrit(t) {
  assert.ok(!t.vide.ecritures.includes(NOUVEAU), "écrit dans #empty");
  assert.ok(!t.zone.ecritures.includes(NOUVEAU), "écrit dans la zone d'annonce");
}

// ---------------------------------------------------------------------------
// 1. Agence sans aucune action.
// ---------------------------------------------------------------------------

test("agence sans aucune action : le message exact est dans #empty, visible et annoncé", async () => {
  // Échoue si le texte change, si #empty reste caché, si l'annonce manque, si le test du profil
  // est inversé, ou si actionsChargees n'est pas mis à vrai avant render().
  const t = await demarrer();
  assert.equal(t.w.state.personne.profil, "FT Agence");
  verifierMessageAgence(t);
  assert.deepEqual(t.erreurs, []);
});

test("agence sans aucune action : « Ajouter une action » reste affiché et utilisable", async () => {
  // Échoue si le bouton est retiré ou caché dans index.html, ou si le script le cache ou le
  // désactive quand la liste est vide.
  const balise = /<button\b[^>]*id="addActionBtn"[^>]*>/.exec(HTML);
  assert.ok(balise);
  assert.doesNotMatch(balise[0], /is-hidden|\shidden|disabled/);
  assert.match(HTML, /id="addActionBtn"[^>]*><span class="btn-content">Ajouter une action<\/span>/);

  const t = await demarrer();
  const bouton = t.elements.get("addActionBtn");
  assert.equal(bouton.classList.contains("is-hidden"), false);
  assert.equal(bouton.hidden, false);
  assert.equal(bouton.disabled, false);
  assert.equal(bouton.style.display, undefined);
  assert.equal(typeof t.clics.addActionBtn, "function");
});

test("agence sans aucune action : plusieurs affichages n'annoncent le message qu'une fois", async () => {
  // Échoue si la zone d'annonce est réécrite (ou vidée puis réécrite) à chaque affichage :
  // le lecteur d'écran relirait la phrase.
  const t = await demarrer();
  t.clics.resetBtn();
  t.clics.toggleSummary();
  t.w.renderRows([]);
  assert.deepEqual(t.zone.ecritures, [NOUVEAU]);
  verifierMessageAgence(t);
});

test("agence dont toutes les actions sont à la corbeille : même message qu'une agence sans action", async () => {
  // Échoue si le nombre d'actions est compté sur la table brute (state.raw.Actions)
  // au lieu de la liste des actions visibles (state.actions).
  const t = await demarrer({tables: {Actions: {...ACTIONS, Corbeille: [true, true]}}});
  verifierMessageAgence(t);
});

// ---------------------------------------------------------------------------
// 2 et 3. Agence avec des actions.
// ---------------------------------------------------------------------------

const SANS_RESULTAT = {
  "numéro Osiris": {osiris: "OS-FICTIF-INTROUVABLE"},
  "code MEE": {mee: "0000-fictif"},
  "statut": {statut: "Annulée"},
  "club": {club: "Club fictif introuvable"},
};

for (const [nom, filtre] of Object.entries(SANS_RESULTAT)) {
  test(`agence avec des actions, filtre ${nom} sans résultat : message des filtres, jamais celui de l'agence`, async () => {
    // Échoue si le choix du message se base sur la liste filtrée (actions) au lieu de state.actions.
    const t = await demarrer({tables: {Actions: ACTIONS}});
    t.w.state.filters = filtre;
    t.w.render();
    assert.equal(t.vide.textContent, FILTRES);
    assert.equal(t.estCache(), false);
    assert.equal(t.zone.textContent, "");
    verifierJamaisEcrit(t);
  });
}

test("agence avec des actions et sans filtre : aucun message de liste vide, rien d'annoncé", async () => {
  // Échoue si #empty reste visible, ou si le message est écrit avant que state.actions soit rempli.
  const t = await demarrer({tables: {Actions: ACTIONS}});
  assert.equal(t.estCache(), true);
  assert.equal(t.zone.textContent, "");
  verifierJamaisEcrit(t);
  assert.match(t.liste(), /Action fictive 1/);
  assert.match(t.liste(), /Action fictive 2/);
});

test("agence avec des actions : une autre annonce présente dans la zone (assurance RC Pro) n'est pas effacée", async () => {
  // Échoue si la zone d'annonce est vidée sans vérifier qu'elle contient bien le message de l'agence.
  const t = await demarrer({tables: {Actions: ACTIONS}});
  t.zone.textContent = "Autre annonce fictive";
  t.w.render();
  assert.equal(t.zone.textContent, "Autre annonce fictive");
  t.w.state.filters = {statut: "Annulée"};
  t.w.render();
  assert.equal(t.zone.textContent, "Autre annonce fictive");
});

// ---------------------------------------------------------------------------
// 4. Les autres profils : rien ne change.
// ---------------------------------------------------------------------------

// Attendu ecrit en dur : renderRows ne fait que montrer #empty, avec le texte de
// la page, et ne touche ni a ce texte ni a la zone d'annonce.
for (const [nom, utilisateurs] of Object.entries(AUTRES_PROFILS)) {
  test(`profil ${nom}, liste vide : même affichage qu'avant, texte non réécrit, rien d'annoncé`, async () => {
    // Échoue si le message de l'agence s'applique à un autre profil (test « différent de
    // National », comparaison approximative), ou si #empty est réécrit pour tout le monde.
    const t = await demarrer({utilisateurs});
    assert.equal(t.vide.textContent, FILTRES);
    assert.equal(t.estCache(), false);
    assert.deepEqual(t.vide.ecritures, []);
    assert.deepEqual(t.zone.ecritures, []);
  });

  test(`profil ${nom}, filtre sans résultat : même affichage qu'avant`, async () => {
    // Échoue si un autre profil reçoit le message de l'agence après un filtrage.
    const t = await demarrer({utilisateurs, tables: {Actions: ACTIONS}});
    assert.equal(t.estCache(), true);
    t.w.state.filters = {statut: "Annulée"};
    t.w.render();
    assert.equal(t.vide.textContent, FILTRES);
    assert.equal(t.estCache(), false);
    assert.deepEqual(t.vide.ecritures, []);
    assert.deepEqual(t.zone.ecritures, []);
  });
}

// ---------------------------------------------------------------------------
// 5. Avant la fin du chargement.
// ---------------------------------------------------------------------------

test("agence, appel direct de renderRows avec actionsChargees faux : pas de nouveau message", () => {
  // Échoue si la condition sur state.actionsChargees est retirée, ou si sa valeur de départ est vraie.
  const page = creerPage();
  const w = loadWidget({elements: page.elements, fetchTable: () => new Promise(() => {})});
  w.state.personne = {profil: "FT Agence", agenceId: 2};
  assert.equal(w.state.actionsChargees, false);
  w.renderRows([]);
  assert.equal(page.vide.textContent, FILTRES);
  assert.deepEqual(page.vide.ecritures, []);
  assert.deepEqual(page.zone.ecritures, []);
});

test("agence reconnue mais chargement pas terminé : « Réinitialiser » n'affiche pas le nouveau message", async () => {
  // Échoue si actionsChargees est mis à vrai dès la reconnaissance de la personne, avant que
  // state.actions soit construit.
  const page = creerPage();
  let atteint;
  const enAttente = new Promise((resolve) => { atteint = resolve; });
  const w = loadWidget({
    elements: page.elements,
    // La lecture des choix de colonnes (apres la reconnaissance) ne finit jamais.
    fetchTable: (nom) => {
      if (nom.startsWith("_grist_")) { atteint(); return new Promise(() => {}); }
      return Promise.resolve(nom === "Utilisateurs" ? enColonnes([AGENCE]) : {id: []});
    },
  });
  await enAttente;
  assert.equal(w.state.personne.profil, "FT Agence");
  page.clics.resetBtn();
  assert.equal(page.vide.textContent, FILTRES);
  assert.deepEqual(page.vide.ecritures, []);
  assert.deepEqual(page.zone.ecritures, []);
});

// ---------------------------------------------------------------------------
// 6. Profil pas reconnu.
// ---------------------------------------------------------------------------

const NON_RECONNUES = {
  "table Utilisateurs refusée": "refusee",
  "plusieurs lignes « FT Agence »": [AGENCE, {...AGENCE, id: 2, Email: "autre@exemple.fr"}],
  "profil vide": [ligne("", 2)],
};

for (const [nom, utilisateurs] of Object.entries(NON_RECONNUES)) {
  test(`personne non reconnue (${nom}), liste vide : pas de nouveau message`, async () => {
    // Échoue si l'état « inconnu » est traité comme une agence, ou si le message dépend seulement
    // de la liste vide.
    const t = await demarrer({utilisateurs});
    assert.equal(t.w.state.personne.profil, "inconnu");
    assert.equal(t.vide.textContent, FILTRES);
    assert.equal(t.estCache(), false);
    verifierJamaisEcrit(t);
  });
}

// ---------------------------------------------------------------------------
// 7. Lecture en echec.
// ---------------------------------------------------------------------------

test("agence, table Actions refusée : message des filtres conservé, jamais « aucune action pour votre agence »", async () => {
  // Échoue si state.tablesRefusees n'est pas consulté : on affirmerait à tort qu'il n'y a rien.
  const t = await demarrer({refusees: ["Actions"]});
  assert.ok(t.w.state.tablesRefusees.includes("Actions"));
  assert.equal(t.vide.textContent, FILTRES);
  assert.equal(t.estCache(), false);
  assert.equal(t.zone.textContent, "");
  verifierJamaisEcrit(t);
});

test("agence, une autre table refusée et aucune action : le message de l'agence est bien affiché", async () => {
  // Échoue si n'importe quelle table refusée (et pas seulement Actions) supprime le message.
  const t = await demarrer({refusees: ["Cofinancements"]});
  verifierMessageAgence(t);
});

test("agence, chargement en échec : « Impossible de lire les tables Grist » n'est pas remplacé ensuite", async () => {
  // Échoue si le bloc catch de load() ne remet pas actionsChargees à faux : un affichage suivant
  // remplacerait le message d'erreur par « Aucune action pour votre agence ».
  const page = creerPage();
  let echec;
  const attente = new Promise((resolve) => { echec = resolve; });
  // Le premier dessin des filtres leve une erreur, apres le chargement des tables.
  const filtres = makeElement();
  let pannes = 1;
  Object.defineProperty(filtres, "innerHTML", {
    get: () => "",
    set: () => { if (pannes) { pannes -= 1; throw new Error("panne fictive"); } },
  });
  page.elements.set("filters", filtres);
  const w = loadWidget({
    elements: page.elements,
    console: {log() {}, warn() {}, info() {}, error: () => echec()},
    fetchTable: (nom) => Promise.resolve(nom === "Utilisateurs" ? enColonnes([AGENCE]) : {id: []}),
  });
  await attente;
  assert.equal(w.state.personne.profil, "FT Agence");
  assert.equal(page.vide.textContent, ILLISIBLE);
  assert.equal(page.vide.classList.contains("is-hidden"), false);

  page.clics.resetBtn();
  assert.equal(page.vide.textContent, ILLISIBLE);
  assert.deepEqual(page.zone.ecritures, []);
});

// ---------------------------------------------------------------------------
// 8. Agence sans identifiant d'agence connu.
// ---------------------------------------------------------------------------

for (const [nom, agence] of [["référence vide", 0], ["valeur non numérique", "AGENCE FICTIVE"], ["absente", null]]) {
  test(`agence sans agence connue (${nom}), liste vide : aucun plantage, même message`, async () => {
    // Échoue si le message lit l'agence de la personne sans prévoir qu'elle est inconnue,
    // ou s'il n'est affiché qu'avec une agence connue.
    const t = await demarrer({utilisateurs: [ligne("FT Agence", agence)]});
    assert.equal(t.w.state.personne.agenceId, "inconnu");
    verifierMessageAgence(t);
    assert.deepEqual(t.erreurs, []);
  });
}

// ---------------------------------------------------------------------------
// 9. Le message disparait et revient.
// ---------------------------------------------------------------------------

test("le message disparaît quand une action apparaît, et revient quand la liste redevient vide", async () => {
  // Échoue si la zone d'annonce garde l'ancien message, si #empty n'est pas recaché, ou si le
  // message n'est pas réécrit et réannoncé au retour de la liste vide.
  const t = await demarrer();
  verifierMessageAgence(t);

  t.w.state.actions = t.w.buildActions({...t.w.state.raw, Actions: [{id: 1, Intitule: "Action fictive 1"}]});
  t.w.state.actionsChargees = true;
  t.w.renderRows(t.w.state.actions);
  assert.equal(t.estCache(), true);
  assert.equal(t.vide.textContent, FILTRES);
  assert.equal(t.zone.textContent, "");
  assert.match(t.liste(), /Action fictive 1/);

  t.w.state.actions = [];
  t.w.renderRows([]);
  verifierMessageAgence(t);
  assert.equal(t.liste(), "");
  assert.deepEqual(t.zone.ecritures, [NOUVEAU, "", NOUVEAU]);
});

// ---------------------------------------------------------------------------
// 10. Textes contenant du HTML (le message ne cite aucun nom).
// ---------------------------------------------------------------------------

const PIEGE = "<img src=x onerror=alert(1)> L'équipe \"fictive\" & Cie";

test("agence au nom contenant du HTML, sans action : le message est fixe et ne reprend pas ce nom", async () => {
  // Échoue si le message insère le nom de l'agence, ou est écrit avec innerHTML.
  const t = await demarrer({tables: {Agences: {id: [2], Libelle_agence: [PIEGE]}}});
  verifierMessageAgence(t);
  assert.equal(t.vide.innerHTML, "");
  assert.equal(t.zone.innerHTML, "");
});

test("action et agence au nom contenant du HTML : affichées comme du texte dans la liste", async () => {
  // Échoue si renderRows insère l'intitulé ou le nom de l'agence sans escapeHtml.
  const t = await demarrer({tables: {
    Actions: {id: [1], Intitule: [PIEGE], Agence: [2]},
    Agences: {id: [2], Libelle_agence: [PIEGE]},
  }});
  assert.equal(t.estCache(), true);
  assert.doesNotMatch(t.liste(), /<img/);
  const textes = [...t.liste().matchAll(/<div class="strong">([^<]*)<\/div>/g)].map((m) => decoder(m[1]));
  assert.equal(textes.filter((texte) => texte === PIEGE).length, 2);
});

// ---------------------------------------------------------------------------
// 11. Synthese et export d'une agence sans action.
// ---------------------------------------------------------------------------

test("agence sans action : la synthèse dépliée s'affiche sans erreur, avec 0 action", async () => {
  // Échoue si la synthèse plante sur une liste vide, ou affiche NaN ou undefined.
  const t = await demarrer();
  assert.doesNotThrow(() => t.clics.toggleSummary());
  const synthese = t.elements.get("summary").innerHTML;
  assert.match(synthese, /<strong>0<\/strong><span>actions<\/span>/);
  assert.doesNotMatch(synthese, /NaN|undefined|Infinity/);
  verifierMessageAgence(t);
  assert.deepEqual(t.erreurs, []);
});

test("agence sans action : l'export CSV ne plante pas et ne contient aucune ligne d'action", async () => {
  // Échoue si exportCsv lit la première action sans vérifier qu'elle existe, ou ajoute une
  // ligne (par exemple le message de liste vide) dans le fichier.
  const t = await demarrer();
  const csv = t.exporter();
  assert.equal(csv.length, 1);
  assert.ok(csv[0].startsWith('"Agence";"DD";"DR";'), csv[0]);
  assert.ok(!csv[0].includes(NOUVEAU));
});

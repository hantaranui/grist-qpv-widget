"use strict";

// Sprint E11 : protection de l'export CSV du tableau de bord contre l'interprétation d'une
// cellule comme formule par un tableur (CSV_PREMIERS_CARACTERES_NEUTRALISES et
// protegerCellule, dans exportCsv). Décision E4-26 pour = + - @, étendue à la tabulation,
// au retour chariot et au saut de ligne.
//
// protegerCellule est définie à l'intérieur de exportCsv : on la vérifie uniquement par le
// FICHIER fabriqué. Les données passent par le vrai chemin du widget (tables, load,
// buildActions, filteredActions, exportCsv). Tout est fictif.

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {loadWidget} = require("./helpers/widget.js");

const BOM = "﻿";
const CARACTERES = ["=", "+", "-", "@", "\t", "\r", "\n"];
const NOMS = {"=": "signe =", "+": "signe +", "-": "signe -", "@": "arobase", "\t": "tabulation", "\r": "retour chariot", "\n": "saut de ligne"};

const ENTETE = [
  "Agence", "DD", "DR", "MEE", "Club", "Fédération", "Action", "Dispositif", "Participants", "Public",
  "Ville", "Statut", "Date", "Budget", "Montant cofinancé", "Financeurs", "Raison du refus",
];

// Colonnes de l'export dont la valeur est un texte venu des données. « Date » est aussi un
// texte, mais il est fabriqué par formatDate : les données ne choisissent pas son premier
// caractère. « Statut » est testé à part (la raison du refus impose le statut « Non retenue »).
const COLONNES_TEXTE = ["Agence", "DD", "DR", "MEE", "Club", "Fédération", "Action", "Dispositif", "Public", "Ville", "Financeurs", "Raison du refus"];

// ---------------------------------------------------------------------------
// Lecteur de CSV : séparateur « ; », fin de ligne « \n », toutes les cellules entre
// guillemets, guillemet doublé dans une cellule. Les « ; », « \r », « \n » placés entre
// guillemets font partie de la cellule. Tout autre format lève une erreur.
// ---------------------------------------------------------------------------
function lireCsv(texte) {
  const lignes = [[]];
  let i = 0;
  for (;;) {
    assert.equal(texte[i], '"', `cellule sans guillemet ouvrant à la position ${i}`);
    i += 1;
    let cellule = "";
    for (;;) {
      assert.ok(i < texte.length, "guillemet fermant manquant");
      if (texte[i] !== '"') { cellule += texte[i]; i += 1; continue; }
      if (texte[i + 1] === '"') { cellule += '"'; i += 2; continue; }
      i += 1;
      break;
    }
    lignes[lignes.length - 1].push(cellule);
    if (i === texte.length) return lignes;
    assert.ok(texte[i] === ";" || texte[i] === "\n", `séparateur inattendu à la position ${i}`);
    if (texte[i] === "\n") lignes.push([]);
    i += 1;
  }
}

// ---------------------------------------------------------------------------
// Données fictives
// ---------------------------------------------------------------------------

// Chaque action a ses propres lignes de référence (agence, DD, club, etc.) : une valeur
// donnée à une action n'apparaît que sur sa ligne. Les colonnes non précisées sont vides.
function tables(actions) {
  const ids = actions.map((_, i) => i + 1);
  const col = (cle, defaut = "") => actions.map((a) => (a[cle] === undefined ? defaut : a[cle]));
  return {
    Actions: {
      id: ids,
      Agence: ids, DD: ids, DR: ids, Club: ids, Federation: ids, Dispositif: ids,
      Code_MEE: col("mee"),
      Intitule: col("action"),
      Jauge: col("participants", 0),
      Public: col("public", null),
      Ville: col("ville"),
      Lieu: col("lieu"),
      Commentaire: col("commentaire"),
      Periode_approx: col("periode"),
      Statut: col("statut"),
      Date: col("date", null),
      Budget: col("budget", 0),
      Raison_du_refus: col("raison"),
    },
    Agences: {id: ids, Libelle_agence: col("agence")},
    DD: {id: ids, Nom: col("dd")},
    DR: {id: ids, Nom: col("dr")},
    Structures: {id: ids, Nom: col("club")},
    Federations: {id: ids, Nom: col("federation")},
    Dispositifs: {id: ids, Dispositif: col("dispositif")},
    Cofinancements: {
      id: ids,
      // Une ligne sans financeur ni montant est rattachée à aucune action (Action = 0).
      Action: actions.map((a, i) => (a.financeur !== undefined || a.montant !== undefined ? i + 1 : 0)),
      Financement: ids,
      Montant: col("montant", 0),
    },
    // Nom_complet vide : le libellé affiché est alors Financeurs.Nom, pris tel quel.
    Financements: {id: ids, Nom_complet: ids.map(() => ""), Financeur: ids},
    Financeurs: {id: ids, Nom: col("financeur")},
  };
}

// Lance un export complet et renvoie le fichier, son type, son nom et sa lecture.
async function exporter(actions, {profil = "FT National", agence = 0} = {}) {
  const donnees = tables(actions);
  donnees.Utilisateurs = {id: [1], Email: ["compte1@exemple.fr"], Profil: [profil], Agence: [agence]};
  const w = loadWidget({fetchTable: (nom) => Promise.resolve(donnees[nom] || {id: []})});
  for (let tour = 0; !w.state.actionsChargees; tour += 1) {
    assert.ok(tour < 1000, "le widget n'a jamais fini de charger");
    await new Promise((resolve) => setImmediate(resolve));
  }

  let contenu = null;
  let type = null;
  w.globalThis.Blob = class { constructor(parties, options) { contenu = parties.join(""); type = options.type; } };
  w.globalThis.URL = {createObjectURL: () => "blob:fictif", revokeObjectURL() {}};
  const lien = {click() {}};
  w.document.createElement = () => lien;

  w.exportCsv(w.filteredActions());
  assert.notEqual(contenu, null, "un fichier doit avoir été fabriqué");
  assert.ok(contenu.startsWith(BOM), "le fichier commence par la marque UTF-8 (BOM)");

  const [entete, ...lignes] = lireCsv(contenu.slice(1));
  assert.deepEqual(entete, ENTETE, "en-tête");
  assert.equal(lignes.length, actions.length, "une ligne logique par action");
  lignes.forEach((ligne, i) => assert.equal(ligne.length, ENTETE.length, `ligne ${i + 1} : nombre de colonnes`));

  return {
    contenu, type, nom: lien.download, profil: w.state.personne.profil,
    // Une ligne sous forme {nom de colonne: valeur}.
    lignes: lignes.map((ligne) => Object.fromEntries(ENTETE.map((nom, i) => [nom, ligne[i]]))),
  };
}

// Une action dont toutes les colonnes texte (hors Statut) ont la valeur donnée par « valeur ».
function actionPartout(valeur) {
  return {
    agence: valeur("Agence"), dd: valeur("DD"), dr: valeur("DR"), mee: valeur("MEE"),
    club: valeur("Club"), federation: valeur("Fédération"), action: valeur("Action"),
    dispositif: valeur("Dispositif"), public: ["L", valeur("Public")], ville: valeur("Ville"),
    financeur: valeur("Financeurs"), montant: 100,
    statut: "Non retenue", raison: valeur("Raison du refus"),
  };
}

// La cellule « Financeurs » ajoute « : montant » après le libellé du financeur.
const attendu = (colonne, valeur) => (colonne === "Financeurs" ? `${valeur}: 100` : valeur);

// ---------------------------------------------------------------------------
// 1, 2 et 5. Chacun des sept caractères, dans toutes les colonnes texte
// ---------------------------------------------------------------------------

for (const c of CARACTERES) {
  test(`export CSV : un texte qui commence par ${NOMS[c]} reçoit une apostrophe dans toutes les colonnes texte`, async () => {
    // Échoue si ce caractère est retiré de la liste, si une colonne échappe à la protection,
    // si la valeur est coupée ou nettoyée (trim), ou si la cellule casse la ligne du fichier.
    // La deuxième action, ordinaire, vérifie que la ligne suivante n'est pas décalée.
    const valeur = (colonne) => `${c}texte ${colonne}`;
    const {lignes} = await exporter([actionPartout(valeur), {action: "Action suivante"}]);
    for (const colonne of COLONNES_TEXTE) {
      assert.equal(lignes[0][colonne], `'${attendu(colonne, valeur(colonne))}`, colonne);
    }
    assert.equal(lignes[1].Action, "Action suivante");
  });

  test(`export CSV : un statut qui commence par ${NOMS[c]} reçoit une apostrophe`, async () => {
    // Échoue si la colonne Statut échappe à la protection.
    const {lignes} = await exporter([{statut: `${c}statut`}]);
    assert.equal(lignes[0].Statut, `'${c}statut`);
  });
}

test("export CSV : une cellule réduite à un seul caractère dangereux reçoit une apostrophe", async () => {
  // Échoue si la protection exige au moins deux caractères, ou ignore un texte « blanc ».
  const {lignes} = await exporter(CARACTERES.map((c) => ({ville: c})));
  assert.deepEqual(lignes.map((l) => l.Ville), CARACTERES.map((c) => `'${c}`));
});

test("export CSV : retour chariot suivi d'un saut de ligne, guillemets et point-virgule restent dans une seule cellule", async () => {
  // Échoue si les guillemets ne sont plus doublés, si les cellules ne sont plus entre
  // guillemets, ou si les retours à la ligne sont retirés ou remplacés.
  const valeur = '\r\n=a;"b"\nc';
  const {contenu, lignes} = await exporter([{ville: valeur, action: "Action fictive"}]);
  assert.equal(lignes[0].Ville, `'${valeur}`);
  assert.equal(lignes[0].Action, "Action fictive");
  assert.ok(contenu.includes('"\'\r\n=a;""b""\nc"'), "écriture exacte dans le fichier");
});

// ---------------------------------------------------------------------------
// 3. Autre premier caractère : aucune apostrophe
// ---------------------------------------------------------------------------

const PREMIERS_AUTRES = {"une lettre": "a", "un chiffre": "7", "une espace": " ", "un guillemet": '"'};

for (const [nom, premier] of Object.entries(PREMIERS_AUTRES)) {
  test(`export CSV : un texte qui commence par ${nom} reste identique, même avec tabulation, retours à la ligne et = + - @ plus loin`, async () => {
    // Échoue si la protection cherche le caractère n'importe où dans le texte, nettoie le
    // début (trim) avant de regarder, ou modifie les caractères situés plus loin.
    const valeur = (colonne) => `${premier}${colonne}\tx\ry\nz =+-@`;
    const {lignes} = await exporter([actionPartout(valeur), {statut: valeur("Statut")}]);
    for (const colonne of COLONNES_TEXTE) {
      assert.equal(lignes[0][colonne], attendu(colonne, valeur(colonne)), colonne);
    }
    assert.equal(lignes[1].Statut, valeur("Statut"));
  });
}

test("export CSV : un texte qui commence déjà par une apostrophe n'en reçoit pas une seconde", async () => {
  // Échoue si l'apostrophe est ajoutée à toutes les cellules texte.
  const {lignes} = await exporter([{ville: "'=déjà protégé"}]);
  assert.equal(lignes[0].Ville, "'=déjà protégé");
});

// ---------------------------------------------------------------------------
// 4. Nombres, dates, cellules vides
// ---------------------------------------------------------------------------

test("export CSV : les nombres négatifs (participants, budget, montant cofinancé) restent des nombres sans apostrophe", async () => {
  // Échoue si la protection convertit les nombres en texte avant de regarder le premier
  // caractère (le « - » d'un nombre négatif serait alors préfixé).
  const {lignes} = await exporter([{participants: -3, budget: -500.4, financeur: "Financeur fictif", montant: -200}]);
  assert.equal(lignes[0].Participants, "-3");
  assert.equal(lignes[0].Budget, "-500");
  assert.equal(lignes[0]["Montant cofinancé"], "-200");
  assert.equal(lignes[0].Financeurs, "Financeur fictif: -200");
});

test("export CSV : une date sort au format JJ/MM/AAAA sans apostrophe", async () => {
  // Échoue si la date change de format ou reçoit une apostrophe.
  const {lignes} = await exporter([{date: Date.UTC(2026, 2, 15, 12) / 1000}]);
  assert.equal(lignes[0].Date, "15/03/2026");
});

test("export CSV : les valeurs absentes donnent des cases vides, et 0 pour les trois colonnes de nombres", async () => {
  // Échoue si une case vide reçoit une apostrophe, « null », « undefined » ou un tiret.
  const {lignes} = await exporter([{}]);
  const zeros = ["Participants", "Budget", "Montant cofinancé"];
  for (const colonne of ENTETE) {
    assert.equal(lignes[0][colonne], zeros.includes(colonne) ? "0" : "", colonne);
  }
});

// ---------------------------------------------------------------------------
// 6. Format du fichier inchangé
// ---------------------------------------------------------------------------

test("export CSV : le fichier complet garde les mêmes colonnes, ordre, séparateur, guillemets, encodage et nom", async () => {
  // Échoue si une colonne est ajoutée, retirée ou déplacée (par exemple Lieu, Commentaire ou
  // Période), si le séparateur, les guillemets, la fin de ligne, le BOM, le type UTF-8 ou
  // le nom du fichier changent.
  const fichier = await exporter([{
    agence: "AGENCE A", dd: "DD Alpha", dr: "Region Nord", mee: "012345", club: "Club Un",
    federation: "Fed Un", action: 'Tournoi "test" ; fictif', dispositif: "Dispositif Un",
    participants: 12, public: ["L", "Jeunes", "Adultes"], ville: "Villefictive", statut: "Planifiée",
    date: Date.UTC(2026, 2, 15, 12) / 1000, budget: 1000.6, financeur: "Financeur fictif", montant: 500,
    lieu: "Lieu non exporté", commentaire: "Commentaire non exporté", periode: "Période non exportée",
  }]);
  const ligne = (cellules) => cellules.map((cellule) => `"${cellule}"`).join(";");
  assert.equal(fichier.contenu, BOM + [
    ligne(ENTETE),
    ligne([
      "AGENCE A", "DD Alpha", "Region Nord", "012345", "Club Un", "Fed Un", 'Tournoi ""test"" ; fictif',
      "Dispositif Un", "12", "Jeunes, Adultes", "Villefictive", "Planifiée", "15/03/2026", "1001", "500",
      "Financeur fictif: 500", "",
    ]),
  ].join("\n"));
  assert.equal(fichier.type, "text/csv;charset=utf-8");
  assert.equal(fichier.nom, "actions-insertion-sport.csv");
});

// ---------------------------------------------------------------------------
// 7. Même protection quel que soit le profil
// ---------------------------------------------------------------------------

test("export CSV : agence, National, Régional et Départemental obtiennent le même fichier protégé", async () => {
  // Échoue si la protection (ou le format) dépend du profil de la personne connectée.
  // Les règles d'accès de Grist ne sont pas simulées : chaque profil reçoit les mêmes lignes.
  const actions = CARACTERES.map((c) => ({action: `${c}action`, ville: `${c}ville`}));
  const profils = [["FT Agence", 1], ["FT National", 0], ["FT Régional", 0], ["FT Départemental", 0]];
  const fichiers = [];
  for (const [profil, agence] of profils) {
    const fichier = await exporter(actions, {profil, agence});
    assert.equal(fichier.profil, profil, "le profil est bien reconnu");
    assert.deepEqual(fichier.lignes.map((l) => l.Action), CARACTERES.map((c) => `'${c}action`), profil);
    assert.deepEqual(fichier.lignes.map((l) => l.Ville), CARACTERES.map((c) => `'${c}ville`), profil);
    fichiers.push(fichier.contenu);
  }
  fichiers.forEach((contenu, i) => assert.equal(contenu, fichiers[0], profils[i][0]));
});

// ---------------------------------------------------------------------------
// 8. La liste des caractères
// ---------------------------------------------------------------------------

test("CSV_PREMIERS_CARACTERES_NEUTRALISES contient exactement les sept caractères, sans doublon ni espace", () => {
  // Échoue si un caractère est retiré, ajouté (une espace par exemple) ou écrit deux fois.
  const w = loadWidget();
  const liste = [...vm.runInContext("CSV_PREMIERS_CARACTERES_NEUTRALISES", w.globalThis)];
  assert.equal(liste.length, 7);
  assert.equal(new Set(liste).size, 7, "aucun doublon");
  assert.deepEqual([...liste].sort(), [...CARACTERES].sort());
});

// ---------------------------------------------------------------------------
// 9. Limites connues (comportement ACTUEL, pas un comportement souhaité)
// ---------------------------------------------------------------------------

test("limite connue : une espace puis « = » n'est pas neutralisée", async () => {
  // Comportement connu, hors périmètre de cette tâche. Ce test décrit l'existant : il ne dit
  // pas que ce texte est sans risque dans tous les tableurs. Échoue si la règle change
  // (par exemple trim avant de regarder) ; il faudra alors mettre ce test à jour.
  const {lignes} = await exporter([{ville: " =1+1"}]);
  assert.equal(lignes[0].Ville, " =1+1");
});

test("limite connue : un signe égal « pleine largeur » (U+FF1D) n'est pas neutralisé", async () => {
  // Comportement connu, hors périmètre de cette tâche (même remarque que ci-dessus).
  // Échoue si la liste s'étend à ce caractère ; il faudra alors mettre ce test à jour.
  const {lignes} = await exporter([{ville: "＝1+1"}]);
  assert.equal(lignes[0].Ville, "＝1+1");
});

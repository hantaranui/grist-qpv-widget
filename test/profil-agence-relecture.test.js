"use strict";

// Sprint E11, profil « FT Agence » : quelle personne retenir quand la table
// Utilisateurs est relue (personneApresLecture et son appel dans load()).
//
// Les parcours chargent le widget une premiere fois, changent ce que la fausse
// API Grist rend pour Utilisateurs, puis rappellent le vrai load().
//
// Toutes les donnees sont fictives (adresses en exemple.fr).

const test = require("node:test");
const assert = require("node:assert/strict");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const AGENCE = "FT Agence";
const INCONNUE = {profil: "inconnu", agenceId: "inconnu"};
const EMAIL = "compte.un@exemple.fr";
const AUTRE_EMAIL = "compte.deux@exemple.fr";

// Resultats deja retenus par un chargement precedent.
const PRECEDENTS = {
  "une agence avec son identifiant": {profil: AGENCE, agenceId: 5},
  "une agence sans identifiant": {profil: AGENCE, agenceId: "inconnu"},
  "FT National": {profil: "FT National", agenceId: "inconnu"},
  "FT Régional": {profil: "FT Régional", agenceId: "inconnu"},
  "FT Départemental": {profil: "FT Départemental", agenceId: "inconnu"},
};
const PRECEDENT_AGENCE = PRECEDENTS["une agence avec son identifiant"];

// Les objets du bac a sable n'ont pas le prototype de l'hote.
const plain = (value) => JSON.parse(JSON.stringify(value));

function ligne(champs = {}) {
  return {id: 1, Email: EMAIL, Profil: AGENCE, Agence: 5, ...champs};
}

function sans(colonne, champs = {}) {
  const resultat = ligne(champs);
  delete resultat[colonne];
  return resultat;
}

// Lignes -> format colonnes rendu par grist.docApi.fetchTable.
function enColonnes(lignes) {
  const noms = new Set(["id"]);
  lignes.forEach((l) => Object.keys(l).forEach((nom) => noms.add(nom)));
  return Object.fromEntries([...noms].map((nom) => [nom, lignes.map((l) => l[nom])]));
}

// Minuit heure locale du 15 mars 2026, en secondes : ce que la fiche envoie.
const MINUIT_15_MARS = new Date(2026, 2, 15).getTime() / 1000;

const TABLES_FICTIVES = {
  Actions: [{
    id: 41,
    Intitule: "Action fictive",
    Dispositif: 3,
    Jauge: 12,
    Format: "Journée",
    Ville: "Ville-Exemple",
    Lieu: "Gymnase fictif",
    Commentaire: "Commentaire fictif",
    Public: ["L"],
    Agence: 5,
    DR: 1,
    DD: 1,
    Statut: "Planifiée",
    Date: new Date(2026, 2, 15, 12).getTime() / 1000,
    Periode_approx: "",
    Budget: 1000,
    Ouvert_au_financement: true,
    Club: 7,
    Corbeille: false,
  }],
  Cofinancements: [{id: 101, Action: 41, Financement: 11, Montant: 300, Statut_Versement: "Versé"}],
  Agences: [{id: 5, Libelle_agence: "AGENCE FICTIVE 1"}, {id: 6, Libelle_agence: "AGENCE FICTIVE 2"}],
  DR: [{id: 1, Nom: "Region Fictive"}],
  DD: [{id: 1, Nom: "DD Fictive"}],
  Dispositifs: [{id: 3, Dispositif: "Dispositif Un"}],
  Structures: [{id: 7, Nom: "Club Exemple"}],
  Financements: [{id: 11, Nom_complet: "Financement fictif A"}],
};

// ---------------------------------------------------------------------------
// Chargement du widget.
// ---------------------------------------------------------------------------

// utilisateurs : tableau de lignes, ou "refusee" (fetchTable rejette : refus,
// table introuvable ou erreur reseau suivent le meme chemin dans load()).
async function demarrer(utilisateurs = []) {
  let courant = utilisateurs;
  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  const filtres = makeElement();
  let html = "";
  Object.defineProperty(filtres, "innerHTML", {
    get: () => html,
    set: (valeur) => { html = valeur; premierAffichage(); },
  });
  const elements = new Map([["filters", filtres]]);

  const w = loadWidget({
    elements,
    fetchTable: (nom) => {
      if (nom === "Utilisateurs") {
        return courant === "refusee"
          ? Promise.reject(new Error("table refusée (fictif)"))
          : Promise.resolve(enColonnes(courant));
      }
      return Promise.resolve(enColonnes(TABLES_FICTIVES[nom] || []));
    },
  });

  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché ses filtres")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  return {
    w,
    personne: () => plain(w.state.personne),
    // Nouveau chargement avec un autre contenu de Utilisateurs. Les ecrans sont
    // effaces avant : ce qu'on lit ensuite vient forcement de ce chargement.
    recharger: async (suivant) => {
      courant = suivant;
      filtres.innerHTML = "";
      w.document.getElementById("rows").innerHTML = "";
      await w.load();
      assert.notEqual(html, "", "le rechargement a réaffiché les filtres");
    },
    // Change la reponse de Grist sans recharger (le widget rechargera lui-meme).
    preparer: (suivant) => { courant = suivant; },
    liste: () => ({filtres: html, lignes: w.document.getElementById("rows").innerHTML}),
  };
}

// Ouvre la fiche de l'action 41 et rend son HTML.
function ouvrirFiche(t) {
  t.w.state.view = "edit";
  t.w.state.editingId = 41;
  t.w.renderEdit();
  return t.w.document.getElementById("editView").innerHTML;
}

const FILTRES_GEO = /id="filter-(dr|dd-label|agency-label)"/g;

function ecransAgence(t, nomAgence = "AGENCE FICTIVE 1") {
  assert.deepEqual(t.liste().filtres.match(FILTRES_GEO), null, "filtres DR, DD et Agence absents");
  const fiche = ouvrirFiche(t);
  assert.doesNotMatch(fiche, /id="deleteAction"/);
  assert.doesNotMatch(fiche, /id="editAgency"/);
  assert.ok(fiche.includes(`<strong>Agence :</strong> <span>${nomAgence}</span>`), "agence écrite en texte");
  assert.match(fiche, /class="finance-lecture"/);
  assert.doesNotMatch(fiche, /id="editBudget"|id="editOpenToFunding"|id="addFinance"|class="finance-row"/);
}

function ecransNonAgence(t) {
  assert.equal((t.liste().filtres.match(FILTRES_GEO) || []).length, 3, "filtres DR, DD et Agence présents");
  const fiche = ouvrirFiche(t);
  for (const id of ["deleteAction", "editAgency", "editBudget", "editOpenToFunding", "addFinance"]) {
    assert.ok(fiche.includes(`id="${id}"`), `${id} présent dans la fiche`);
  }
  assert.doesNotMatch(fiche, /class="finance-lecture"/);
  assert.doesNotMatch(fiche, /<strong>Agence :<\/strong>/);
}

// La fonction pure. demarrer() evite que load() tourne encore a la fin du test.
async function fonction() {
  const {w} = await demarrer();
  return {
    w,
    apres: (precedente, lignes, enEchec) => plain(w.personneApresLecture(precedente, lignes, enEchec)),
  };
}

// ---------------------------------------------------------------------------
// 1. Echec de lecture avec un profil deja reconnu.
// ---------------------------------------------------------------------------

for (const [nom, precedent] of Object.entries(PRECEDENTS)) {
  test(`échec de lecture après ${nom} : le profil et l'identifiant d'agence sont gardés`, async () => {
    // Échoue si l'échec rend « inconnu », ou si l'identifiant d'agence est perdu ou remplacé.
    const {apres} = await fonction();
    assert.deepEqual(apres({...precedent}, [], true), precedent);
  });
}

test("échec signalé avec des lignes qui désignent quelqu'un d'autre : elles ne sont pas prises en compte", async () => {
  // Échoue si lectureEnEchec est ignoré quand des lignes sont présentes.
  const {apres} = await fonction();
  const lignes = [ligne({Profil: "FT National", Agence: 0})];
  assert.deepEqual(apres({...PRECEDENT_AGENCE}, lignes, true), PRECEDENT_AGENCE);
});

// ---------------------------------------------------------------------------
// 2. Echec de lecture sans profil precedent.
// ---------------------------------------------------------------------------

test("échec de lecture sans profil précédent : profil et agence inconnus", async () => {
  // Échoue si un profil est inventé ou si la fonction lève une erreur sans lignes.
  const {apres} = await fonction();
  assert.deepEqual(apres({...INCONNUE}, [], true), INCONNUE);
});

test("précédent « inconnu » avec un identifiant d'agence resté : l'identifiant n'est pas gardé", async () => {
  // Échoue si l'ancien résultat est recopié alors que son profil est « inconnu ».
  const {apres} = await fonction();
  assert.deepEqual(apres({profil: "inconnu", agenceId: 5}, [], true), INCONNUE);
});

test("premier chargement avec la table refusée : profil et agence inconnus", async () => {
  // Échoue si load() part d'un autre état que « inconnu » ou si le refus rend un profil.
  const t = await demarrer("refusee");
  assert.deepEqual(t.personne(), INCONNUE);
  await t.recharger("refusee");
  assert.deepEqual(t.personne(), INCONNUE);
});

// ---------------------------------------------------------------------------
// 3. Lecture reussie : le nouveau resultat remplace l'ancien.
// ---------------------------------------------------------------------------

const LECTURES_REUSSIES = {
  "un autre profil": {
    lignes: [ligne({Profil: "FT National", Agence: 0})],
    attendu: {profil: "FT National", agenceId: "inconnu"},
  },
  "une autre agence": {lignes: [ligne({Agence: 6})], attendu: {profil: AGENCE, agenceId: 6}},
  "la même agence sans identifiant": {lignes: [ligne({Agence: 0})], attendu: {profil: AGENCE, agenceId: "inconnu"}},
  "une table sans ligne": {lignes: [], attendu: INCONNUE},
  "zéro ligne avec un e-mail lisible": {lignes: [ligne({Email: ""}), ligne({Email: "CENSURE"})], attendu: INCONNUE},
  "plusieurs lignes avec un e-mail lisible": {lignes: [ligne(), ligne({Email: AUTRE_EMAIL})], attendu: INCONNUE},
  "un profil vide": {lignes: [ligne({Profil: ""})], attendu: INCONNUE},
  "un profil nul": {lignes: [ligne({Profil: null})], attendu: INCONNUE},
  "un profil qui est un nombre": {lignes: [ligne({Profil: 3})], attendu: INCONNUE},
  "un profil qui est une liste": {lignes: [ligne({Profil: ["L", AGENCE]})], attendu: INCONNUE},
};

for (const [nom, {lignes, attendu}] of Object.entries(LECTURES_REUSSIES)) {
  test(`lecture réussie avec ${nom} : le nouveau résultat remplace l'ancien`, async () => {
    // Échoue si l'ancien profil est gardé alors que la table a été lue (par exemple si
    // « résultat inconnu » ou « table sans ligne » est confondu avec un échec).
    const {apres} = await fonction();
    assert.deepEqual(apres({...PRECEDENT_AGENCE}, lignes, false), attendu);
  });
}

// ---------------------------------------------------------------------------
// 4. Colonne absente = echec de lecture.
// ---------------------------------------------------------------------------

for (const colonne of ["Email", "Profil", "Agence"]) {
  test(`colonne ${colonne} absente : c'est un échec, le dernier profil est gardé`, async () => {
    // Échoue si cette colonne est retirée de la liste des colonnes contrôlées.
    const {apres} = await fonction();
    assert.deepEqual(apres({...PRECEDENT_AGENCE}, [sans(colonne)], false), PRECEDENT_AGENCE);
  });

  test(`colonne ${colonne} absente d'une seule ligne sur deux : c'est aussi un échec`, async () => {
    // Échoue si seule la première ligne est contrôlée, ou si .some est remplacé par .every.
    const {apres} = await fonction();
    const lignes = [ligne({Profil: "FT National", Agence: 0}), sans(colonne, {Email: ""})];
    assert.deepEqual(apres({...PRECEDENT_AGENCE}, lignes, false), PRECEDENT_AGENCE);
  });

  test(`colonne ${colonne} absente sans profil précédent : profil et agence inconnus`, async () => {
    // Échoue si une table incomplète donne un profil au premier chargement.
    const {apres} = await fonction();
    assert.deepEqual(apres({...INCONNUE}, [sans(colonne)], false), INCONNUE);
  });

  test(`colonne ${colonne} disparue au second chargement : le profil d'agence est gardé`, async () => {
    // Échoue si load() ne passe pas les lignes lues à la fonction, ou les vide avant l'appel.
    const t = await demarrer([ligne()]);
    await t.recharger([sans(colonne)]);
    assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
  });
}

test("colonne présente mais cellule vide : ce n'est pas un échec, le résultat devient inconnu", async () => {
  // Échoue si la présence de la colonne est testée sur la valeur (!ligne[colonne]) au lieu du nom.
  const {apres} = await fonction();
  assert.deepEqual(apres({...PRECEDENT_AGENCE}, [ligne({Email: undefined})], false), INCONNUE);
});

// ---------------------------------------------------------------------------
// 5. Ce que la fonction rend, et ce qu'elle ne touche pas.
// ---------------------------------------------------------------------------

test("échec : le résultat ne contient que profil et agenceId, même si l'ancien portait d'autres informations", async () => {
  // Échoue si l'ancien objet est rendu tel quel ou recopié en entier ({...precedente}).
  const {w} = await fonction();
  const precedent = {...PRECEDENT_AGENCE, email: EMAIL, lignes: [ligne()]};
  const resultat = w.personneApresLecture(precedent, [], true);
  assert.deepEqual(Object.keys(resultat).sort(), ["agenceId", "profil"]);
  assert.notEqual(resultat, precedent, "un nouvel objet");
});

test("lecture réussie : le résultat ne contient que profil et agenceId, sans e-mail ni lignes", async () => {
  // Échoue si la ligne de Utilisateurs ou l'e-mail est ajouté au résultat.
  const {apres} = await fonction();
  const resultat = apres({...INCONNUE}, [ligne({Nom: "Nom-Temoin-Fictif"})], false);
  assert.deepEqual(Object.keys(resultat).sort(), ["agenceId", "profil"]);
  assert.doesNotMatch(JSON.stringify(resultat), /exemple\.fr|Nom-Temoin/);
});

test("la fonction ne modifie ni l'ancien résultat ni les lignes reçues", async () => {
  // Échoue si precedente ou lignes sont écrites (vidées, complétées, e-mail effacé...).
  const {w} = await fonction();
  const cas = [
    [{...PRECEDENT_AGENCE, temoin: "gardé"}, [ligne()], true],
    [{...PRECEDENT_AGENCE, temoin: "gardé"}, [sans("Agence")], false],
    [{...PRECEDENT_AGENCE, temoin: "gardé"}, [ligne({Profil: "FT National", Agence: 0}), ligne({Email: ""})], false],
  ];
  for (const [precedent, lignes, enEchec] of cas) {
    const avant = JSON.stringify([precedent, lignes]);
    w.personneApresLecture(precedent, lignes, enEchec);
    assert.equal(JSON.stringify([precedent, lignes]), avant);
  }
});

test("la fonction ne lit pas state : seul l'argument « precedente » compte", async () => {
  // Échoue si la fonction lit state.personne (ou une autre partie de state) au lieu de ses arguments.
  const {w, apres} = await fonction();
  for (const cle of Object.keys(w.state)) {
    Object.defineProperty(w.state, cle, {
      configurable: true,
      get() { throw new Error(`state.${cle} a été lu`); },
    });
  }
  assert.deepEqual(apres({...PRECEDENT_AGENCE}, [], true), PRECEDENT_AGENCE);
  assert.deepEqual(apres({...INCONNUE}, [], true), INCONNUE);
  assert.deepEqual(apres({...INCONNUE}, [ligne({Agence: 6})], false), {profil: AGENCE, agenceId: 6});
});

// ---------------------------------------------------------------------------
// 6. Un « inconnu » lu pour de bon fait oublier l'ancien profil.
// ---------------------------------------------------------------------------

test("lecture réussie « inconnu » puis échec : le résultat reste inconnu", async () => {
  // Échoue si un « dernier profil reconnu » est mémorisé ailleurs que dans le résultat précédent.
  const {w} = await fonction();
  const apresVide = w.personneApresLecture({...PRECEDENT_AGENCE}, [], false);
  assert.deepEqual(plain(w.personneApresLecture(apresVide, [], true)), INCONNUE);
});

test("trois chargements (agence, table sans ligne, refus) : l'ancienne agence ne revient pas", async () => {
  // Échoue si load() garde une copie de l'ancien profil à côté de state.personne.
  const t = await demarrer([ligne()]);
  assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
  await t.recharger([]);
  assert.deepEqual(t.personne(), INCONNUE);
  await t.recharger("refusee");
  assert.deepEqual(t.personne(), INCONNUE);
  ecransNonAgence(t);
});

// ---------------------------------------------------------------------------
// 7. Parcours a deux chargements : les ecrans.
// ---------------------------------------------------------------------------

test("agence puis table refusée : filtres masqués, fiche d'agence et même agence qu'avant", async () => {
  // Échoue si load() n'indique pas le refus à la fonction (3e argument), ou remet
  // state.personne à « inconnu » avant de l'appeler : l'écran complet réapparaîtrait.
  const t = await demarrer([ligne()]);
  ecransAgence(t);
  t.w.state.view = "dashboard";
  await t.recharger("refusee");
  assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
  assert.deepEqual(plain(t.w.state.tablesRefusees), ["Utilisateurs"]);
  assert.deepEqual(plain(t.w.state.raw.Utilisateurs), []);
  ecransAgence(t);
  // L'identifiant gardé sert toujours : la fenêtre d'ajout nomme la même agence.
  assert.ok(t.w.addActionAgenceHtml().includes("AGENCE FICTIVE 1"));
});

test("agence puis lecture réussie « FT National » : l'écran complet s'affiche", async () => {
  // Échoue si le profil d'agence est gardé après une lecture réussie.
  const t = await demarrer([ligne()]);
  t.w.state.view = "dashboard";
  await t.recharger([ligne({Profil: "FT National", Agence: 0})]);
  assert.deepEqual(t.personne(), {profil: "FT National", agenceId: "inconnu"});
  ecransNonAgence(t);
});

test("agence puis lecture réussie d'une autre agence : la nouvelle agence est utilisée", async () => {
  // Échoue si l'ancien identifiant d'agence est conservé.
  const t = await demarrer([ligne()]);
  await t.recharger([ligne({Agence: 6})]);
  assert.deepEqual(t.personne(), {profil: AGENCE, agenceId: 6});
  assert.ok(t.w.addActionAgenceHtml().includes("AGENCE FICTIVE 2"));
});

test("table refusée au premier chargement puis lue : les écrans d'agence apparaissent", async () => {
  // Échoue si un premier « inconnu » empêche de reconnaître la personne ensuite.
  const t = await demarrer("refusee");
  await t.recharger([ligne()]);
  assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
  ecransAgence(t);
});

// ---------------------------------------------------------------------------
// 8. Non-regression pour les autres profils.
// ---------------------------------------------------------------------------

const AUTRES = {
  "FT National": [ligne({Profil: "FT National", Agence: 0})],
  "FT Régional": [ligne({Profil: "FT Régional", Agence: 0})],
  "FT Départemental": [ligne({Profil: "FT Départemental", Agence: 0})],
  "inconnu (plusieurs lignes)": [ligne(), ligne({Email: AUTRE_EMAIL})],
};

for (const [nom, lignes] of Object.entries(AUTRES)) {
  const attendu = nom.startsWith("inconnu") ? INCONNUE : {profil: nom, agenceId: "inconnu"};

  test(`${nom} : même profil et mêmes écrans après une relecture réussie puis une relecture refusée`, async () => {
    // Échoue si un rechargement change le profil, les filtres, la liste ou la fiche.
    const t = await demarrer(lignes);
    assert.deepEqual(t.personne(), attendu);
    const premiers = t.liste();
    ecransNonAgence(t);
    for (const suivant of [lignes, "refusee"]) {
      t.w.state.view = "dashboard";
      await t.recharger(suivant);
      assert.deepEqual(t.personne(), attendu);
      assert.deepEqual(t.liste(), premiers);
      ecransNonAgence(t);
    }
  });
}

// ---------------------------------------------------------------------------
// 9. Enregistrement d'une fiche apres un echec de lecture.
// ---------------------------------------------------------------------------

// Remplace la page par des champs fictifs. Les elements que seule la fiche complete
// contient ne sont rendus que s'ils sont dans le HTML ecrit par renderEdit : si le
// profil d'agence etait perdu, leurs valeurs seraient lues et envoyees.
function remplirFiche(t) {
  const {w} = t;
  const html = ouvrirFiche(t);
  const origine = w.document.getElementById;
  const valeurs = {
    editTitle: "Action fictive",
    editDispositif: "3",
    editParticipants: "12",
    editFormat: "Journée",
    editVille: "Ville-Exemple",
    editLieu: "Gymnase fictif",
    editCommentaire: "Nouveau commentaire",
    editAgency: "6",
    editBudget: "2000",
    editOpenToFunding: "on",
  };
  const champs = {};
  for (const [id, valeur] of Object.entries(valeurs)) {
    champs[id] = makeElement();
    champs[id].value = valeur;
  }
  const seulementComplete = ["editAgency", "editBudget", "editOpenToFunding"];
  w.document.getElementById = (id) => {
    if (id === "editCodeMee" || id === "editRaisonRefus") return null;
    if (seulementComplete.includes(id) && !html.includes(`id="${id}"`)) return null;
    return champs[id] || origine(id);
  };
  const periode = {dataset: {periodKind: "date", isoValue: "2026-03-15"}};
  w.document.querySelector = (selecteur) => {
    if (selecteur === ".status-period:not(.is-hidden) .edit-status-period") return periode;
    if (selecteur === "[name=\"editStatus\"]:checked") return {value: "Planifiée"};
    return makeElement();
  };
  const parties = {
    ".finance-select": {value: "11"},
    ".finance-amount": {value: "900"},
    ".finance-status": {dataset: {statut: "Versé"}},
  };
  w.document.querySelectorAll = (selecteur) => {
    if (selecteur === ".public-choice:checked") return [{value: "L-fictif"}];
    if (selecteur === ".finance-row" && html.includes("class=\"finance-row\"")) {
      return [{dataset: {cofinancementId: "101"}, querySelector: (s) => parties[s]}];
    }
    return [];
  };
  const envois = [];
  w.grist.docApi.applyUserActions = async (operations) => { envois.push(plain(operations)); return {}; };
  return {envois, enregistrer: () => w.saveEdit({preventDefault() {}}, w.state.actions.find((a) => a.id === 41))};
}

const ECHECS = {"table refusée": "refusee", "colonne Profil disparue": [sans("Profil")]};

for (const [nom, echec] of Object.entries(ECHECS)) {
  test(`${nom} puis enregistrement : seuls les champs modifiables d'une agence sont envoyés`, async () => {
    // Échoue si le profil est perdu après l'échec : Agence, Budget, Ouvert_au_financement
    // et une opération sur Cofinancements seraient envoyés.
    const t = await demarrer([ligne()]);
    await t.recharger(echec);
    const fiche = remplirFiche(t);
    await fiche.enregistrer();

    assert.deepEqual(fiche.envois, [[["UpdateRecord", "Actions", 41, {
      Intitule: "Action fictive",
      Dispositif: 3,
      Jauge: 12,
      Format: "Journée",
      Ville: "Ville-Exemple",
      Lieu: "Gymnase fictif",
      Commentaire: "Nouveau commentaire",
      Public: ["L", "L-fictif"],
      Statut: "Planifiée",
      Date: MINUIT_15_MARS,
      Periode_approx: "",
    }]]]);
    // saveEdit a relance load() avec la lecture toujours en echec : l'agence reste.
    assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
    assert.deepEqual(t.liste().filtres.match(FILTRES_GEO), null);
  });
}

test("la lecture échoue pendant le rechargement qui suit un enregistrement : l'agence reste reconnue", async () => {
  // Échoue si le load() lancé par saveEdit oublie le profil quand la table devient refusée.
  const t = await demarrer([ligne()]);
  const fiche = remplirFiche(t);
  t.preparer("refusee");
  await fiche.enregistrer();
  assert.equal(fiche.envois.length, 1);
  assert.deepEqual(plain(t.w.state.tablesRefusees), ["Utilisateurs"]);
  assert.deepEqual(t.personne(), PRECEDENT_AGENCE);
  assert.deepEqual(t.liste().filtres.match(FILTRES_GEO), null);
});

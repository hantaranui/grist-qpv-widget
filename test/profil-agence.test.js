"use strict";

// Sprint E11, profil « FT Agence » : reconnaitre la personne connectee
// (reconnaitrePersonne), vider la table Utilisateurs apres lecture, et ne rien
// changer a ce que le tableau de bord affiche.
//
// Le script lance load() tout seul au chargement. demarrer() attend le premier
// affichage des filtres avant de rendre la main.
//
// Toutes les donnees sont fictives (adresses en exemple.fr).

const test = require("node:test");
const assert = require("node:assert/strict");
const {inspect} = require("node:util");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const INCONNUE = {profil: "inconnu", agenceId: "inconnu"};
const EMAIL = "compte.un@exemple.fr";
const AUTRE_EMAIL = "compte.deux@exemple.fr";
// Une autre information de la table, qui ne doit pas etre gardee non plus.
const TEMOIN = "Nom-Temoin-Fictif";

// Les objets fabriques dans le bac a sable n'ont pas le prototype de l'hote :
// on les ramene a des valeurs simples avant de comparer.
const plain = (value) => JSON.parse(JSON.stringify(value));

// Quatre actions dans quatre agences differentes : si le widget masquait les
// actions hors de l'agence de la personne, trois disparaitraient.
const TABLES_FICTIVES = {
  Actions: {
    id: [1, 2, 3, 4],
    Intitule: ["Action 1", "Action 2", "Action 3", "Action 4"],
    DR: [1, 1, 1, 2],
    DD: [1, 1, 2, 3],
    Agence: [1, 2, 3, 4],
    Federation: [1, 2, 1, 2],
    Club: [1, 1, 2, 2],
    Dispositif: [1, 1, 1, 1],
    Statut: ["Planifiée", "Réalisée", "Planifiée", "A confirmer"],
    Budget: [1000, 2000, 3000, 4000],
  },
  Cofinancements: {id: [1], Action: [1], Financement: [1], Montant: [500]},
  DR: {id: [1, 2], Nom: ["Region Nord", "Region Sud"]},
  DD: {id: [1, 2, 3], Nom: ["DD Alpha", "DD Beta", "DD Gamma"]},
  Agences: {id: [1, 2, 3, 4], Libelle_agence: ["AGENCE A1", "AGENCE A2", "AGENCE B1", "AGENCE C1"]},
  Federations: {id: [1, 2], Nom: ["Fed Un", "Fed Deux"]},
  Structures: {id: [1, 2], Nom: ["Club Un", "Club Deux"]},
  Dispositifs: {id: [1], Dispositif: ["Dispositif Un"]},
};

// Une ligne de Utilisateurs. Passer `undefined` ne retire pas la colonne :
// pour cela, utiliser sans().
function ligne(champs = {}) {
  return {id: 1, Email: EMAIL, Profil: "FT Agence", Agence: 2, Nom: TEMOIN, ...champs};
}

// La meme ligne, sans la colonne demandee (colonne absente du document).
function sans(colonne, champs = {}) {
  const resultat = ligne(champs);
  delete resultat[colonne];
  return resultat;
}

// Lignes -> format colonnes rendu par grist.docApi.fetchTable.
function enColonnes(lignes) {
  const noms = new Set(["id"]);
  lignes.forEach((l) => Object.keys(l).forEach((nom) => noms.add(nom)));
  return Object.fromEntries([...noms].map((nom) => [
    nom,
    lignes.map((l, index) => (nom === "id" ? index + 1 : l[nom])),
  ]));
}

// Journal de console : garde chaque appel, objets compris, en texte complet.
function creerConsole() {
  const appels = [];
  const note = (niveau) => (...args) => {
    appels.push([niveau, ...args.map((a) => inspect(a, {depth: Infinity, showHidden: true}))].join(" "));
  };
  const journal = {appels};
  ["log", "warn", "error", "info", "debug", "trace", "dir", "table", "group"].forEach((n) => { journal[n] = note(n); });
  return journal;
}

// Charge le widget et attend la fin de load().
//   utilisateurs : tableau de lignes, ou "refusee" (Grist refuse la lecture, ou
//   la table n'existe pas : dans les deux cas fetchTable rejette).
async function demarrer(utilisateurs = []) {
  const elements = new Map();

  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  const filtres = makeElement();
  let html = "";
  Object.defineProperty(filtres, "innerHTML", {
    get: () => html,
    set: (valeur) => { html = valeur; premierAffichage(); },
  });
  elements.set("filters", filtres);

  // Bouton d'export : on garde l'ecouteur que le script y branche.
  const exportBtn = makeElement();
  let clicExport = null;
  exportBtn.addEventListener = (type, fonction) => { if (type === "click") clicExport = fonction; };
  elements.set("exportBtn", exportBtn);

  const journal = creerConsole();
  const w = loadWidget({
    elements,
    console: journal,
    fetchTable: (nom) => {
      if (nom === "Utilisateurs") {
        return utilisateurs === "refusee"
          ? Promise.reject(new Error("table refusée (fictif)"))
          : Promise.resolve(enColonnes(utilisateurs));
      }
      return Promise.resolve(TABLES_FICTIVES[nom] || {id: []});
    },
  });

  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché ses filtres")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  // Le bac a sable n'a ni Blob ni URL : doublures qui gardent le texte exporte.
  let csv = null;
  w.window.Blob = class { constructor(parties) { csv = parties.join(""); } };
  w.window.URL = {createObjectURL: () => "blob:fictif", revokeObjectURL() {}};

  return {
    w, journal, elements,
    personne: () => plain(w.state.personne),
    // Clic sur le vrai bouton d'export.
    exporter: () => { csv = null; clicExport(); return csv; },
    // Ce que la personne voit : filtres, liste, synthese depliee.
    ecrans: () => {
      w.state.summaryOpen = true;
      w.render();
      return {
        filtres: elements.get("filters").innerHTML,
        liste: elements.get("rows").innerHTML,
        synthese: elements.get("summary").innerHTML,
        listeVide: !elements.get("empty").classList.contains("is-hidden"),
      };
    },
  };
}

// La fonction pure, appelee directement. demarrer() evite que load() tourne
// encore quand le test se termine.
async function reconnaitre(lignes) {
  const {w} = await demarrer();
  return plain(w.reconnaitrePersonne(lignes));
}

// Tous les textes presents dans une valeur (cles et valeurs, a toute profondeur).
function textesDe(valeur, vus = new Set()) {
  if (typeof valeur === "string") return [valeur];
  if (!valeur || typeof valeur !== "object" || vus.has(valeur)) return [];
  vus.add(valeur);
  const entrees = typeof valeur.entries === "function" && !Array.isArray(valeur)
    ? [...valeur.entries()]
    : Object.entries(valeur);
  return entrees.flatMap(([cle, v]) => [...textesDe(cle, vus), ...textesDe(v, vus)]);
}

// ---------------------------------------------------------------------------
// 1 a 3. Une seule ligne lisible.
// ---------------------------------------------------------------------------

test("une seule ligne « FT Agence » avec agence : profil et numéro de l'agence reconnus au chargement", async () => {
  // Échoue si load() n'enregistre pas le résultat dans state.personne, ou si le numéro d'agence est perdu.
  const t = await demarrer([ligne({Agence: 2})]);
  assert.deepEqual(t.personne(), {profil: "FT Agence", agenceId: 2});
});

test("le numéro d'agence rendu est celui de la ligne, pas le numéro de la ligne ni une valeur fixe", async () => {
  // Échoue si agenceId vient de ligne.id (ici 1) ou d'une constante au lieu de la colonne Agence.
  assert.deepEqual(await reconnaitre([ligne({id: 1, Agence: 37})]), {profil: "FT Agence", agenceId: 37});
});

test("« FT Agence » sans agence (référence vide = 0) : profil reconnu, agence inconnue", async () => {
  // Échoue si 0 est pris pour une vraie agence (condition agence >= 0 ou aucune condition).
  const t = await demarrer([ligne({Agence: 0})]);
  assert.deepEqual(t.personne(), {profil: "FT Agence", agenceId: "inconnu"});
});

test("« FT Agence » avec une agence au mauvais format (vide, texte, décimal, négatif) : agence inconnue", async () => {
  // Échoue si la valeur de la colonne est reprise sans vérifier que c'est un entier positif.
  for (const agence of [null, "", "2", 2.5, -1]) {
    assert.deepEqual(
      await reconnaitre([ligne({Agence: agence})]),
      {profil: "FT Agence", agenceId: "inconnu"},
      `Agence = ${JSON.stringify(agence)}`,
    );
  }
});

for (const profil of ["FT National", "FT Régional", "FT Départemental"]) {
  test(`une seule ligne « ${profil} » : ce profil, agence inconnue même si la colonne Agence est remplie`, async () => {
    // Échoue si agenceId est donné à un autre profil que « FT Agence », ou si le profil est remplacé.
    const t = await demarrer([ligne({Profil: profil, Agence: 2})]);
    assert.deepEqual(t.personne(), {profil, agenceId: "inconnu"});
  });
}

// ---------------------------------------------------------------------------
// 4 et 5. Zero ligne lisible, ou plusieurs.
// ---------------------------------------------------------------------------

test("table Utilisateurs vide : profil et agence inconnus, sans erreur de chargement", async () => {
  // Échoue si le code lit la première ligne sans vérifier qu'elle existe (load() n'afficherait rien).
  const t = await demarrer([]);
  assert.deepEqual(t.personne(), INCONNUE);
  assert.equal(t.w.state.actions.length, 4);
});

test("aucune ligne avec un e-mail lisible : inconnu, même avec un profil et une agence remplis", async () => {
  // Échoue si une ligne sans e-mail lisible est quand même retenue.
  assert.deepEqual(await reconnaitre([ligne({Email: ""})]), INCONNUE);
  assert.deepEqual(await reconnaitre([ligne({Email: ""}), ligne({Email: null})]), INCONNUE);
});

test("une valeur qui n'est pas un tableau de lignes (absente, nulle) donne inconnu", async () => {
  // Échoue si la fonction lève une erreur au lieu de répondre inconnu.
  assert.deepEqual(await reconnaitre(undefined), INCONNUE);
  assert.deepEqual(await reconnaitre(null), INCONNUE);
});

test("deux lignes avec un e-mail lisible (propriétaire) : inconnu, aucune des deux n'est choisie", async () => {
  // Échoue si la première ou la dernière ligne est prise (!== 1 remplacé par === 0).
  const lignes = [
    ligne({Profil: "FT Agence", Agence: 2}),
    ligne({Email: AUTRE_EMAIL, Profil: "FT National", Agence: 0}),
  ];
  assert.deepEqual((await demarrer(lignes)).personne(), INCONNUE);
  assert.deepEqual((await demarrer([...lignes].reverse())).personne(), INCONNUE);
});

test("plusieurs lignes lisibles qui disent la même chose : rien n'est deviné", async () => {
  // Échoue si le code conclut quand toutes les lignes ont le même profil et la même agence.
  const lignes = [ligne(), ligne({Email: AUTRE_EMAIL})];
  assert.deepEqual(await reconnaitre(lignes), INCONNUE);
});

// ---------------------------------------------------------------------------
// 6. Table refusee ou absente.
// ---------------------------------------------------------------------------

test("table Utilisateurs refusée ou absente : profil et agence inconnus", async () => {
  // Échoue si le refus laisse une autre valeur, ou interrompt load() (aucun affichage).
  const t = await demarrer("refusee");
  assert.deepEqual(t.personne(), INCONNUE);
  assert.deepEqual(plain(t.w.state.tablesRefusees), ["Utilisateurs"]);
});

test("table Utilisateurs refusée : les autres tables sont lues et les écrans sont identiques", async () => {
  // Échoue si le refus vide d'autres tables, bloque le chargement ou change l'affichage.
  const refusee = await demarrer("refusee");
  const lue = await demarrer([ligne({Profil: "FT National", Agence: 0})]);

  assert.equal(refusee.w.state.raw.Actions.length, 4);
  assert.equal(refusee.w.state.raw.Agences.length, 4);
  assert.equal(refusee.w.state.raw.Structures.length, 2);
  assert.equal(refusee.w.state.raw.Cofinancements.length, 1);

  const ecrans = refusee.ecrans();
  assert.equal(ecrans.listeVide, false);
  assert.match(ecrans.liste, /Action 4/);
  assert.deepEqual(ecrans, lue.ecrans());
});

// ---------------------------------------------------------------------------
// 7. Colonne absente ou profil vide.
// ---------------------------------------------------------------------------

test("colonne Email absente : profil et agence inconnus", async () => {
  // Échoue si une ligne sans colonne Email est acceptée.
  assert.deepEqual((await demarrer([sans("Email")])).personne(), INCONNUE);
});

test("colonne Profil absente : profil et agence inconnus", async () => {
  // Échoue si la fonction rend un profil indéfini ou inventé quand la colonne manque.
  assert.deepEqual((await demarrer([sans("Profil")])).personne(), INCONNUE);
});

test("colonne Agence absente : inconnu, même pour un profil qui n'a pas besoin d'agence", async () => {
  // Échoue si le contrôle de présence de la colonne Agence est retiré (on aurait « FT National »).
  assert.deepEqual((await demarrer([sans("Agence")])).personne(), INCONNUE);
  assert.deepEqual((await demarrer([sans("Agence", {Profil: "FT National"})])).personne(), INCONNUE);
});

test("profil vide, nul ou qui n'est pas du texte : profil et agence inconnus", async () => {
  // Échoue si une valeur vide ou d'un autre type est rendue comme profil.
  for (const profil of ["", null, 0, 3]) {
    assert.deepEqual(await reconnaitre([ligne({Profil: profil})]), INCONNUE, `Profil = ${JSON.stringify(profil)}`);
  }
});

// ---------------------------------------------------------------------------
// 8. E-mail non lisible.
// ---------------------------------------------------------------------------

// Texte sans @, @ en tete, cellule vide, et valeurs qui ne sont pas du texte.
const ILLISIBLES = ["compte.exemple.fr", "CENSURE", "@exemple.fr", "", null, 12, ["C"]];

test("une ligne dont l'e-mail n'est pas lisible donne inconnu", async () => {
  // Échoue si le contrôle du @ ou du type est retiré (la ligne serait reconnue « FT Agence »).
  for (const email of ILLISIBLES) {
    assert.deepEqual(await reconnaitre([ligne({Email: email})]), INCONNUE, `Email = ${JSON.stringify(email)}`);
  }
});

test("les lignes illisibles ne sont pas comptées : la seule ligne lisible est reconnue", async () => {
  // Échoue si une ligne illisible compte (total de 2, donc inconnu) ou si c'est elle qui est choisie.
  for (const email of ILLISIBLES) {
    const resultat = await reconnaitre([
      ligne({Email: email, Profil: "FT National", Agence: 0}),
      ligne({Profil: "FT Agence", Agence: 3}),
    ]);
    assert.deepEqual(resultat, {profil: "FT Agence", agenceId: 3}, `Email = ${JSON.stringify(email)}`);
  }
});

// ---------------------------------------------------------------------------
// 9. Rien de la table Utilisateurs n'est garde ni journalise.
// ---------------------------------------------------------------------------

const SITUATIONS = {
  "une ligne reconnue": [ligne()],
  "plusieurs lignes": [ligne(), ligne({Email: AUTRE_EMAIL})],
  "colonne Agence absente": [sans("Agence")],
  "profil vide": [ligne({Profil: ""})],
};

for (const [nom, lignes] of Object.entries(SITUATIONS)) {
  test(`${nom} : les lignes de Utilisateurs sont vidées et ni l'e-mail ni le nom ne restent dans state`, async () => {
    // Échoue si tables[Utilisateurs] n'est pas vidée, ou si une ligne ou l'e-mail est copié ailleurs dans state.
    const t = await demarrer(lignes);
    assert.deepEqual(plain(t.w.state.raw.Utilisateurs), []);
    const textes = textesDe(t.w.state);
    // Controle du controle : la recherche voit bien ce qui est dans state.
    assert.ok(textes.includes("Action 1"));
    for (const interdit of [EMAIL, AUTRE_EMAIL, TEMOIN]) {
      assert.ok(!textes.some((texte) => texte.includes(interdit)), `« ${interdit} » trouvé dans state`);
    }
  });

  test(`${nom} : aucun message de console ne contient l'e-mail ni le nom`, async () => {
    // Échoue si un console.log/warn/error écrit une ligne de Utilisateurs ou l'adresse.
    const t = await demarrer(lignes);
    t.ecrans();
    t.exporter();
    // Controle du controle : la console est bien ecoutee (replis des listes de choix).
    assert.ok(t.journal.appels.length > 0);
    for (const interdit of [EMAIL, AUTRE_EMAIL, TEMOIN]) {
      assert.ok(!t.journal.appels.some((appel) => appel.includes(interdit)), `« ${interdit} » écrit dans la console`);
    }
  });
}

test("le résultat gardé ne contient que le profil et le numéro d'agence", async () => {
  // Échoue si state.personne garde l'e-mail, le nom ou toute la ligne.
  const t = await demarrer([ligne()]);
  assert.deepEqual(Object.keys(t.w.state.personne).sort(), ["agenceId", "profil"]);
});

// ---------------------------------------------------------------------------
// 10. Non-regression : le widget ne masque rien, quel que soit le profil.
// ---------------------------------------------------------------------------

// Reference : table Utilisateurs refusee, donc aucune information sur la personne.
// Les valeurs attendues sont aussi verifiees en dur : un masquage applique a tout
// le monde, reference comprise, serait ainsi detecte.
const PROFILS = {
  "inconnu (propriétaire, plusieurs lignes)": {
    lignes: [ligne(), ligne({Email: AUTRE_EMAIL})],
    attendu: INCONNUE,
  },
  "FT National": {lignes: [ligne({Profil: "FT National", Agence: 0})], attendu: {profil: "FT National", agenceId: "inconnu"}},
  "FT Régional": {lignes: [ligne({Profil: "FT Régional", Agence: 0})], attendu: {profil: "FT Régional", agenceId: "inconnu"}},
  "FT Départemental": {lignes: [ligne({Profil: "FT Départemental", Agence: 0})], attendu: {profil: "FT Départemental", agenceId: "inconnu"}},
  "FT Agence avec agence": {lignes: [ligne({Agence: 2})], attendu: {profil: "FT Agence", agenceId: 2}},
  "FT Agence sans agence": {lignes: [ligne({Agence: 0})], attendu: {profil: "FT Agence", agenceId: "inconnu"}},
};

for (const [nom, {lignes, attendu}] of Object.entries(PROFILS)) {
  // Depuis la decision 4 (docs/ux/profil-agence.md §9), un compte d'agence n'a plus
  // les filtres DR, DD et Agence ; tout le reste de ses ecrans est inchange.
  const estAgence = attendu.profil === "FT Agence";
  const suite = estAgence ? "écrans inchangés hors filtres DR, DD et Agence, absents" : "écrans inchangés";
  test(`profil ${nom} : les quatre actions et les quatre agences restent affichées, ${suite}`, async () => {
    // Échoue si la liste ou la synthèse changent selon le profil, ou si un filtre est prérempli.
    // Agence : échoue si un filtre DR, DD ou Agence est créé, ou si un autre filtre change.
    // Autres profils : échoue si les filtres changent.
    const reference = await demarrer("refusee");
    const t = await demarrer(lignes);
    assert.deepEqual(t.personne(), attendu);
    assert.deepEqual(plain(t.w.state.filters), {});

    const ecrans = t.ecrans();
    for (const numero of [1, 2, 3, 4]) {
      assert.match(ecrans.liste, new RegExp(`data-edit-action="${numero}"`));
    }
    const attendus = reference.ecrans();
    for (const agence of ["AGENCE A1", "AGENCE A2", "AGENCE B1", "AGENCE C1"]) {
      if (estAgence) {
        // Premiere colonne de la liste (decision 5).
        assert.ok(ecrans.liste.includes(`<div class="strong">${agence}</div>`), `${agence} absente de la liste`);
      } else {
        assert.ok(ecrans.filtres.includes(`data-filter-value="${agence}"`), `${agence} absente des filtres`);
      }
    }
    if (estAgence) {
      assert.doesNotMatch(ecrans.filtres, /filter-(dr|dd|agency)\b|data-filter(-key|-search)?="(dr|dd|agency)"/);
      // Reference : les filtres complets, moins les trois blocs retires.
      const blocs = attendus.filtres.split(/(?=<div class="filter-field">)/);
      const gardes = blocs.filter((bloc) => !/id="filter-(dr|dd-label|agency-label)"/.test(bloc));
      assert.equal(blocs.length - gardes.length, 3, "la référence contient bien les trois filtres");
      attendus.filtres = gardes.join("");
    }
    assert.equal(ecrans.listeVide, false);
    assert.deepEqual(ecrans, attendus);
  });

  test(`profil ${nom} : l'export CSV contient les quatre actions et reste identique`, async () => {
    // Échoue si l'export retire des lignes ou des colonnes, ou en ajoute, selon le profil.
    const reference = await demarrer("refusee");
    const t = await demarrer(lignes);
    const csv = t.exporter();
    const lignesCsv = csv.split("\n");
    assert.equal(lignesCsv.length, 5, "une ligne de titres et quatre actions");
    [1, 2, 3, 4].forEach((numero) => assert.ok(lignesCsv[numero].includes(`"Action ${numero}"`)));
    assert.ok(lignesCsv[1].includes('"500"'), "montant cofinancé de l'action 1");
    assert.equal(csv, reference.exporter());
  });
}

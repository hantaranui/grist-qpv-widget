"use strict";

// Sprint E11, profil « FT Agence » : les filtres DR, DD et Agence sont masques
// (docs/ux/profil-agence.md §3.2 et §9, decisions 4 et 5) : FILTRES_MASQUES_AGENCE,
// filtresVisibles, renderFilters et restaurerFiltres.
//
// Le script lance load() tout seul au chargement. demarrer() attend le premier
// affichage des filtres. La zone des filtres est lue comme le ferait un
// navigateur : un element absent du HTML est introuvable (null).
//
// Toutes les donnees sont fictives (adresses en exemple.fr).

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const DOC = "Document fictif";
const CLE = `dashboard-filtres-v1:${DOC}`;

// Les objets du bac a sable n'ont pas le prototype de l'hote.
const plain = (value) => JSON.parse(JSON.stringify(value));

// Actions 1 a 3 en Region Nord, action 4 en Region Sud (DD Gamma, AGENCE C1).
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
    Code_MEE: ["1111", "2222", "1111", ""],
    Reponse_AAP: [1, 0, 0, 0],
  },
  Cofinancements: {id: [1], Action: [1], Financement: [1], Montant: [500]},
  Financements: {id: [1], Nom_complet: ["Financement fictif A"]},
  Reponses_AAP: {id: [1], Numero_Action_Osiris: ["OS-FICTIF-1"]},
  DR: {id: [1, 2], Nom: ["Region Nord", "Region Sud"]},
  DD: {id: [1, 2, 3], Nom: ["DD Alpha", "DD Beta", "DD Gamma"]},
  Agences: {id: [1, 2, 3, 4], Libelle_agence: ["AGENCE A1", "AGENCE A2", "AGENCE B1", "AGENCE C1"]},
  Federations: {id: [1, 2], Nom: ["Fed Un", "Fed Deux"]},
  Structures: {id: [1, 2], Nom: ["Club Un", "Club Deux"]},
  Dispositifs: {id: [1], Dispositif: ["Dispositif Un"]},
};

const ligne = (Profil, Agence = 0, id = 1) => ({id, Email: `compte${id}@exemple.fr`, Profil, Agence});

function enColonnes(lignes) {
  const noms = ["id", "Email", "Profil", "Agence"];
  return Object.fromEntries(noms.map((nom) => [nom, lignes.map((l) => l[nom])]));
}

const AGENCES = {
  "avec agence connue": [ligne("FT Agence", 2)],
  "sans agence connue": [ligne("FT Agence", 0)],
};
const AUTRES_PROFILS = {
  "FT National": [ligne("FT National")],
  "FT Régional": [ligne("FT Régional")],
  "FT Départemental": [ligne("FT Départemental")],
  "inconnu (table Utilisateurs vide)": [],
  "non prévu": [ligne("Profil fictif")],
  "non prévu, proche de « FT Agence » (espace en trop)": [ligne("FT Agence ", 2)],
};

const ORDRE_COMPLET = ["osiris", "mee", "dr", "dd", "agency", "federation", "club", "dispositif", "statut", "financeur", "financement"];
const ORDRE_AGENCE = ["osiris", "mee", "federation", "club", "dispositif", "statut", "financeur", "financement"];
// Toute trace d'un des trois filtres : identifiant, libelle ou attribut data-*.
const TRACE_MASQUEE = /filter-(dr|dd|agency)\b|data-filter(-key|-search|-text|-submit)?="(dr|dd|agency)"/;

const blocs = (html) => html.split(/(?=<div class="filter-field">)/);
const cleDuBloc = (bloc) => /id="filter-([a-z]+)/.exec(bloc)[1];
const ordre = (html) => blocs(html).map(cleDuBloc);

function creerStockage(gardes) {
  const valeurs = new Map(gardes ? [[CLE, JSON.stringify(gardes)]] : []);
  return {
    getItem: (cle) => (valeurs.has(cle) ? valeurs.get(cle) : null),
    setItem: (cle, valeur) => { valeurs.set(cle, String(valeur)); },
    removeItem: (cle) => { valeurs.delete(cle); },
    lire: () => (valeurs.has(CLE) ? JSON.parse(valeurs.get(CLE)) : undefined),
  };
}

// La zone des filtres : querySelector et querySelectorAll ne trouvent que ce que le
// HTML contient. Un selecteur non prevu leve une erreur, pour ne rien laisser passer.
function creerZoneFiltres(premierAffichage) {
  const zone = makeElement();
  let html = "";
  let elements = [];
  Object.defineProperty(zone, "innerHTML", {
    get: () => html,
    set: (valeur) => {
      html = valeur;
      elements = (valeur.match(/<(input|select|button)\b[^>]*>/g) || []).map((balise) => {
        const element = makeElement();
        element.balise = balise;
        for (const [, nom, contenu] of balise.matchAll(/data-([a-z-]+)="([^"]*)"/g)) {
          element.dataset[nom.replace(/-([a-z])/g, (_, l) => l.toUpperCase())] = contenu;
        }
        return element;
      });
      premierAffichage();
    },
  });
  zone.querySelectorAll = (selecteur) => {
    if (selecteur === "select") return elements.filter((e) => e.balise.startsWith("<select"));
    const id = /^#([a-z-]+)$/.exec(selecteur);
    if (id) return elements.filter((e) => e.balise.includes(` id="${id[1]}"`));
    const donnee = /^\[(data-[a-z-]+)(?:="([^"]*)")?\]$/.exec(selecteur);
    assert.ok(donnee, `sélecteur non prévu par le test : ${selecteur}`);
    const [, nom, valeur] = donnee;
    return elements.filter((e) => e.balise.includes(valeur === undefined ? ` ${nom}="` : ` ${nom}="${valeur}"`));
  };
  zone.querySelector = (selecteur) => zone.querySelectorAll(selecteur)[0] || null;
  return zone;
}

//   utilisateurs : lignes de Utilisateurs, ou "refusee".
//   gardes : filtres deja dans le stockage de la session.
async function demarrer(utilisateurs, gardes) {
  const elements = new Map();
  const clics = {};
  for (const id of ["resetBtn", "toggleFilters", "exportBtn"]) {
    const bouton = makeElement();
    bouton.addEventListener = (type, fonction) => { if (type === "click") clics[id] = fonction; };
    elements.set(id, bouton);
  }
  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  const zone = creerZoneFiltres(() => premierAffichage());
  elements.set("filters", zone);

  const stockage = creerStockage(gardes);
  const erreurs = [];
  const w = loadWidget({
    elements,
    sessionStorage: stockage,
    getDocName: () => Promise.resolve(DOC),
    console: {log() {}, warn() {}, info() {}, error: (...args) => { erreurs.push(args.map(String).join(" ")); }},
    fetchTable: (nom) => {
      if (nom === "Utilisateurs") {
        return utilisateurs === "refusee"
          ? Promise.reject(new Error("table refusée (fictif)"))
          : Promise.resolve(enColonnes(utilisateurs));
      }
      return Promise.resolve(TABLES_FICTIVES[nom] || {id: []});
    },
  });
  // Comme dans un navigateur : un champ de filtre absent de la page est introuvable.
  const origine = w.document.getElementById;
  w.document.getElementById = (id) => (
    id.startsWith("filter-") && !zone.innerHTML.includes(`id="${id}"`) ? null : origine(id));

  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché ses filtres")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  let csv = null;
  w.window.Blob = class { constructor(parties) { csv = parties.join(""); } };
  w.window.URL = {createObjectURL: () => "blob:fictif", revokeObjectURL() {}};

  return {
    w, elements, zone, stockage, erreurs, clics,
    html: () => zone.innerHTML,
    filtres: () => plain(w.state.filters),
    liste: () => elements.get("rows").innerHTML,
    actionsAffichees: () => [...elements.get("rows").innerHTML.matchAll(/data-edit-action="(\d+)"/g)].map((m) => Number(m[1])),
    exporter: () => { csv = null; clics.exportBtn(); return csv.replace(/^﻿/, "").split("\n"); },
  };
}

// ---------------------------------------------------------------------------
// (a) Agence : les trois filtres n'existent pas.
// ---------------------------------------------------------------------------

for (const [nom, lignes] of Object.entries(AGENCES)) {
  test(`agence ${nom} : les filtres DR, DD et Agence ne sont ni créés ni atteignables au clavier`, async () => {
    // Échoue si renderFilters dessine FILTERS au lieu de filtresVisibles(), si un des trois est
    // seulement caché (classe, attribut hidden, tabindex), ou si le retrait dépend de agenceId.
    const t = await demarrer(lignes);
    assert.equal(t.w.state.personne.profil, "FT Agence");
    assert.doesNotMatch(t.html(), TRACE_MASQUEE);
    for (const libelle of ["Direction régionale", "Direction départementale", ">Agence<"]) {
      assert.ok(!t.html().includes(libelle), libelle);
    }
    for (const cle of ["dr", "dd", "agency"]) {
      assert.equal(t.zone.querySelector(`[data-filter-key="${cle}"]`), null, cle);
      assert.equal(t.zone.querySelector(`[data-filter-search="${cle}"]`), null, cle);
    }
    assert.equal(t.zone.querySelector("#filter-dr"), null);
  });

  test(`agence ${nom} : tous les autres filtres sont présents, dans le même ordre et avec le même HTML`, async () => {
    // Échoue si un autre filtre est retiré (clé en trop dans FILTRES_MASQUES_AGENCE), déplacé
    // ou dessiné autrement pour une agence.
    const reference = await demarrer("refusee");
    const t = await demarrer(lignes);
    assert.deepEqual(ordre(t.html()), ORDRE_AGENCE);
    const attendu = blocs(reference.html()).filter((bloc) => !["dr", "dd", "agency"].includes(cleDuBloc(bloc)));
    assert.equal(t.html(), attendu.join(""));
    assert.ok(t.zone.querySelector("#filter-mee-vide"), "case « Sans code MEE »");
  });
}

// ---------------------------------------------------------------------------
// (b) Les autres profils : rien ne change.
// ---------------------------------------------------------------------------

for (const [nom, lignes] of Object.entries(AUTRES_PROFILS)) {
  test(`profil ${nom} : les filtres DR, DD et Agence sont présents, même HTML et même ordre`, async () => {
    // Échoue si le masquage s'applique à un autre profil (test « différent de National », ou
    // comparaison approximative du texte du profil), ou si l'ordre des filtres change.
    const reference = await demarrer("refusee");
    const t = await demarrer(lignes);
    assert.deepEqual(ordre(t.html()), ORDRE_COMPLET);
    assert.equal(t.html(), reference.html());
    assert.ok(t.zone.querySelector("#filter-dr"));
    assert.ok(t.zone.querySelector('[data-filter-search="dd"]'));
    assert.ok(t.zone.querySelector('[data-filter-search="agency"]'));
    assert.strictEqual(t.w.filtresVisibles(), t.w.FILTERS);
  });
}

// ---------------------------------------------------------------------------
// (c) Personne non reconnue : masquage de confort seulement.
// ---------------------------------------------------------------------------

test("avant la reconnaissance de la personne (état « inconnu »), tous les filtres sont proposés", () => {
  // Échoue si l'état de départ de state.personne, ou filtresVisibles, masque par défaut.
  const w = loadWidget();
  assert.equal(w.state.personne.profil, "inconnu");
  assert.strictEqual(w.filtresVisibles(), w.FILTERS);
});

const NON_RECONNUES = {
  "table Utilisateurs refusée": "refusee",
  "plusieurs lignes « FT Agence »": [ligne("FT Agence", 2, 1), ligne("FT Agence", 2, 2)],
  "profil vide": [ligne("", 2)],
};

for (const [nom, lignes] of Object.entries(NON_RECONNUES)) {
  test(`personne non reconnue (${nom}) : tous les filtres sont présents`, async () => {
    // Échoue si le masquage s'applique quand la personne n'est pas reconnue avec certitude.
    const t = await demarrer(lignes);
    assert.equal(t.w.state.personne.profil, "inconnu");
    assert.deepEqual(ordre(t.html()), ORDRE_COMPLET);
    assert.deepEqual(t.erreurs, []);
  });
}

// ---------------------------------------------------------------------------
// (d) Filtres gardes pendant la session.
// ---------------------------------------------------------------------------

// Ces valeurs, appliquees, ne laisseraient que l'action 4.
const AUTRE_TERRITOIRE = {dr: "Region Sud", dd: "DD Gamma", agency: "AGENCE C1"};

test("contrôle : ces valeurs gardées filtrent bien la liste d'un profil National", async () => {
  // Échoue si les données du test ne sont plus valables (les tests « agence » ne prouveraient rien),
  // ou si dr, dd et agency ne sont plus relus pour les autres profils.
  const t = await demarrer(AUTRES_PROFILS["FT National"], AUTRE_TERRITOIRE);
  assert.deepEqual(t.filtres(), AUTRE_TERRITOIRE);
  assert.deepEqual(t.actionsAffichees(), [4]);
  assert.deepEqual(t.stockage.lire(), AUTRE_TERRITOIRE);
});

for (const [nom, lignes] of Object.entries(AGENCES)) {
  test(`agence ${nom} : des valeurs DR, DD et Agence gardées ne filtrent pas la liste et sont retirées du stockage`, async () => {
    // Échoue si restaurerFiltres parcourt FILTERS au lieu de filtresVisibles(), s'il est appelé
    // avant que la personne soit reconnue, ou si le stockage n'est pas réécrit ensuite.
    for (const gardes of [AUTRE_TERRITOIRE, {dr: "Region Sud"}, {dd: "DD Gamma"}, {agency: "AGENCE C1"}]) {
      const t = await demarrer(lignes, gardes);
      assert.deepEqual(t.filtres(), {}, JSON.stringify(gardes));
      assert.deepEqual(t.actionsAffichees(), [1, 2, 3, 4], JSON.stringify(gardes));
      assert.deepEqual(t.stockage.lire(), {}, JSON.stringify(gardes));
    }
  });
}

const CONSERVES = [
  ["Fédération, Club, Dispositif, Statut et code MEE", {federation: "Fed Un", club: "Club Un", dispositif: "Dispositif Un", statut: "Planifiée", mee: "1111"}, [1]],
  ["numéro Osiris, Financeur et Financement", {osiris: "OS-FICTIF", financeur: "Financement fictif A", financement: "Partiellement financé"}, [1]],
  ["la case « Sans code MEE »", {meeVide: "oui"}, [4]],
];

for (const [nom, gardes, attendues] of CONSERVES) {
  test(`agence : les autres filtres gardés sont conservés et appliqués (${nom})`, async () => {
    // Échoue si le retrait de dr, dd et agency fait aussi perdre ces filtres (stockage effacé,
    // clé en trop dans FILTRES_MASQUES_AGENCE, filtre Code MEE non relu).
    // DD Beta ne contient que l'action 3 : appliquée, elle changerait le résultat.
    const t = await demarrer(AGENCES["avec agence connue"], {...gardes, dd: "DD Beta"});
    assert.deepEqual(t.filtres(), gardes);
    assert.deepEqual(t.actionsAffichees(), attendues);
    assert.deepEqual(t.stockage.lire(), gardes);
  });
}

// ---------------------------------------------------------------------------
// (e) « Reinitialiser » et « Deplier » sans les trois filtres.
// ---------------------------------------------------------------------------

for (const [nom, lignes] of Object.entries(AGENCES)) {
  test(`agence ${nom} : « Déplier », « Replier » et « Réinitialiser » fonctionnent sans erreur`, async () => {
    // Échoue si un de ces clics cherche un champ DR, DD ou Agence absent et s'en sert sans
    // vérifier qu'il existe, ou si le nouvel affichage recrée les trois filtres.
    const t = await demarrer(lignes, {statut: "Planifiée"});
    assert.deepEqual(t.actionsAffichees(), [1, 3]);
    const libelle = () => t.elements.get("toggleFilters").querySelector(".btn-content").textContent;

    assert.doesNotThrow(() => t.clics.toggleFilters());
    assert.equal(libelle(), "Replier");
    assert.doesNotMatch(t.html(), TRACE_MASQUEE);

    assert.doesNotThrow(() => t.clics.resetBtn());
    assert.deepEqual(t.filtres(), {});
    assert.deepEqual(t.actionsAffichees(), [1, 2, 3, 4]);
    assert.equal(t.stockage.lire(), undefined);
    assert.deepEqual(ordre(t.html()), ORDRE_AGENCE);

    assert.doesNotThrow(() => t.clics.toggleFilters());
    assert.equal(libelle(), "Déplier");
    assert.deepEqual(t.erreurs, []);
  });
}

// ---------------------------------------------------------------------------
// (f) Export CSV et colonne Agence de la liste (decision 5).
// ---------------------------------------------------------------------------

const TERRITOIRES = [
  ["AGENCE A1", "DD Alpha", "Region Nord"],
  ["AGENCE A2", "DD Alpha", "Region Nord"],
  ["AGENCE B1", "DD Beta", "Region Nord"],
  ["AGENCE C1", "DD Gamma", "Region Sud"],
];

for (const [nom, lignes] of Object.entries(AGENCES)) {
  test(`agence ${nom} : l'export CSV garde les colonnes Agence, DD et DR avec leurs valeurs`, async () => {
    // Échoue si l'export retire ces colonnes pour une agence, ou se sert de filtresVisibles()
    // pour choisir ses colonnes.
    const t = await demarrer(lignes, AUTRE_TERRITOIRE);
    const csv = t.exporter();
    assert.ok(csv[0].startsWith('"Agence";"DD";"DR";"MEE";"Club";'), csv[0]);
    assert.equal(csv.length, 5);
    TERRITOIRES.forEach(([agence, dd, dr], i) => {
      assert.ok(csv[i + 1].startsWith(`"${agence}";"${dd}";"${dr}";`), csv[i + 1]);
    });
  });

  test(`agence ${nom} : la colonne Agence de la liste affiche toujours l'agence, la DD et la DR`, async () => {
    // Échoue si renderRows retire ou vide la première colonne pour une agence.
    const t = await demarrer(lignes);
    for (const [agence, dd, dr] of TERRITOIRES) {
      assert.ok(t.liste().includes(
        `<td><div class="strong">${agence}</div><div class="muted">${dd}</div><div class="muted">${dr}</div></td>`), agence);
    }
  });
}

// ---------------------------------------------------------------------------
// (g) La liste des filtres masques et la fonction filtresVisibles.
// ---------------------------------------------------------------------------

test("la liste des filtres masqués contient exactement dr, dd et agency, sans doublon", () => {
  // Échoue si une clé est retirée, ajoutée, mal écrite ou écrite deux fois dans FILTRES_MASQUES_AGENCE.
  const w = loadWidget();
  const liste = plain(vm.runInContext("FILTRES_MASQUES_AGENCE", w.window));
  assert.equal(liste.length, 3);
  assert.equal(new Set(liste).size, 3);
  assert.deepEqual([...liste].sort(), ["agency", "dd", "dr"]);
  const cles = plain(w.FILTERS).map(([cle]) => cle);
  assert.ok(liste.every((cle) => cles.includes(cle)), "chaque clé existe dans FILTERS");
});

test("filtresVisibles rend FILTERS tel quel pour les autres profils, et le laisse intact pour une agence", () => {
  // Échoue si filtresVisibles rend une copie ou un autre ordre pour les autres profils,
  // ou modifie FILTERS en retirant les filtres de l'agence (splice).
  const w = loadWidget();
  const avant = plain(w.FILTERS);
  for (const profil of ["FT National", "FT Régional", "FT Départemental", "inconnu", "Profil fictif", ""]) {
    w.state.personne = {profil, agenceId: "inconnu"};
    assert.strictEqual(w.filtresVisibles(), w.FILTERS, profil);
  }
  w.state.personne = {profil: "FT Agence", agenceId: 2};
  assert.deepEqual(plain(w.filtresVisibles()), avant.filter(([cle]) => !["dr", "dd", "agency"].includes(cle)));
  assert.deepEqual(plain(w.FILTERS), avant);
});

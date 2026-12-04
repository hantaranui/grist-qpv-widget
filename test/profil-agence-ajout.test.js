"use strict";

// Sprint E11, profil « FT Agence » : l'ajout d'une action (newActionFields,
// submitAddAction, fenetre d'ajout et fenetre « Ajout impossible »).
//
// Le widget est charge avec des tables fictives : le profil et les tables
// refusees viennent du vrai load(). La page est simulee juste assez pour savoir
// quels elements existent dans la fenetre et ou se trouve le focus.
//
// Les textes attendus sont recopies de docs/ux/profil-agence.md (et non lus dans
// les constantes du script). Toutes les donnees sont fictives.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {loadWidget, makeElement} = require("./helpers/widget.js");

const HTML_PAGE = fs.readFileSync(path.join(__dirname, "..", "src", "actions-dashboard", "index.html"), "utf8");

const AGENCE = "FT Agence";
const TITRE_IMPOSSIBLE = "Ajout impossible";
const MESSAGE_AGENCE_INCONNUE = "Votre compte n'est pas rattaché à une agence. Contactez l'équipe du tableau de bord.";
const MESSAGE_AUCUN_CLUB = "Aucun club n'est rattaché à votre agence : vous ne pouvez pas ajouter d'action pour le moment. Contactez l'équipe du tableau de bord pour faire vérifier le rattachement des clubs.";
const MESSAGE_CLUBS_ILLISIBLES = "La liste des clubs n'a pas pu être chargée. Rechargez la page. Si le problème continue, contactez l'équipe du tableau de bord.";

const SAISIE = {nom: "  Atelier fictif  ", dispositif: "3", club: "7"};
const CHAMPS_DE_BASE = {Intitule: "Atelier fictif", Dispositif: 3, Club: 7, Statut: "A confirmer"};

const AGENCES = [{id: 5, Libelle_agence: "AGENCE FICTIVE NORD"}, {id: 6, Libelle_agence: "AGENCE FICTIVE SUD"}];
const DISPOSITIFS = [{id: 3, Dispositif: "Dispositif Alpha"}, {id: 4, Dispositif: "Dispositif Beta"}];
const CLUBS = [{id: 7, Nom: "Club Imaginaire"}, {id: 8, Nom: "Association Inventée"}];

const AUTRES_PROFILS = [
  ["FT National", "FT National"],
  ["FT Régional", "FT Régional"],
  ["FT Départemental", "FT Départemental"],
  ["inconnu (table Utilisateurs vide)", null],
  ["non prévu", "Profil fictif"],
];

// Les objets du bac a sable n'ont pas le prototype de l'hote.
const plain = (value) => JSON.parse(JSON.stringify(value));

function enColonnes(lignes) {
  const noms = new Set(["id"]);
  lignes.forEach((l) => Object.keys(l).forEach((nom) => noms.add(nom)));
  return Object.fromEntries([...noms].map((nom) => [nom, lignes.map((l) => l[nom])]));
}

const ENTITES = {amp: "&", lt: "<", gt: ">", quot: "\"", nbsp: " "};
const decoder = (texte) => texte.replace(/&(#\d+|amp|lt|gt|quot|nbsp);/g,
  (tout, code) => (code[0] === "#" ? String.fromCharCode(Number(code.slice(1))) : ENTITES[code]));
// Le texte que la personne lit : sans les balises, entites traduites.
const texteAffiche = (html) => decoder(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
// Le contenu d'un element simple (sans element du meme nom a l'interieur), repere par son id.
const contenuDe = (html, balise, id) => {
  const trouve = new RegExp(`<${balise}\\b[^>]*\\sid="${id}"[^>]*>([\\s\\S]*?)</${balise}>`).exec(html);
  assert.ok(trouve, `l'élément #${id} est dans la fenêtre`);
  return trouve[1];
};
const serrer = (html) => html.replace(/>\s+</g, "><").trim();

// Elements qui n'existent que si le HTML de la fenetre d'ajout les contient.
const IDS_FENETRE = ["addActionDialog", "addActionForm", "addActionName", "addActionDispositif",
  "addActionClub", "addActionMessage", "submitAddAction", "cancelAddAction"];

// Charge le widget et rend de quoi manipuler la page.
//   profil : valeur de Utilisateurs.Profil, ou null (table vide) ;
//   agence : valeur de Utilisateurs.Agence pour un compte d'agence (0 = vide).
async function ouvrirPage({profil = AGENCE, agence = 5, agences = AGENCES, clubs = CLUBS, clubsRefuses = false} = {}) {
  const donnees = {
    Agences: agences,
    Dispositifs: DISPOSITIFS,
    Structures: clubs,
    Utilisateurs: profil === null ? [] : [{id: 1, Email: "compte@exemple.fr", Profil: profil, Agence: profil === AGENCE ? agence : 0}],
  };

  let actif = null;
  let fenetre = new Map();
  let contenu = "";

  const memorise = (element) => {
    element.ecouteurs = {};
    element.addEventListener = (type, fonction) => { element.ecouteurs[type] = fonction; };
    element.removeEventListener = (type) => { delete element.ecouteurs[type]; };
    element.focus = () => { actif = element; };
    return element;
  };

  const hote = memorise(makeElement());
  Object.defineProperty(hote, "innerHTML", {
    get: () => contenu,
    set: (valeur) => { contenu = valeur; fenetre = new Map(); },
  });
  const boutonAjouter = memorise(makeElement());

  let premierAffichage;
  const attente = new Promise((resolve) => { premierAffichage = resolve; });
  const filtres = makeElement();
  Object.defineProperty(filtres, "innerHTML", {get: () => "", set: () => premierAffichage()});

  const w = loadWidget({
    elements: new Map([["filters", filtres], ["addActionModal", hote], ["addActionBtn", boutonAjouter]]),
    fetchTable: (nom) => (nom === "Structures" && clubsRefuses
      ? Promise.reject(new Error("Refus fictif"))
      : Promise.resolve(enColonnes(donnees[nom] || []))),
  });
  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("le widget n'a jamais affiché ses filtres")), 3000);
  });
  try { await Promise.race([attente, delai]); } finally { clearTimeout(minuteur); }

  const origine = w.document.getElementById;
  w.document.getElementById = (id) => {
    if (!IDS_FENETRE.includes(id)) return origine(id);
    if (!contenu.includes(`id="${id}"`)) return null;
    if (!fenetre.has(id)) fenetre.set(id, memorise(makeElement()));
    return fenetre.get(id);
  };
  const corps = w.document.body;
  actif = corps;
  Object.defineProperty(w.document, "activeElement", {get: () => actif, configurable: true});
  corps.contains = (element) => element === boutonAjouter || element === corps || [...fenetre.values()].includes(element);

  const envois = [];
  w.grist.docApi.applyUserActions = async (operations) => { envois.push(plain(operations)); return {retValues: [90]}; };

  return {
    w, envois, boutonAjouter, corps, hote,
    html: () => contenu,
    focus: () => actif,
    el: (id) => w.document.getElementById(id),
    // Le clic sur « Ajouter une action », par l'ecouteur que le script a pose.
    cliquerAjouter: () => boutonAjouter.ecouteurs.click({preventDefault() {}}),
  };
}

function saisir(page, {nom, dispositif, club}) {
  page.el("addActionName").value = nom;
  page.el("addActionDispositif").value = dispositif;
  page.el("addActionClub").value = club;
}

const soumettre = (page) => page.w.submitAddAction({preventDefault() {}});

// ---------------------------------------------------------------------------
// 1 a 3. newActionFields (fonction pure).
// ---------------------------------------------------------------------------

const {newActionFields} = loadWidget();

test("agence avec identifiant : exactement Intitule, Dispositif, Club, Statut et Agence", () => {
  // Échoue si Agence manque, porte une autre valeur, ou si un champ de base est changé ou ajouté.
  const champs = newActionFields(SAISIE, AGENCE, 5);
  assert.deepEqual(plain(champs), {...CHAMPS_DE_BASE, Agence: 5});
  assert.deepEqual(Object.keys(champs).sort(), ["Agence", "Club", "Dispositif", "Intitule", "Statut"]);
});

test("agence : ni Budget, ni Ouvert_au_financement, ni Corbeille, ni Cofinancements, même s'ils sont dans la saisie", () => {
  // Échoue si la saisie est recopiée en bloc dans les champs envoyés, ou si une valeur par défaut est ajoutée.
  const saisie = {...SAISIE, budget: "9999", Budget: 9999, Ouvert_au_financement: true, Corbeille: true, Cofinancements: [1]};
  const champs = newActionFields(saisie, AGENCE, 5);
  for (const interdit of ["Budget", "Ouvert_au_financement", "Corbeille", "Cofinancements"]) {
    assert.ok(!(interdit in champs), interdit);
  }
  assert.equal(Object.keys(champs).length, 5);
});

for (const [nom, identifiant] of [
  ["absent", undefined], ["null", null], ["vide", ""], ["égal à 0", 0], ["un texte non numérique", "abc"],
  ["la valeur « inconnu »", "inconnu"], ["négatif", -1], ["à virgule", 1.5], ["NaN", NaN],
]) {
  test(`agence avec identifiant ${nom} : seulement {agenceInconnue: true}`, () => {
    // Échoue si l'action est préparée sans agence (ou avec une agence invalide) au lieu d'être bloquée.
    assert.deepEqual(plain(newActionFields(SAISIE, AGENCE, identifiant)), {agenceInconnue: true});
  });
}

test("agence sans le troisième argument : seulement {agenceInconnue: true}", () => {
  // Échoue si un identifiant par défaut est inventé quand rien n'est fourni.
  assert.deepEqual(plain(newActionFields(SAISIE, AGENCE)), {agenceInconnue: true});
});

for (const profil of ["FT National", "FT Régional", "FT Départemental", "inconnu", "Profil fictif", undefined]) {
  test(`profil ${profil || "absent"} : les quatre champs d'avant, sans Agence, même avec un identifiant d'agence`, () => {
    // Échoue si Agence est ajoutée hors du profil agence, ou si ce profil est bloqué faute d'identifiant.
    for (const identifiant of [5, undefined, 0]) {
      const champs = newActionFields(SAISIE, profil, identifiant);
      assert.ok(!("Agence" in champs));
      assert.deepEqual(plain(champs), CHAMPS_DE_BASE);
    }
  });
}

// ---------------------------------------------------------------------------
// 4. submitAddAction : ce que Grist recoit.
// ---------------------------------------------------------------------------

test("agence : valider envoie un seul AddRecord, avec Agence dans la même opération", async () => {
  // Échoue si l'action est créée puis complétée par un UpdateRecord, si Agence manque,
  // ou si ce n'est pas l'identifiant de l'agence de la personne connectée (ici 6).
  const page = await ouvrirPage({agence: 6});
  page.cliquerAjouter();
  saisir(page, SAISIE);
  await soumettre(page);
  assert.deepEqual(page.envois, [[["AddRecord", "Actions", null, {...CHAMPS_DE_BASE, Agence: 6}]]]);
});

test("agence inconnue : même avec un formulaire rempli, rien n'est envoyé à Grist", async () => {
  // Échoue si le contrôle agenceInconnue est retiré de submitAddAction
  // ({agenceInconnue: true} ou une action sans agence partirait vers Grist).
  const page = await ouvrirPage({agence: 0});
  // La fenêtre normale ne s'ouvre pas pour ce compte : on pose le formulaire à la main.
  page.hote.innerHTML = page.w.addActionModalHtml();
  saisir(page, SAISIE);
  await soumettre(page);
  assert.deepEqual(page.envois, []);
});

for (const [nom, profil] of AUTRES_PROFILS) {
  test(`profil ${nom} : valider envoie la même opération qu'avant, sans Agence`, async () => {
    // Échoue si Agence est ajoutée pour ce profil, ou si une seconde opération apparaît.
    const page = await ouvrirPage({profil});
    page.cliquerAjouter();
    saisir(page, SAISIE);
    await soumettre(page);
    assert.deepEqual(page.envois, [[["AddRecord", "Actions", null, CHAMPS_DE_BASE]]]);
  });
}

// ---------------------------------------------------------------------------
// 5. Rappel de l'agence dans la fenetre d'ajout.
// ---------------------------------------------------------------------------

// Ce qui precede le premier champ, dans la zone des champs.
function rappel(html) {
  const debut = html.indexOf("<div class=\"add-action-fields\">");
  const premierChamp = html.indexOf("<div class=\"edit-field\">");
  assert.ok(debut >= 0 && premierChamp > debut);
  return html.slice(debut + "<div class=\"add-action-fields\">".length, premierChamp);
}

for (const [agence, nom] of [[5, "AGENCE FICTIVE NORD"], [6, "AGENCE FICTIVE SUD"]]) {
  test(`agence ${nom} : « Agence : <nom> » est écrit au-dessus de « Nom de l'action »`, async () => {
    // Échoue si le rappel manque, nomme une autre agence, ou est placé après le champ du nom.
    const page = await ouvrirPage({agence});
    page.cliquerAjouter();
    assert.equal(texteAffiche(rappel(page.html())), `Agence : ${nom}`);
    assert.ok(page.html().indexOf(nom) < page.html().indexOf("for=\"addActionName\""));
  });
}

test("agence : le rappel est du texte, sans liste ni champ modifiable pour l'agence", async () => {
  // Échoue si l'agence devient une liste, un champ (même caché ou désactivé) ou une zone modifiable.
  const page = await ouvrirPage();
  page.cliquerAjouter();
  assert.doesNotMatch(rappel(page.html()), /<(input|select|textarea|button|label)\b|contenteditable/);
  const controles = [...page.html().matchAll(/<(?:input|select|textarea)\b[^>]*\sid="([^"]*)"/g)].map((c) => c[1]);
  assert.deepEqual(controles, ["addActionName", "addActionDispositif", "addActionClub"]);
  assert.equal((page.html().match(/<(input|select|textarea)\b/g) || []).length, 3);
});

for (const [cas, agences] of [
  ["a un libellé vide", [{id: 5, Libelle_agence: ""}]],
  ["n'a pas de colonne libellé", [{id: 5}]],
  ["est introuvable dans la table Agences", [{id: 6, Libelle_agence: "AGENCE FICTIVE SUD"}]],
]) {
  test(`agence : « Agence : non renseignée » quand l'agence ${cas}`, async () => {
    // Échoue si le texte de remplacement manque (vide, « undefined », numéro, ou nom d'une autre agence).
    const page = await ouvrirPage({agences});
    page.cliquerAjouter();
    assert.equal(texteAffiche(rappel(page.html())), "Agence : non renseignée");
  });
}

test("agence : un nom d'agence qui contient du HTML est affiché comme du texte, pas interprété", async () => {
  // Échoue si escapeHtml est retiré du rappel (une balise <img> serait créée dans la fenêtre).
  const nom = "<img src=x onerror=\"alert(1)\"> & l'agence";
  const page = await ouvrirPage({agences: [{id: 5, Libelle_agence: nom}]});
  page.cliquerAjouter();
  assert.ok(!page.html().includes("<img"));
  assert.ok(rappel(page.html()).includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; l&#39;agence"));
});

// ---------------------------------------------------------------------------
// 6. Fenetre « Ajout impossible ».
// ---------------------------------------------------------------------------

const IMPOSSIBLES = [
  ["aucun club rattaché", {clubs: []}, MESSAGE_AUCUN_CLUB],
  ["seulement un club sans nom", {clubs: [{id: 7, Nom: ""}]}, MESSAGE_AUCUN_CLUB],
  ["liste des clubs illisible", {clubsRefuses: true}, MESSAGE_CLUBS_ILLISIBLES],
  ["agence inconnue", {agence: 0}, MESSAGE_AGENCE_INCONNUE],
];

for (const [cas, options, message] of IMPOSSIBLES) {
  test(`agence, ${cas} : le bouton « Ajouter une action » reste affiché et actif`, async () => {
    // Échoue si le widget masque ou grise le bouton après le chargement.
    const page = await ouvrirPage(options);
    assert.equal(page.boutonAjouter.classList.contains("is-hidden"), false);
    assert.equal(page.boutonAjouter.hidden, false);
    assert.equal(page.boutonAjouter.disabled, false);
    assert.equal(page.boutonAjouter.getAttribute("disabled"), null);
    assert.equal(page.boutonAjouter.getAttribute("hidden"), null);
    const balise = /<button\b[^>]*id="addActionBtn"[^>]*>/.exec(HTML_PAGE)[0];
    assert.doesNotMatch(balise, /is-hidden|\shidden|\sdisabled/);
  });

  test(`agence, ${cas} : au clic, « Ajout impossible » avec le message exact et un seul bouton « Fermer »`, async () => {
    // Échoue si le formulaire s'ouvre à la place, si le message est celui d'un autre cas ou reformulé,
    // ou si un second bouton (« Valider », « Annuler ») apparaît.
    const page = await ouvrirPage(options);
    page.cliquerAjouter();
    const html = page.html();
    assert.equal(texteAffiche(contenuDe(html, "h2", "addActionTitle")), TITRE_IMPOSSIBLE);
    assert.equal(texteAffiche(contenuDe(html, "p", "addActionText")), message);
    const boutons = html.match(/<button\b[\s\S]*?<\/button>/g) || [];
    assert.equal(boutons.length, 1);
    assert.equal(texteAffiche(boutons[0]), "Fermer");
    assert.doesNotMatch(html, /<(form|input|select|textarea)\b/);
    assert.equal(page.el("addActionForm"), null);
    assert.equal(page.el("addActionName"), null);
    assert.deepEqual(page.envois, []);
  });
}

test("agence : la fenêtre « Ajout impossible » est annoncée comme une alerte, reliée à son titre et à son message", async () => {
  // Échoue si role="alertdialog", aria-modal ou les liens vers le titre et le texte sont retirés.
  const page = await ouvrirPage({clubs: []});
  page.cliquerAjouter();
  const balise = /<div\b[^>]*id="addActionDialog"[^>]*>/.exec(page.html())[0];
  for (const attendu of ["role=\"alertdialog\"", "aria-modal=\"true\"", "aria-labelledby=\"addActionTitle\"", "aria-describedby=\"addActionText\""]) {
    assert.ok(balise.includes(attendu), attendu);
  }
});

// ---------------------------------------------------------------------------
// 7. Clavier.
// ---------------------------------------------------------------------------

for (const [cas, options] of IMPOSSIBLES) {
  test(`agence, ${cas} : le focus va sur « Fermer » à l'ouverture`, async () => {
    // Échoue si le focus reste sur la page ou vise #addActionName, absent de cette fenêtre.
    const page = await ouvrirPage(options);
    page.cliquerAjouter();
    assert.ok(page.focus() === page.el("cancelAddAction"));
  });

  test(`agence, ${cas} : après « Fermer », la fenêtre est vidée et le focus revient sur « Ajouter une action »`, async () => {
    // Échoue si « Fermer » n'est pas relié, ou si le focus est rendu à l'élément actif avant le clic
    // (ici le corps de la page, comme dans Safari) au lieu du bouton.
    const page = await ouvrirPage(options);
    assert.ok(page.focus() === page.corps);
    page.cliquerAjouter();
    page.el("cancelAddAction").ecouteurs.click();
    assert.equal(page.html(), "");
    assert.equal(page.w.state.addActionOpen, false);
    assert.ok(page.focus() === page.boutonAjouter);
  });

  test(`agence, ${cas} : Échap ferme la fenêtre et le focus revient sur « Ajouter une action »`, async () => {
    // Échoue si l'écouteur du clavier n'est pas posé sur cette fenêtre, ou si le focus est perdu.
    const page = await ouvrirPage(options);
    page.cliquerAjouter();
    let annule = false;
    page.hote.ecouteurs.keydown({key: "Escape", preventDefault() { annule = true; }});
    assert.equal(annule, true);
    assert.equal(page.html(), "");
    assert.equal(page.w.state.addActionOpen, false);
    assert.ok(page.focus() === page.boutonAjouter);
  });
}

// ---------------------------------------------------------------------------
// 8. Non-regression pour les autres profils.
// ---------------------------------------------------------------------------

const champ = (id, libelle, controle, message) => "<div class=\"edit-field\">"
  + `<label class="form-label" for="${id}">${libelle}<span class="required">&nbsp;*</span></label>`
  + `${controle}<div class="invalid-feedback" id="${id}Error">${message}</div></div>`;

const liste = (id, options) => `<select class="form-control" id="${id}" name="${id}" required aria-describedby="${id}Error">${options}</select>`;

// La fenetre entiere, element par element et dans l'ordre.
const fenetreHabituelle = (optionsClubs) => "<div class=\"modal-backdrop fade show\"></div>"
  + "<div class=\"modal fade show\" id=\"addActionDialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"addActionTitle\" tabindex=\"-1\">"
  + "<div class=\"modal-dialog\"><form class=\"modal-content\" id=\"addActionForm\" novalidate>"
  + "<div class=\"modal-header\"><h2 class=\"modal-title\" id=\"addActionTitle\">Ajout d'une action</h2></div>"
  + "<div class=\"modal-body\">"
  + "<div class=\"alert alert-error is-hidden\" id=\"addActionMessage\" role=\"alert\" aria-live=\"assertive\"><p class=\"alert-content\"></p></div>"
  + "<div class=\"add-action-fields\">"
  + champ("addActionName", "Nom de l'action",
    "<input class=\"form-control\" id=\"addActionName\" name=\"addActionName\" required aria-describedby=\"addActionNameError\" autocomplete=\"off\">",
    "Saisissez le nom de l&#39;action.")
  + champ("addActionDispositif", "Dispositif", liste("addActionDispositif",
    "<option value=\"\" selected disabled>Choisir un dispositif</option>"
    + "<option value=\"3\">Dispositif Alpha</option><option value=\"4\">Dispositif Beta</option>"), "Choisissez un dispositif.")
  + champ("addActionClub", "Club", liste("addActionClub",
    `<option value="" selected disabled>Choisir un club</option>${optionsClubs}`), "Choisissez un club.")
  + "</div></div><div class=\"modal-footer\">"
  + "<button type=\"button\" class=\"btn btn-secondary\" id=\"cancelAddAction\"><span class=\"btn-content\">Annuler</span></button>"
  + "<button type=\"submit\" class=\"btn btn-primary\" id=\"submitAddAction\"><span class=\"btn-content\">Valider</span></button>"
  + "</div></form></div></div>";

const OPTIONS_CLUBS = "<option value=\"8\">Association Inventée</option><option value=\"7\">Club Imaginaire</option>";

for (const [nom, profil] of AUTRES_PROFILS) {
  for (const [cas, options, optionsClubs] of [
    ["avec des clubs", {}, OPTIONS_CLUBS],
    ["avec une liste de clubs vide", {clubs: []}, ""],
    ["avec une liste de clubs illisible", {clubsRefuses: true}, ""],
  ]) {
    test(`profil ${nom}, ${cas} : la fenêtre d'ajout habituelle, sans rappel d'agence ni « Ajout impossible »`, async () => {
      // Échoue si un élément est ajouté, retiré ou déplacé pour ce profil (rappel « Agence : »,
      // fenêtre « Ajout impossible »), ou si le focus ne va plus sur « Nom de l'action ».
      const page = await ouvrirPage({profil, ...options});
      page.cliquerAjouter();
      assert.equal(serrer(page.html()), fenetreHabituelle(optionsClubs));
      assert.ok(page.focus() === page.el("addActionName"));
    });
  }
}

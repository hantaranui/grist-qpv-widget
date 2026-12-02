# Note UX — Profil « FT Agence » dans le tableau de bord

Widget : tableau de bord (src/actions-dashboard/). Sprint : E11 (docs/backlog.md).
Statut : Validée par Hanta le 01/12/2026. Ses décisions du 01/12/2026 sont intégrées (§9).
Cette note dit seulement ce que voit l'utilisateur.
Skill UI/UX : aucun skill présent dans .claude/skills/.

## 1. L'utilisateur

- Qui : un agent d'une agence France Travail. Un seul profil, une seule agence.
- Ce qu'il veut : voir les actions de son agence, les suivre, les mettre à jour, en ajouter.
- Principe : ce qui ne lui est pas permis est MASQUÉ, jamais grisé. Ce qu'il peut consulter sans modifier est affiché en texte.
- « Masqué » veut dire : l'élément n'est pas créé dans la page (à préférer), ou porte la classe `is-hidden`. Il n'est ni visible, ni atteignable au clavier, ni lu par un lecteur d'écran.
- Les écrans des autres profils ne changent pas.

## 2. Parcours

### 2.1 Voir ses actions

1. L'agent ouvre le tableau de bord. La liste montre les actions de son agence.
2. Au besoin, il déplie « Filtres » ou « Synthèse », trie une colonne, ou clique sur « Exporter (CSV) ».

Les éléments masqués ne doivent pas apparaître puis disparaître au chargement.

### 2.2 Ouvrir une fiche

1. Clic sur « Modifier » sur la ligne de l'action.
2. La fiche s'ouvre, le focus va sur « Intitulé de l'action » (comportement actuel).

### 2.3 Modifier une action

1. Ouvrir la fiche.
2. Modifier les champs des cartes « Action » et « Statut ».
3. Pour « Non retenue », choisir la « Raison du refus » (obligatoire, comme aujourd'hui).
4. Clic sur « Enregistrer ». Retour à la liste.

Rien du bloc Financement ni de l'agence n'est renvoyé à l'enregistrement.

### 2.4 Ajouter une action

1. Clic sur « Ajouter une action ».
2. Saisir le nom, choisir le dispositif, choisir un club du territoire de l'agence.
3. Clic sur « Valider ». L'action est créée avec l'agence de l'utilisateur et le statut « A confirmer ».
4. La fiche de l'action s'ouvre (comportement actuel).

## 3. Écrans

### 3.1 Liste

Objectif : repérer et ouvrir une action de son agence.

| Élément                                                               | Pour l'agence           |
| ----------------------------------------------------------------------- | ----------------------- |
| Titre « Actions d'insertion par le sport »                            | Affiché                |
| « Exporter (CSV) » (`#exportBtn`)                                   | Affiché                |
| « Ajouter une action » (`#addActionBtn`)                            | Affiché                |
| Colonnes Agence (avec DD et DR), MEE, Club, Action, Statut, Financement | Affichées, inchangées |
| Menus de tri                                                            | Inchangés              |
| « Modifier » sur chaque ligne                                         | Affiché                |

Contenu dans l'ordre : en-tête et boutons, filtres, synthèse, tableau.

Messages :

- Filtres sans résultat : « Aucune action ne correspond aux filtres. » (inchangé).
- Agence sans aucune action : « Aucune action pour votre agence pour le moment. » (décision 6). Il s'affiche à la place du message des filtres, sous les en-têtes du tableau, quand la liste complète (avant les filtres) est vide après le chargement. Il est aussi annoncé aux lecteurs d'écran (HTML au §5.5).
- Lecture impossible : « Impossible de lire les tables Grist. Vérifiez que le widget a l'accès complet. » (inchangé).

Mobile : inchangé (le tableau défile horizontalement).

### 3.2 Filtres

Objectif : réduire la liste.

| Filtre                                                         | Pour l'agence |
| -------------------------------------------------------------- | ------------- |
| Numéro Osiris, Code MEE et case « Sans code MEE »           | Affichés     |
| Direction régionale (DR) (`#filter-dr`)                     | Masqué       |
| Direction départementale (DD) (`data-filter-search="dd"`)   | Masqué       |
| Agence (`data-filter-search="agency"`)                       | Masqué       |
| Fédération, Club, Dispositif, Statut, Financeur, Financement | Affichés     |
| « Réinitialiser », « Déplier » / « Replier »           | Affichés     |

Pourquoi masquer DR, DD et Agence : chacun ne proposerait en principe qu'une seule valeur, donc ne filtrerait rien. Les masquer raccourcit la zone et le parcours au clavier. L'agence, la DD et la DR restent lisibles dans la première colonne.

Règle : le bloc entier est masqué (libellé et champ, `div.filter-field`). Une valeur gardée en session pour `dr`, `dd` ou `agency` est ignorée et retirée : aucun filtre invisible ne doit agir sur la liste.

Mobile : la grille des filtres se réorganise seule, sans trou.

### 3.3 Synthèse

Objectif : vue d'ensemble des actions affichées.

Tout reste affiché et inchangé : « actions », « financement global », « Financeurs », « Répartition par statut », « Répartition par dispositif », « Répartition par fédération » et son bouton « Autres fédérations ». Les chiffres portent sur les actions que l'agence voit, après filtres. La synthèse reste repliée à l'ouverture.

### 3.4 Export CSV

Objectif : récupérer la liste filtrée.

Même bouton, même nom de fichier (`actions-insertion-sport.csv`), mêmes colonnes dans le même ordre : Agence, DD, DR, MEE (si la colonne existe), Club, Fédération, Action, Dispositif, Participants, Public, Ville, Statut, Date, Budget, Montant cofinancé, Financeurs, Raison du refus. Seules les lignes affichées à l'agence sont exportées. Les colonnes de financement restent : l'agence peut les consulter.

### 3.5 Fiche d'une action

Objectif : mettre à jour son action et consulter son financement.

| Élément                                                                                                     | Identifiant                                                                                                                                                           | Pour l'agence                                                                  |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| « Supprimer »                                                                                               | `#deleteAction`                                                                                                                                                     | Masqué. La fenêtre de suppression (`#deleteActionModal`) ne s'ouvre jamais |
| « Annuler », « Enregistrer »                                                                              | `#cancelEdit`, `#saveEdit`                                                                                                                                        | Affichés                                                                      |
| Intitulé de l'action, Code MEE, Dispositif, Format, Nombre de participants, Public, Ville, Lieu, Commentaire | `#editTitle`, `#editCodeMee`, `#editDispositif`, `#editFormat`, `#editParticipants`, `#publicToggle`, `#editVille`, `#editLieu`, `#editCommentaire` | Modifiables                                                                    |
| Agence (liste déroulante)                                                                                    | `#editAgency`                                                                                                                                                       | Masquée, remplacée par du texte                                              |
| DD, DR                                                                                                        | `#editDd`, `#editDr`                                                                                                                                              | Affichées comme aujourd'hui                                                   |
| Club, Fédération                                                                                            |                                                                                                                                                                       | Texte, comme aujourd'hui                                                       |
| Assurance RC Pro, « Gérer l'assurance »                                                                    | `#rcProGerer`                                                                                                                                                       | Comme les autres profils                                                       |
| Statut (les cinq, dont « Annulée » et « Non retenue »), période, date, raison du refus                  | `[name="editStatus"]`, `#editRaisonRefus`                                                                                                                         | Modifiables                                                                    |
| Budget total (€)                                                                                             | `#editBudget`                                                                                                                                                       | Lecture seule (texte)                                                          |
| Ouvert au financement                                                                                         | `#editOpenToFunding`                                                                                                                                                | Lecture seule (« Oui » ou « Non »)                                         |
| Financeur, Montant, Statut de versement                                                                       | `.finance-select`, `.finance-amount`, `.finance-status`                                                                                                         | Lecture seule (tableau)                                                        |
| « + Ajouter un financeur »                                                                                  | `#addFinance`                                                                                                                                                       | Masqué                                                                        |
| « Retirer »                                                                                                 | `.finance-remove`                                                                                                                                                   | Masqué                                                                        |
| Financé, Reste à financer, barre de progression                                                             | `#editFinanced`, `#editRemaining`, `#editProgress`                                                                                                              | Affichés, inchangés                                                          |
| Convention                                                                                                    | `#conventionBloc`                                                                                                                                                   | Comme les autres profils                                                       |

Maquette (ordre d'affichage) :

```
 Titre de l'action                          [Annuler] [Enregistrer]

 ACTION                              AGENCE
  Intitulé de l'action *              Agence : <libellé de l'agence>
  Code MEE        Dispositif          DD : <nom>
  Format          Participants        DR : <nom>
  Public          Ville              CLUB
  Lieu                                Club : <nom>
  Commentaire                         Fédération : <nom>
                                      Assurance RC Pro : ... [Gérer l'assurance]

 STATUT                              FINANCEMENT   Financé : 3 000 €  [barre]  Reste à financer : 9 000 €
  ( ) A confirmer ...                 Budget total : 12 000 €    Ouvert au financement : Oui
                                      Financeur          Montant     Statut de versement
                                      <nom complet>      3 000 €     Versé

 CONVENTION (inchangé)
```

Textes exacts :

- Agence : « Agence : » suivi du libellé ; si vide, « Agence : non renseignée ».
- « Budget total : » suivi du montant au format actuel (« 12 000 € »). Budget à zéro : « 0 € ».
- « Ouvert au financement : Oui » ou « Ouvert au financement : Non ».
- En-têtes : « Financeur », « Montant », « Statut de versement ».
- Aucun financeur : « Aucun financeur ajouté. » (texte actuel), sans tableau.
- Statut de versement vide : tiret visible, « Statut de versement non renseigné » pour les lecteurs d'écran.
- Hors de la fiche, liste vide d'une agence : « Aucune action pour votre agence pour le moment. » (§3.1).
- Hors de la fiche, fenêtre « Ajout impossible » quand l'agence de la personne n'est pas connue : « Votre compte n'est pas rattaché à une agence. Contactez l'équipe du tableau de bord. » (§3.7).

Messages :

- Raison manquante : « La raison du refus est obligatoire pour le statut « Non retenue ». » (inchangé). Pour une action « Non retenue » sans raison, quand l'agence n'a rien changé : à vérifier à la recette : la liste « Raison » étant obligatoire, le navigateur peut bloquer l'enregistrement avec son propre message.
- Succès : retour à la liste (inchangé).
- Échec de l'enregistrement : inchangé ; l'évolution de ce message est hors de ce périmètre (décision 10).

Mobile (900 px et moins, point de rupture actuel) : une seule colonne, dans l'ordre Action, Agence, Club, Statut, Financement, Convention. Les boutons d'en-tête passent sous le titre. Dans le Financement, « Budget total » et « Ouvert au financement » passent à la ligne ; les noms longs de financeurs se coupent sur plusieurs lignes, jamais tronqués. Les trois en-têtes du tableau restent affichés. Vérifier que la ligne « Financé / Reste à financer » de l'en-tête de carte ne déborde pas.

### 3.6 Fenêtre « Ajout d'une action »

Objectif : créer une action avec le minimum de saisie.

```
 Ajout d'une action
  Agence : <libellé de l'agence>
  Nom de l'action *    [                      ]
  Dispositif *         [Choisir un dispositif v]
  Club *               [Choisir un club       v]
                                        [Annuler] [Valider]
```

- L'agence est rappelée en texte (décision 3). Ce n'est pas un champ : elle est affectée automatiquement.
- Clubs proposés (`#addActionClub`) : la liste ne contient que les clubs de l'agence parce que les droits de Grist la limitent ; le widget ne la filtre pas. Il propose les clubs reçus qui ont un nom, classés par nom.
- Un club rattaché à plusieurs agences est proposé à chacune d'elles (à tester à la recette).
- Aucune phrase d'aide sous le champ « Club » (décision 14).
- Aucun club n'est présélectionné, même s'il n'y en a qu'un (comportement actuel).
- Messages inchangés : « Saisissez le nom de l'action. », « Choisissez un dispositif. », « Choisissez un club. », « L'ajout n'a pas abouti : … ».
- Succès : la fenêtre se ferme, la fiche s'ouvre.
- Mobile : fenêtre actuelle, champs sur une colonne.

### 3.7 Fenêtre « Ajout impossible »

Cas « aucun club disponible ». La liste des clubs a été lue, mais aucun club n'est rattaché à l'agence. La fenêtre s'ouvre sans formulaire, sur le modèle de « Suppression impossible » :

```
 Ajout impossible
  Aucun club n'est rattaché à votre agence : vous ne pouvez pas ajouter d'action
  pour le moment. Contactez l'équipe du tableau de bord pour faire vérifier le
  rattachement des clubs.
                                                               [Fermer]
```

- Ce que fait l'utilisateur : il ferme (bouton ou Échap), le focus revient sur « Ajouter une action ». Il contacte l'équipe, puis recharge la page une fois le rattachement corrigé.
- Aucun champ, aucun « Valider ».

Cas distinct, la liste des clubs n'a pas pu être lue (même fenêtre, même titre) :
« La liste des clubs n'a pas pu être chargée. Rechargez la page. Si le problème continue, contactez l'équipe du tableau de bord. »

Cas distinct, l'agence de la personne n'est pas connue (son compte est reconnu comme celui d'une agence, mais aucune agence n'y est rattachée ; même fenêtre, même titre, même bouton « Fermer ») :
« Votre compte n'est pas rattaché à une agence. Contactez l'équipe du tableau de bord. »
Ce cas est examiné avant les deux autres.

### 3.8 Autres écrans

Liste des clubs, fiche club, contacts, convention, assurance RC Pro : rien de nouveau à concevoir ; ils sont limités au territoire de l'agence. Le représentant de l'agence reste saisi à la main.

Cas particuliers à connaître :

- Convention : le message « Renseignez l'agence de l'action dans sa fiche. » demanderait à l'agence une saisie qu'elle ne peut pas faire. Il ne doit pas se produire, puisque ses actions ont une agence. Aucun changement proposé.
- Ouverture d'une action depuis la fiche d'un club : si l'action n'est pas dans la liste de l'agence, la liste s'affiche sans message (comportement actuel). Aucun changement proposé.
- Suppression d'un contact : elle reste proposée à l'agence, avec sa confirmation actuelle (décision 11).

## 4. Présentation de la lecture seule

- Une valeur en lecture seule est du texte ordinaire : libellé en gras, puis la valeur (même présentation que « Club : … » aujourd'hui). Pas de cadre de champ, pas de gris, pas d'italique, pas de bouton désactivé.
- Le bloc se distingue d'un champ modifiable parce qu'il n'a ni champ, ni case, ni bouton. Un lecteur d'écran lit chaque libellé suivi de sa valeur. La différence ne repose pas sur la couleur.
- Le texte garde la couleur normale (`--ink`), pas la couleur atténuée.

Accessibilité du bloc Financement :

- La carte est une région nommée « Financement » (`aria-labelledby`).
- Les financeurs sont dans un vrai tableau avec un titre masqué (`caption` en `sr-only`) et des en-têtes `scope="col"`. Un lecteur d'écran annonce ainsi la colonne de chaque valeur. Le nom du financeur est l'en-tête de ligne (`scope="row"`).
- Clavier : le bloc ne contient aucun élément cliquable, la touche Tab le saute. C'est voulu. La lecture se fait avec les flèches du lecteur d'écran. Ne pas ajouter de `tabindex`.
- La barre de progression garde `role="progressbar"` et son nom « Part du budget couverte » ; les montants sont aussi écrits en toutes lettres à côté.

## 5. Composants du design system et HTML

Univers « Outils agent ». Aucune couleur, police ni espacement nouveau.

Composant manquant : la page d'accueil du site ne présente aucune « liste de définition » ni composant « fiche en lecture seule ». Le plus proche pour les paires libellé / valeur est la présentation déjà utilisée dans la carte Club. La variante de champ en lecture seule existe, mais elle n'est pas retenue : texte et tableau (décision 2).

### 5.1 Agence en texte

Structure existante du widget (classe `agency-summary`) :

```html
<div class="agency-summary">
  <div><strong>Agence :</strong> <span>Libellé de l'agence</span></div>
  <div><strong>DD :</strong> <span id="editDd">Nom</span></div>
  <div><strong>DR :</strong> <span id="editDr">Nom</span></div>
</div>
```

### 5.2 Bloc Financement en lecture seule

Page du tableau : https://designsystem.francetravail.io/components/detail/table--default.html

HTML réellement utilisé (`financeLectureHtml` et `renderEdit` dans `src/actions-dashboard/script.js`) ; les montants et les noms sont des exemples. C'est un `<table>` simple, avec un titre masqué (`caption` en `sr-only`) et des en-têtes `th` avec `scope`.

`finance-lecture` est une classe du projet (`style.css`) : elle annule, pour ce seul tableau, la largeur minimale des tableaux, les capitales des en-têtes et le survol des lignes.

```html
<section class="edit-card finance-card" aria-labelledby="financeTitle">
  <div class="section-head"><span id="financeTitle">Financement</span><!-- finance-summary actuel, inchangé --></div>
  <div class="finance-open">
    <div><strong>Budget total :</strong> 12 000 €</div>
    <div><strong>Ouvert au financement :</strong> Oui</div>
  </div>
  <div class="finance-editor">
    <table class="finance-lecture">
      <caption class="sr-only">Financeurs de l'action</caption>
      <thead>
        <tr>
          <th scope="col">Financeur</th>
          <th scope="col">Montant</th>
          <th scope="col">Statut de versement</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Nom complet du financement</th>
          <td>3 000 €</td>
          <td>Versé</td>
        </tr>
        <tr>
          <th scope="row">Nom complet d'un autre financement</th>
          <td>1 000 €</td>
          <td><span aria-hidden="true">—</span><span class="sr-only">Statut de versement non renseigné</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

Sans financeur : à la place du tableau, `<div class="finance-empty">Aucun financeur ajouté.</div>`.

### 5.3 Fenêtre d'ajout : champ Club

Le champ est le même pour tous les profils, sans phrase d'aide (décision 14).

```html
<div class="edit-field">
  <label class="form-label" for="addActionClub">Club<span class="required"> *</span></label>
  <select class="form-control" id="addActionClub" name="addActionClub" required aria-describedby="addActionClubError">
    <option value="" selected disabled>Choisir un club</option>
  </select>
  <div class="invalid-feedback" id="addActionClubError">Choisissez un club.</div>
</div>
```

### 5.4 Fenêtre « Ajout impossible »

Modale : https://designsystem.francetravail.io/components/detail/modal--default.html (le site montre le composant `ft-modal` ; on garde la structure à classes déjà utilisée par le widget).
Bouton : https://designsystem.francetravail.io/components/detail/button--primary.html

```html
<div class="modal-backdrop fade show"></div>
<div class="modal fade show" id="addActionDialog" role="alertdialog" aria-modal="true" aria-labelledby="addActionTitle" aria-describedby="addActionText" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header"><h2 class="modal-title" id="addActionTitle">Ajout impossible</h2></div>
      <div class="modal-body">
        <p id="addActionText">Aucun club n'est rattaché à votre agence : vous ne pouvez pas ajouter d'action pour le moment. Contactez l'équipe du tableau de bord pour faire vérifier le rattachement des clubs.</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="cancelAddAction"><span class="btn-content">Fermer</span></button>
      </div>
    </div>
  </div>
</div>
```

Le même HTML sert aux trois cas du §3.7 ; seul le texte de `#addActionText` change.

### 5.5 Liste vide d'une agence

Aucun nouvel élément : le widget réutilise le bloc `#empty` de la liste et la zone d'annonce `#rcProStatus`, déjà dans la page (`afficherMessageListeVide`).

```html
<div class="empty" id="empty">Aucune action pour votre agence pour le moment.</div>

<p class="sr-only" id="rcProStatus" role="status" aria-live="polite">Aucune action pour votre agence pour le moment.</p>
```

- Le bloc `#empty` porte la classe `is-hidden` tant que la liste affichée contient des actions.
- La zone d'annonce n'est écrite qu'une fois, pour éviter une relecture à chaque affichage, et elle est vidée dès que le message n'est plus vrai.

## 6. Règles pour dev-interface

1. Ne rien masquer pour les autres profils. Le widget ne devine pas les droits : il applique cet affichage seulement au compte reconnu « FT Agence ».
2. Appliquer le masquage avant le premier affichage, y compris à l'ouverture directe d'une fiche depuis le widget clubs.
3. Protéger les écouteurs posés dans `renderEdit` sur `#deleteAction`, `#editBudget` et `#addFinance` quand ces éléments ne sont pas créés.
4. À l'enregistrement par une agence (`saveEdit`) : `Budget` et `Ouvert_au_financement` ne sont pas envoyés, en plus de ce que prévoit déjà la tâche 3.1 pour `Agence`, `Dispositif` et les lignes de `Cofinancements`. À reprendre dans la tâche 3.1 du backlog. Détail :
   - `Budget`, `Ouvert_au_financement` : jamais envoyés (`#editBudget` et `#editOpenToFunding` ne sont pas créés, ne pas les lire).
   - `Agence` : non envoyée, le champ `#editAgency` n'est pas affiché.
   - `Dispositif` : la tâche 3.1 ne l'envoie que si le champ a été affiché ; il l'est et reste modifiable (décision 12).
   - `Cofinancements` : aucune ligne ajoutée, modifiée ou retirée.
5. Le tableau des financeurs en lecture seule n'utilise pas les classes `finance-row`, `finance-select`, `finance-amount`, `finance-status`.
6. Le tableau des financeurs en lecture seule ne doit pas hériter de la largeur minimale de 980 px que `style.css` pose sur `table`. Les autres règles générales prévues pour la liste (`table`, `th`, `td`, `tbody tr:hover` : colonnes fixes, en-têtes en capitales) sont aussi à neutraliser pour `.finance-lecture`, avec les variables existantes, sans toucher au tableau principal.
7. Fenêtre « Ajout impossible » : le focus va sur « Fermer ». Échap ferme ; le focus revient sur « Ajouter une action ».
8. Les mots « Financement », « Financeur », « Statut de versement », « Annuler », « Enregistrer », « Valider » restent les mêmes que pour les autres profils.

## 7. Ce qui n'est pas dans cette note

Le bandeau (hors dépôt), les widgets clubs et qpv-widget, les soutiens reçus.

## 8. Données utilisées pour l'agence

- Agence de l'utilisateur : `Utilisateurs.Agence` (Référence vers Agences). Le tableau de bord lit la table `Utilisateurs` pour reconnaître la personne connectée (son profil et son agence).
- Territoire d'un club : `Structures.Agence_s_` (Référence multiple vers Agences, donc une liste d'agences). Le tableau de bord ne lit pas cette colonne.

## 9. Décisions de Hanta du 01/12/2026

1. Phrase d'information du bloc Financement : supprimée par Hanta le 01/12/2026 (le bloc n'a ni champ ni bouton, elle n'apprend rien).
2. La lecture seule est présentée en texte et tableau.
3. L'agence est rappelée dans la fenêtre d'ajout.
4. Les filtres DR, DD et Agence sont masqués.
5. La colonne Agence de la liste et les colonnes Agence, DD, DR de l'export sont gardées.
6. Message quand l'agence n'a aucune action : « Aucune action pour votre agence pour le moment. ».
7. Sans club disponible, « Ajouter une action » reste affiché et l'explication apparaît au clic, avec renvoi vers « l'équipe du tableau de bord ».
8. Le budget d'une action créée par l'agence est saisi par un profil National, Régional ou Départemental. À dire dans la documentation.
9. Une action créée par erreur est passée en « Annulée » par l'agence ; l'équipe peut la supprimer si besoin. À dire dans la documentation.
10. Le message en cas d'échec d'un enregistrement ou d'un ajout est hors de ce périmètre : tâche à part.
11. La suppression d'un contact reste proposée à l'agence.
12. Le Dispositif reste modifiable par l'agence.
13. Le Code MEE reste modifiable par l'agence.
14. Les phrases d'aide inutiles sont retirées.
15. En cours de session, si la relecture de la personne échoue, le profil reconnu est gardé (confort d'affichage).
16. Une agence qui n'a rien changé ne déclenche plus d'envoi à cause d'un retour à la ligne.

## 10. Ce qui n'est pas traité

- Un message clair en cas de refus d'enregistrement, pour tous les profils : tâche à part.
- L'annonce du message « Aucune action pour votre agence pour le moment. » avec un vrai lecteur d'écran : à vérifier à la recette.

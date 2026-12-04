
# CLAUDE.md — Widgets « Actions d'insertion par le sport » : tableau de bord et clubs (widgets Grist)

## Avec qui tu travailles

Hanta, développeuse no-code (Grist). Réponds en français simple, étape par étape, et explique chaque terme technique.

## Le projet

France Travail, Partenariat simplifié : remplacer la gestion sur Excel des « actions d'insertion par le sport » par le document Grist « Partenariat Simplifié » et des widgets personnalisés.
Plusieurs dépôts (page-accueil-partenariat-simplifi-, grist-qpv-widget, Soutien_actions_widget-Grist, d'autres à venir) partagent le même document Grist. Renommer une table ou une colonne peut casser plusieurs widgets.
Modèle de données de référence : dépôt model-de-donnees-aucarre.

## Ce dépôt contient TROIS widgets. On travaille sur le tableau de bord et sur clubs.

- actions-dashboard : le tableau de bord.
- clubs : dans le périmètre pour le bandeau commun et pour la gestion des contacts dans la fiche du club (voir plus bas). Toute autre modification de clubs demande l'accord explicite de Hanta.
- qpv-widget : à ne pas modifier, sauf demande explicite de Hanta.
- Tous les widgets partagent build.js, npm test et le dossier test/. Une tâche sur un widget ne doit modifier ni les sources ni les fichiers générés des autres (qpv-widget.html, clubs.html, actions-dashboard.html, index.html).

## Le tableau de bord

Il affiche les actions d'insertion par le sport : filtres (Numéro Osiris, DR, DD, agence, fédération, club, dispositif, statut, financeur, financement), synthèse repliable avec répartitions (statut, dispositif, fédération), tableau triable des actions avec leurs cofinancements, export CSV, ajout d'une action, fiche de modification d'une action, mise à la corbeille. Une agence (profil « FT Agence ») n'a ni les filtres DR, DD et Agence, ni la mise à la corbeille (bouton « Supprimer » absent de la fiche).

- Utilisateurs : équipes France Travail connectées au document (profils FT National, FT Régional, FT Départemental, FT Agence, ANS). Chacun ne voit que les lignes que les règles d'accès du document lui permettent de voir.
  - Profil « FT Agence » : reconnu par le tableau de bord, rattaché à une seule agence, un utilisateur = un profil.
- Accès demandé : complet (grist.ready({requiredAccess: 'full'})).
- Lit les tables : Actions, Cofinancements, Agences, DD, DR, Structures, Dispositifs, Federations, Financements, Financeurs, Reponses_AAP, pour la Convention Contacts, Conventions, Modeles_convention et Campagnes (Campagnes sert à l'année de la convention), et Utilisateurs, qui sert à reconnaître la personne connectée (liste TABLES en tête de src/actions-dashboard/script.js). Une table refusée est remplacée par une liste vide, sans bloquer le widget ; pour la Convention, le refus de Conventions ou de Modeles_convention affiche l'état « Droits insuffisants ».
- Lit les choix des colonnes Actions.Statut, Actions.Public et Actions.Format : par l'API REST avec un jeton en lecture seule, sinon dans les tables _grist_Tables et _grist_Tables_column, sinon dans la liste de secours FALLBACK_CHOICES du script.
- Écrit dans Grist, par grist.docApi.applyUserActions :
  - Actions : ajout (Intitule, Dispositif, Club, Statut « A confirmer ») ; modification depuis la fiche (Intitule, Dispositif, Jauge, Format, Ville, Lieu, Commentaire, Public, Agence, Statut, Date, Periode_approx, Budget, Ouvert_au_financement, Raison_du_refus, et Code_MEE si la colonne existe) ; mise à la corbeille (Corbeille = vrai). Aucune action n'est vraiment supprimée.
    - Pour une agence : l'ajout envoie aussi Agence, dans la même opération (rien n'est envoyé si son agence n'est pas connue). L'enregistrement de la fiche n'envoie jamais Agence, Budget, Ouvert_au_financement ni aucune opération sur Cofinancements (liste CHAMPS_JAMAIS_ENVOYES_AGENCE en tête du script, qui contient aussi Club et Corbeille) ; si l'agence n'a rien changé, rien n'est envoyé.
  - Cofinancements : ajout, modification et suppression des lignes d'une action (Financement, Montant, Action, Statut_Versement).
  - Conventions (une ligne par action) : par applyUserActions, les informations saisies dans la fenêtre « Convention » (Action, Modele, Annee, Signataire_club, Representant_agence, Fonction_representant) ; par REST (PATCH sur /tables/Conventions/records, jeton d'écriture), PDF_genere + Date_generation (génération et re-génération) et PDF_signe + Date_depot (dépôt et remplacement du fichier signé), chaque paire en une seule requête. Jamais écrites : DR et DD (formules qui servent aux règles d'accès). Aucune ligne n'est supprimée.
  - Pièces jointes, par REST (POST /attachments, jeton d'écriture dans l'adresse ?auth=, credentials 'omit', en-tête X-Requested-With) : la convention générée, un document Word (.docx) fabriqué dans le navigateur avec la bibliothèque docx 9.15.2, chargée depuis jsDelivr avec empreinte SRI, seulement au clic sur « Générer » (la colonne garde le nom PDF_genere ; une convention générée auparavant peut être un PDF ; du code pdfmake reste dans le script mais n'est plus appelé), et le PDF signé déposé par l'agent (PDF seulement, 10 Mo au maximum). Les logos des modèles (Modeles_convention.Logo et Logo_partenaire) sont seulement lus, jamais écrits. Le widget ne supprime jamais une pièce jointe : l'ancien fichier remplacé reste dans Grist, non rattaché (Grist ne le nettoie pas, vérifié le 26/10/2026).
  - Structures (nouvelle écriture depuis le Sprint E5) : Assurance_RC_PDF, Assurance_RC_Date_expiration, Assurance_RC_Date_depot (dépôt et remplacement de l'attestation RC Pro, par REST avec le jeton d'écriture, même schéma que Logo dans le widget clubs). Le PDF peut contenir des données personnelles (dirigeant, adresse) : la protection dépend de la règle d'accès sur Structures, pas d'un contrôle du contenu du fichier. Le type PDF n'est vérifié que côté navigateur (extension et type MIME), pas par lecture de l'en-tête du fichier : même principe déjà accepté pour la Convention.
- Pièces jointes et droits : Grist ne filtre pas les pièces jointes par table. Quiconque a un jeton valide sur le document peut télécharger une pièce jointe dont il connaît l'identifiant, quelle que soit la table qui la porte. La protection des fichiers de convention vient des règles d'accès sur Conventions et Modeles_convention (qui cachent l'identifiant de la pièce jointe), pas d'un filtre sur les fichiers. Ne jamais afficher, journaliser ni garder l'identifiant d'une pièce jointe de convention ailleurs que dans ces cellules.
  - Même principe pour l'attestation RC Pro (Structures.Assurance_RC_PDF) : la protection vient de la règle d'accès sur Structures (copie de celle de Logo), pas d'un filtre sur les fichiers. Ne jamais afficher ni journaliser l'identifiant de la pièce jointe. Le widget ne supprime jamais une pièce jointe : l'ancien fichier remplacé reste dans Grist, non rattaché, comme pour Logo et pour la Convention (Grist ne le nettoie pas).
- Jeton d'écriture : le widget demande un jeton d'écriture (getAccessToken readOnly: false) pour envoyer les pièces jointes et écrire PDF_genere / PDF_signe. Il s'en sert aussi pour certaines lectures (« Télécharger la convention », « Voir la convention signée », logos des modèles), par nécessité : avec un jeton en lecture seule, un non-propriétaire passe au niveau lecteur et les règles par défaut du document refusent le téléchargement (403). Ne pas le remettre en readOnly: true. Le jeton reste dans des variables locales : jamais dans la console, un message, une adresse affichée (le PDF s'ouvre à une adresse blob:).
- Données personnelles : la Convention manipule nom, prénom et fonction du signataire du club (lus dans Contacts) et du représentant de l'agence (saisis dans la fenêtre, écrits dans Conventions), reproduits dans le document Word généré ; le PDF signé porte en plus des signatures manuscrites. La fenêtre « Convention » peut créer un contact dans Contacts (Club, Nom, Prenom, Email, Fonction ; une seule opération applyUserActions) ; le tableau de bord ne modifie ni ne supprime aucun contact. Hors Convention : l'e-mail de la table Utilisateurs est lu pour repérer la ligne de la personne connectée ; il n'est jamais gardé, affiché ni écrit dans la console (les lignes lues sont vidées aussitôt, seuls le profil et l'agence sont retenus). Le champ Commentaire est un texte libre : il ne doit pas servir à noter des données de personnes.
- Lien avec le widget clubs : clubs dépose dans le stockage du navigateur la note clubs-ouvrir-action-v1 = {"actionId": …, "ts": …}. Le tableau de bord la lit au chargement, l'efface aussitôt, et ouvre la fiche de l'action si la note a moins de 20 secondes. Clé et forme à ne changer que dans les deux widgets à la fois.
- Colonne et filtre Code MEE (Sprint E10, fait et testé, vérifié à l'écran dans DEV) : colonne « MEE » entre Agence et Club (tiret si vide, espaces seuls = vide), tri Croissant/Décroissant (numérique, actions sans code toujours en fin), filtre « Code MEE » (code exact, sans tenir compte des majuscules ni des espaces autour, sur Entrée ou loupe) avec la case « Sans code MEE », filtre gardé pendant la session et effacé par Réinitialiser, colonne MEE dans l'export CSV (avant Club, valeur brute). Lecture seule pour ce sprint : le widget n'écrit rien de plus (l'écriture de Code_MEE depuis la fiche existait déjà). Colonne et filtre sont cachés si la colonne Actions.Code_MEE n'existe pas (fonction hasCodeMee). Note UX : docs/ux/filtre-code-mee.md.
- Tests du Code MEE : test/code-mee.test.js (les données : lecture, filtre, conservation, tri, export) et test/code-mee-ecran.test.js (les écrans : colonne, tri, filtre, case, Réinitialiser).
- Pièges du Code MEE : (1) les clés 'mee' et 'meeVide' ne sont PAS dans FILTERS, parce que FILTERS sert aussi à dessiner les listes déroulantes ; elles sont restaurées à part dans restaurerFiltres. Les autres filtres sont dessinés et restaurés à partir de filtresVisibles(), et non de FILTERS directement : pour une agence, cette fonction retire les clés de FILTRES_MASQUES_AGENCE (dr, dd, agency). (2) La colonne MEE (balise col et en-tête, attribut data-col-mee) est cachée avec la classe is-hidden tant que hasCodeMee() est faux. (3) test/code-mee-ecran.test.js a son propre petit chargeur, car test/helpers/widget.js ne gère pas querySelectorAll. (4) Règle d'export du chef de projet : les données sortent telles quelles, jamais de formule ; un code fait d'espaces seuls sort tel quel (la protection anti-injection de formule de l'export reste en place pour le texte qui commence par = + - ou @).

## Le widget clubs

- Sources : src/clubs/. Fichier généré : clubs.html, à ne jamais modifier à la main.
- Une liste filtrable de clubs (Région, Département, Fédération, Club), puis la fiche d'un club par le bouton Voir, dans le même widget : cartes Club (logo, SIRET, adresse, zonages QPV et FRR), Contacts et Actions. Le bouton Voir d'une action ouvre l'action dans le tableau de bord.
- Accès demandé : complet (requiredAccess 'full'). Tables lues : voir la liste TABLES en tête de src/clubs/script.js, à vérifier avant d'en citer une.
- Données personnelles : la table Contacts (Nom, Prenom, Email, Telephone, Fonction). Toujours échapper ce qui est affiché (escapeHtml, escapeAttr, mailHref existent déjà).
- Écritures actuelles : le logo (Structures.Logo), par l'API REST avec un jeton d'écriture, et les contacts (table Contacts), par grist.docApi.applyUserActions, sans jeton. Le jeton du logo ne doit JAMAIS apparaître dans la console ni dans un message : corrigé le 21/10/2026 (fonction sansJeton), vérifié par des tests de test/clubs-fiche.test.js.
- Gestion des contacts dans la fiche du club : faite et testée (tests : test/clubs-contacts.test.js pour les données, test/clubs-contacts-ecran.test.js pour les écrans). Ajouter (Nom et Email obligatoires), modifier (seulement la ligne du club ouvert : Nom, Prenom, Email, Telephone, Fonction ; boutons icône icon-edit), supprimer avec confirmation (icon-trash, suppression réelle). Une ligne de Contacts par club, doublons conservés ; on ne change jamais le club d'un contact. Fonction est affichée sous le nom ; les cartes Contacts et Actions ont des moitiés égales. Chaque écriture est une seule opération applyUserActions. Vérifié dans le document DEV avec « Voir en tant que » : accepté dans le périmètre, refus avec message de droits hors périmètre.
- Droits : ce sont les règles d'accès de Grist qui décident, pas le widget. Règles posées dans le document DEV sur Contacts : FT National sur tous les contacts, FT Régional sur sa DR, FT Départemental sur sa DD ; ANS en lecture seule. Le widget n'essaie pas de deviner les droits : il tente l'écriture et, en cas de refus, affiche un message clair.
- Contacts a deux colonnes formules (DR = $Club.DR et DD = $Club.DD, de type Référence) qui servent aux règles d'accès : ne jamais les renommer ni les écrire.
- Le widget fiche-club a été retiré du dépôt le 21/10/2026.

## Bandeau commun

- Bandeau de navigation commun, fait par un collègue (dépôt d'origine du bandeau (Au Carré) : Bandeau_France-Travail). Un configurateur dans le document Grist décide quels widgets l'affichent.
- Il s'ajoute par UNE balise script dans l'en-tête de la page (balise head), après le chargement de l'API Grist. La balise est copiée telle quelle depuis le configurateur (onglet « Widgets du document »). La valeur de data-titre doit être exactement celle du configurateur.
- Pour clubs : data-titre="Liste des clubs sportifs".
- La note UX de chaque widget est dans docs/ux/ et passe AVANT la modification du HTML.
- On ne modifie pas le script du bandeau, on ne le copie pas dans le dépôt.

## Fichiers

- src/actions-dashboard/index.html, style.css, script.js : les sources du tableau de bord.
- src/clubs/ : les sources du widget clubs.
- build.js : assemble chaque dossier src/[widget]/ en [widget].html à la racine. Il reconstruit les trois widgets.
- actions-dashboard.html, clubs.html : fichiers générés. Ne jamais les modifier à la main.
- test/ : tests avec le lanceur de tests de Node, sans dépendance. Ceux du tableau de bord : logic, render, ajout-action, suppression-action, navigation-dashboard, styles, tri-statut (tri de la colonne Statut à deux niveaux, 22 tests), tri-garde (tri gardé le temps de la session sous la clé dashboard-tri-v1:, 40 tests), code-mee (données du Code MEE), code-mee-ecran (écrans du Code MEE). Ceux du profil Agence : test/profil-agence.test.js (reconnaissance de la personne connectée, de son profil et de son agence), test/profil-agence-enregistrement.test.js (ce que la fiche envoie à l'enregistrement, et la fiche d'une agence : sans « Supprimer », agence en texte, Financement en lecture seule), test/profil-agence-ajout.test.js (ajout d'une action et fenêtre « Ajout impossible »), test/profil-agence-filtres.test.js (filtres DR, DD et Agence masqués), test/profil-agence-liste-vide.test.js (message quand l'agence n'a aucune action), test/profil-agence-relecture.test.js (profil gardé quand la relecture de la personne échoue). Ceux de clubs : clubs.test.js, clubs-fiche.test.js, clubs-contacts.test.js, clubs-contacts-ecran.test.js, navigation-clubs.test.js, avec test/helpers/clubs.js. build.test.js vérifie que les fichiers générés sont à jour. test/helpers/widget.js évalue le script du tableau de bord dans un bac à sable, avec des doublures du DOM et de l'API Grist.
- dev-server.js : serveur local (npm run dev).
- docs/reference-widget.html : ancienne version du widget, gardée comme référence. Ne pas la modifier.
- docs/audit-design-system.html : audit de conformité, gardé en local, ignoré par git.
- docs/design-system-france-travail.md : fiche du design system.
- docs/ux/ : notes du designer-ux.
- docs/backlog.md : tâches à venir.
- README.md : documentation des trois widgets.
- Aucune dépendance npm.

## Commandes

- npm run build : régénère les fichiers HTML. Obligatoire après toute modification de src/.
- npm test : lance tous les tests des trois widgets. Le test de build échoue si le build n'a pas été refait.
- Après le build, git status : seul le fichier généré du widget modifié doit apparaître (actions-dashboard.html OU clubs.html). Si un autre .html a changé, s'arrêter et le signaler.
- Ces trois commandes sont lancées par Hanta elle-même : Claude Code les refuse aux agents depuis l'ajout du script externe du bandeau. Un agent ne prétend jamais les avoir lancées ; il demande à Hanta le résultat affiché.
- Test local : npm run dev (port 8000), puis http://localhost:8000/actions-dashboard.html (ou /clubs.html) comme URL du widget dans le document Grist DEV. Pour tester le lien depuis clubs, servir les deux widgets avec le même npm run dev (même port). Après le test, remettre l'adresse GitHub Pages dans Grist DEV.
- Aucune CI ne fait le build : commiter les sources ET le fichier généré.

## Tests

- Tout carnet de recette (fichier de suivi d'exécution) comporte une colonne "Validé par", distincte de "Testeur" : elle sert à noter qui confirme ou corrige un résultat après un premier passage (par exemple quand Hanta revient sur un cas marqué "À revoir" par le testeur). Un cas qui n'a jamais été revu après son premier passage n'a rien dans cette colonne.

## Publication

Grist charge les widgets depuis GitHub Pages : https://hantaranui.github.io/grist-qpv-widget/actions-dashboard.html et https://hantaranui.github.io/grist-qpv-widget/clubs.html
Ce qui est fusionné dans main est en ligne pour tous les utilisateurs, et tout le dépôt est lisible à cette adresse. Ne jamais fusionner dans main sans l'accord de Hanta.

## Design system France Travail (obligatoire)

- Site : https://designsystem.francetravail.io/ — univers « Outils agent » (classe outil-agent sur body). Chargé par CDN : feuille https://cdn.francetravail.fr/studio/design-system/css/styles.css et autoloader https://cdn.francetravail.fr/webco/v1/ft-autoloader.js.
- Fiche de référence : docs/design-system-france-travail.md. Pour un nom de classe ou une valeur, la feuille du CDN fait foi ; le site sert à comprendre un composant.
- Utiliser uniquement ses composants et ses variables CSS. Ne jamais inventer de couleur, de police, d'espacement ni de composant. Si un composant manque, le signaler et proposer le plus proche, sans le fabriquer.
- Les pages de composants du site ne portent pas toujours les noms de la feuille : la documentation parle de button--small ou ft-progressbar, la feuille expose btn-sm et .progress.
- Nos propres classes ne reprennent jamais un nom de classe du design system : test/styles.test.js le vérifie.
- Composants utilisés (tableau de bord) : boutons (btn, btn-primary, btn-secondary, btn-link, btn-sm, btn-content), formulaires (form-label, form-control, form-check, form-legend, is-invalid), alertes (alert, alert-error, alert-content), fenêtres modales (modal…), barre de progression (progress, progress-bar), icônes (icon-…), sr-only.
- Écart volontaire, documenté dans le README : le tableau n'utilise pas la classe .table du design system, qui fait décrocher son en-tête collant.
- Respecter les bonnes pratiques d'accessibilité du design system (contrastes, titres, textes pour les lecteurs d'écran, attributs aria).

## Règles de travail

- Jamais de commit sur main. Une branche par tâche : feature/..., fix/... ou chore/... Messages de commit préfixés : feat, fix, test, docs, chore.
- Une seule tâche à la fois, et rien d'autre. Aucune fonction non demandée.
- À la fin de chaque fonctionnalité, mettre à jour les fichiers de contexte du projet Claude et préparer les fiches de la documentation technique (demande de Hanta).
- Un agent ne lance jamais un autre agent. Celui qui inspecte ne répare pas.
- Aucune dépendance, aucun framework, aucun outil de build sans l'accord de Hanta : le proposer avec avantages, risques et effort.
- Ne jamais inventer un nom de fichier, de classe, de table ou de colonne : le vérifier dans le dépôt, ou dire qu'on ne sait pas.
- Aucun secret (jeton Grist, clé, mot de passe), aucune adresse de document ni donnée réelle de personne dans le code, les tests ou la documentation. Le dépôt est public.
- « Tests proposés » ne veut pas dire « tests passés » : donner le résultat réellement affiché.
- Chaque compte rendu se termine par : 1. fichiers lus ; 2. fichiers modifiés ; 3. tests lancés et résultat ; 4. risques restants.
- Quand Hanta appelle un agent avec @, tu transmets son rapport tel quel, sans le résumer ni le compléter, et tu ne proposes jamais de faire toi-même la suite (correction, modification, commit) : c'est Hanta qui choisit le prochain agent.

## Bonnes pratiques de code

- Pour tout réglage de configuration ou de mise en forme utilisé à plusieurs endroits d'un même fichier (police, tailles, marges, espacements, seuils de largeur d'écran, délais, couleurs, noms de colonnes Grist répétés, etc.) : regrouper ces valeurs en une seule constante, en tête du fichier concerné, plutôt que de les disperser dans le code. Objectif : qu'une demande de changement reste une petite modification localisée à un seul endroit, au lieu d'une recherche dans tout le fichier.
- Cette règle s'applique à tout nouveau code écrit à partir de maintenant, et doit être appliquée en priorité quand un widget existant est retouché pour une autre raison.

## Pièges connus

- build.js reconstruit les trois widgets : vérifier avec git status qu'aucun autre fichier généré n'a changé.
- grist.setOption ne garde pas ses valeurs après un rechargement complet : ne pas s'en servir pour mémoriser un réglage (voir le README, widget clubs).
- Les couleurs des graphiques sont écrites en dur dans script.js (COLORS) : écart possible au design system, à vérifier avant d'y toucher.
- Les tables et colonnes Grist sont partagées entre tous les widgets du projet. Colonnes écrites par ces widgets : ne jamais les renommer.
- Les règles d'accès du document (profils FT National, Régional, Départemental, FT Agence, ANS) décident de ce que chacun voit et modifie : le widget ne doit jamais essayer de les contourner.
- Le script du bandeau est chargé depuis un autre site, sans numéro de version figé : s'il change, nos widgets changent sans commit de notre part. À faire examiner par auditeur-securite.
- Envoyer un fichier en pièce jointe depuis un widget : jeton d'écriture dans l'adresse (?auth=), credentials 'omit' et en-tête X-Requested-With: XMLHttpRequest, comme pour le logo du widget clubs. Sans cet en-tête, Grist répond 401. Télécharger un fichier et ouvrir un onglet depuis le cadre de Grist fonctionnent.
- Un jeton d'accès Grist (lecture ou écriture) ne doit jamais être écrit dans la console, un message d'erreur ou un journal, ni dans une adresse affichée.
- Créer un contact : la règle d'accès refuse une ligne sans club. Le widget doit envoyer toutes les valeurs (club compris) en une seule opération, jamais créer une ligne vide puis la remplir. Création par un non-propriétaire vérifiée dans le document DEV le 21/10/2026 (« Voir en tant que » FT Régional).

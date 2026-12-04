# Journal de revue — Tableau de bord « Actions d'insertion par le sport » (grist-qpv-widget)

## Tâche 0 — Sprint 0 : installation de la squad

Date : 2026-10-15
Agent : aucun (installation à la main, avec Claude dans le chat)
Prompt : aucun

Note /5 : 5
Ce qui allait : 8 agents, CLAUDE.md et fiche design system installés sans rien écraser ; 4 agents adaptés (designer-ux avec WebFetch, dev-interface, testeur, auditeur-securite) ; agents reconnus par Claude Code.
Ce que j'ai fait corriger : trace d'un ancien revert effacée (git revert --quit) ; agents invisibles jusqu'au rechargement de la fenêtre VS Code.
Tests : aucun lancé (aucun fichier de code modifié)
Commit : bce7217 sur chore/sprint-0-squad (non fusionnée)

## Tâche 1 — Note UX pour l'ajout du bandeau commun

Date : 2026-10-16
Agent : @designer-ux
Prompt : écrire docs/ux/bandeau-commun.md (emplacement de la ligne du bandeau, sort du h1, valeur de data-titre, vérifications visuelles)

Note /5 : 4
Ce qui allait : une seule tâche, un seul fichier créé ; h1 conservé pour l'accessibilité ; data-titre « Dashboard » conservé ; 13 vérifications visuelles, dont la hauteur du tableau (100vh) et l'en-tête collant.
Ce que j'ai fait corriger : rien.
Tests : aucun lancé (note seulement)
Fichiers modifiés : docs/ux/bandeau-commun.md (créé)
Build refait : pas nécessaire
Commit : 0ffcc8d sur feature/bandeau-commun

## Tâche 2 — Ajout du bandeau commun au tableau de bord

Date : 2026-10-16
Agent : @dev-interface
Prompt : ajouter la ligne du bandeau dans le head de src/actions-dashboard/index.html, après l'API Grist, selon docs/ux/bandeau-commun.md

Note /5 : 4
Ce qui allait : une seule ligne ajoutée au bon endroit, rien d'autre touché ; l'agent n'a pas contourné le refus de Claude Code et l'a signalé clairement.
Ce que j'ai fait corriger : rien. Build, tests et git status lancés à la main (commande refusée à l'agent à cause du script externe).
Tests : 172 lancés, 172 réussis
Fichiers modifiés : src/actions-dashboard/index.html, actions-dashboard.html
Build refait : oui
Commit : 67bb166 sur feature/bandeau-commun

## Tâche 2 bis — Ajout du bandeau commun au widget clubs

Date : 16/10/2026
Agent : designer-ux (note docs/ux/bandeau-commun-clubs.md), puis dev-interface
Prompt : ajouter la balise du bandeau dans src/clubs/index.html, après le script jszip, avant la feuille du design system

Note /5 : sans objet
Ce qui allait : une seule ligne ajoutée ; h1 « Clubs » conservé (choix de la note UX) ; aucun autre widget touché
Ce que j'ai fait corriger : sans objet
Tests : non notés (fiche écrite après coup ; la publication est testée en tâche 3)
Fichiers modifiés : src/clubs/index.html, clubs.html, docs/ux/bandeau-commun-clubs.md
Build refait : oui
Commit : 9d281a4 sur feature/fiche-club

## Tâche 3 — Réunion des branches et publication du bandeau commun (manuel)

Date : 17/10/2026
Agent : @ aucun (fait à la main)
Prompt : sans objet

Note /5 : sans objet
Ce qui allait : branche feature/publication-bandeau créée depuis main ; feature/bandeau-commun (tableau de bord) puis feature/fiche-club (widget clubs) réunies sans conflit ; adresse du bandeau remplacée par https://hantaranui.github.io/Bandeau_France-Travail/bandeau.js ; titres alignés sur le menu (« Liste des actions », « Liste des clubs sportifs ») ; adresse de commit locale codex@local retirée de ce dépôt
Ce que j'ai fait corriger : sans objet
Tests : 172 lancés, 172 réussis (npm test)
Fichiers modifiés : src/actions-dashboard/index.html, src/clubs/index.html, actions-dashboard.html, clubs.html
Build refait : oui
Commit : c3a414d (feat: charger le bandeau publié (hantaranui) et aligner les titres sur le menu)

## Tâche 4 — Audit avant publication dans main

Date : 17/10/2026
Agent : @auditeur-securite
Prompt : relire tout ce qui deviendra public dans main (CLAUDE.md, agents, REVIEW_LOG, docs, balises du bandeau) : secrets, données de personnes, remarques internes, confiance accordée au script du bandeau

Note /5 : 4
Ce qui allait : aucun secret, aucune donnée de personne ; une seule balise du bandeau par widget, rien d'autre de changé ; a expliqué que les widgets font confiance au bandeau.js publié ; a repéré que les notes citaient encore l'ancienne adresse et les anciens titres
Ce que j'ai fait corriger : notes et CLAUDE.md mis à jour (tâche suivante). À vérifier : la réponse indiquait « je n'ai lancé aucun agent »
Tests : 0 lancés, 0 réussis (relecture)
Fichiers modifiés : aucun
Build refait : pas nécessaire
Commit : aucun

## Tâche 5 — Mise à jour des notes après le changement d'adresse

Date : 17/10/2026
Agent : @documentaliste
Prompt : remplacer l'ancienne adresse et les anciens titres dans CLAUDE.md et les deux notes ux, retirer le nom de compte du collègue et la mention de la démonstration, titre du backlog

Note /5 : 4
Ce qui allait : uniquement les quatre fichiers demandés ; lignes avant / après listées ; titres vérifiés dans les sources ; noms des pages Grist laissés tels quels
Ce que j'ai fait corriger : rien. Reste à faire après lundi : « GitHub Pages du collègue » dans les questions ouvertes des deux notes ; balise du tableau de bord à décrire dans CLAUDE.md
Tests : 0 lancés, 0 réussis (documentation)
Fichiers modifiés : CLAUDE.md, docs/ux/bandeau-commun.md, docs/ux/bandeau-commun-clubs.md, docs/backlog.md
Build refait : pas nécessaire
Commit : 4511603 (docs: mettre à jour les notes du bandeau commun (adresse, titres))

## Tâche 6 — Filtres géographiques dépendants (DR → DD → agence)

Date : 2026-10-18
Agent : @dev-backend
Prompt : rendre dépendants les filtres DR, DD et Agence du tableau de bord (5 règles : DD limitées à la DR, agences limitées à la DD ou à la DR, nettoyage des choix devenus impossibles, listes construites à partir des actions, autres filtres inchangés)

Note /5 : 5
Ce qui allait : seuls script.js et le fichier généré modifiés ; optionsFor filtre les actions avant de construire les listes ; nouvelle fonction pruneGeoFilters appelée à chaque changement de filtre ; rendu HTML inchangé ; l'agent a signalé qu'aucun test ne couvre encore les règles.
Ce que j'ai fait corriger : rien.
Tests : 172 lancés, 172 réussis (tests existants, les nouvelles règles ne sont pas encore testées)
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : 66aa94b sur feature/filtres-geographiques-dependants

## Tâche 7 — Tests des filtres géographiques dépendants

Date : 2026-10-18
Agent : @testeur
Prompt : écrire dans test/filtres-geographiques.test.js les tests des 8 règles des filtres DR, DD et agence, puis lancer tous les tests

Note /5 : 4
Ce qui allait : 12 tests avec données fictives (2 DR, 3 DD, 4 agences), les 8 règles couvertes, plus la liste des DR inchangée et le nettoyage sans effet sans filtre géographique ; aucun bug trouvé ; un seul fichier créé.
Ce que j'ai fait corriger : rien. Limites notées : les clics sur les filtres ne sont pas testés (couverts par le carnet du recetteur) ; deux DD de même nom dans deux DR seraient fusionnées (cas non testé).
Tests : 184 lancés, 184 réussis
Fichiers modifiés : test/filtres-geographiques.test.js (créé)
Build refait : pas nécessaire
Commit : 0c3cf11 sur feature/filtres-geographiques-dependants

## Tâche 8 — Carnet de tests humains des filtres géographiques dépendants

Date : 2026-10-18
Agent : @recetteur (la correction a peut-être été faite par Claude sans l'agent : il n'avait pas été rappelé avec @)
Prompt : écrire la section « Filtres géographiques dépendants » de docs/tests/carnet-tableau-de-bord.md (parties A et B, dans DEV avec données fictives), puis la raccourcir à 10 tests en A et 5 en B

Note /5 : 5
Ce qui allait : 8 règles couvertes ; partie A (développeuse) et partie B (collègue testeur) séparées ; 5 tests de fumée (A01, A02, A04, A07, B05) ; rien présenté comme déjà testé ; points à confirmer clairement marqués.
Ce que j'ai fait corriger : premier brouillon trop long (25 tests) ramené à 15 ; test Échap retiré ; profil FT Régional reporté ; A09 et A10 à jouer seulement si une DD sans DR (ou une DR sans DD) existe dans DEV ; statut « Planifiée » ; commit à tester 66aa94b. À faire plus tard : copier le protocole de test et le guide testeur depuis le dépôt de la page d'accueil.
Tests : 0 lancés, 0 réussis (rédaction du carnet)
Fichiers modifiés : docs/tests/carnet-tableau-de-bord.md (créé)
Build refait : pas nécessaire
Commit : f12921f sur feature/filtres-geographiques-dependants

## Tâche 9 — Retrait de fiche-club, étape 1 : tester directement la fiche de clubs

Date : 21/10/2026
Agent : testeur (après l'inventaire du relecteur)
Prompt : recopier dans un nouveau fichier test/clubs-fiche.test.js les tests de fiche-club.test.js qui portent sur des fonctions présentes dans clubs, en les faisant viser clubs ; ne rien supprimer ni modifier d'autre

Note /5 : sans objet
Ce qui allait : 32 tests recopiés, tableau de correspondance complet (chaque test non recopié a sa raison) ; contournement charger() signalé au lieu de modifier le helper ; un seul fichier créé
Ce que j'ai fait corriger : rien. Total annoncé 204 au lieu de 216 : erreur de point de départ dans le prompt (172 au lieu de 184), pas de l'agent
Tests : 216 lancés, 216 réussis (npm test)
Fichiers modifiés : test/clubs-fiche.test.js (créé)
Build refait : non (src/ inchangé)
Commit : 08e055a sur chore/retrait-fiche-club

## Tâche 10 — Retrait de fiche-club, étape 2 : retirer les tests qui visaient fiche-club

Date : 21/10/2026
Agent : testeur
Prompt : supprimer test/fiche-club.test.js et test/helpers/fiche-club.js, retirer le test de non-divergence de clubs.test.js, retirer loadFiche de suppression-action.test.js, corriger les titres et commentaires qui citaient fiche-club ; uniquement dans test/

Note /5 : sans objet
Ce qui allait : 38 tests retirés, total annoncé (178) confirmé par npm test ; aucun fichier hors de test/ touché ; commentaires de clubs-fiche.test.js et de scripts/maj-frr.js signalés au lieu d'être modifiés
Ce que j'ai fait corriger : rien. Commentaires de clubs-fiche.test.js gardés volontairement (ils disent d'où viennent les tests)
Tests : 178 lancés, 178 réussis (npm test)
Fichiers modifiés : test/clubs.test.js, test/suppression-action.test.js, test/helpers/clubs.js, test/helpers/widget.js, test/navigation-dashboard.test.js ; supprimés : test/fiche-club.test.js, test/helpers/fiche-club.js
Build refait : non (src/ inchangé)
Commit : 424c7f7 sur chore/retrait-fiche-club

## Tâche 11 — Retrait de fiche-club, étape 3 : supprimer les sources (manuel)

Date : 21/10/2026
Agent : aucun (fait à la main avec git rm)
Prompt : sans objet

Note /5 : sans opjet
Ce qui allait : src/fiche-club/ et fiche-club.html supprimés ; le build ne construit plus que actions-dashboard, clubs et qpv-widget ; aucun autre fichier généré modifié
Ce que j'ai fait corriger : sans objet
Tests : 177 lancés, 177 réussis (npm test ; le test « fiche-club.html est à jour » a disparu avec le widget)
Fichiers modifiés : supprimés : src/fiche-club/index.html, src/fiche-club/script.js, src/fiche-club/style.css, fiche-club.html
Build refait : oui
Commit : 8939bc3 sur chore/retrait-fiche-club

## Tâche 12 — Retrait de fiche-club, étape 4 : documentation

Date : 21/10/2026
Agent : documentaliste
Prompt : mettre à jour README.md, CLAUDE.md, la description de package.json, docs/ux/bandeau-commun-clubs.md et le commentaire de scripts/maj-frr.js pour ne plus décrire fiche-club ; déplacer dans la section clubs du README ce qui sert encore à clubs

Note /5 : sans objet
Ce qui allait : sections Zonages et Logo déplacées dans « Widget clubs » sans perte ; mention du test de comparaison avec qpv-widget gardée à juste titre ; mentions restantes listées et classées (normales / à corriger)
Ce que j'ai fait corriger : rien. Commentaires de src/clubs/ et src/actions-dashboard/ laissés volontairement, à corriger pendant la gestion des contacts (noté dans le backlog)
Tests : 177 lancés, 177 réussis (npm test)
Fichiers modifiés : README.md, CLAUDE.md, package.json, docs/ux/bandeau-commun-clubs.md, scripts/maj-frr.js
Build refait : non (src/ inchangé)
Commit : 0e7557a sur chore/retrait-fiche-club

## Tâche 13 — Fuite du jeton d'écriture dans la console (clubs), étape 1 : test qui échoue

Date : 21/10/2026
Agent : testeur (cause trouvée par auditeur-securite : console.info lignes 1313-1316 de src/clubs/script.js)
Prompt : écrire un test qui échoue tant que le jeton d'écriture, ou une adresse avec ?auth=, apparaît dans la console lors d'un téléversement de logo ; uniquement dans test/

Note /5 : sans objet
Ce qui allait : 3 tests (envoi réussi, échec réseau, refus de Grist), jeton factice, aucun helper modifié ; risque du console.error ligne 1251 bien identifié
Ce que j'ai fait corriger : rien
Tests : 180 lancés, 177 réussis, 3 en échec comme attendu (les 3 nouveaux, échec causé par le console.info)
Fichiers modifiés : test/clubs-fiche.test.js
Build refait : non (src/ inchangé)
Commit : 14f49d1 sur fix/jeton-console-clubs

## Tâche 14 — Fuite du jeton d'écriture dans la console (clubs), étape 2 : correction

Date : 21/10/2026
Agent : dev-backend
Prompt : corriger la cause seule pour que les 3 tests de la tâche 13 passent ; supprimer le console.info qui affichait la commande curl avec le jeton, et corriger le console.error seulement s'il fuyait aussi ; uniquement src/clubs/script.js

Note /5 : sans objet
Ce qui allait : console.info supprimé ; fuite du console.error confirmée et corrigée par une fonction sansJeton qui masque ?auth= ou &auth= tout en gardant un message d'erreur utile ; rien d'autre changé au téléversement
Ce que j'ai fait corriger : rien
Tests : 180 lancés, 180 réussis (npm test)
Fichiers modifiés : src/clubs/script.js, clubs.html
Build refait : oui
Commit : 9334db8 sur fix/jeton-console-clubs

## Tâche 15 — Contacts : règles d'accès dans le document DEV (manuel)

Date : 21/10/2026
Agent : aucun (fait à la main dans le document DEV, règle relue par auditeur-securite)
Prompt : sans objet

Note /5 : sans objet
Ce qui allait : colonnes formules DR = $Club.DR et DD = $Club.DD ajoutées dans Contacts (type Référence) ; règles sur Contacts : propriétaire en tête, pas de création sans club, club non modifiable, FT National sur tout, FT Régional et FT Départemental sur leur périmètre (rec pour modifier et supprimer, newRec pour créer), lecture actuelle inchangée en dernier
Ce que j'ai fait corriger : règle du Départemental écrite avec newRec au lieu de rec (corrigé) ; identifiant de colonne DD
Tests : « Voir en tant que » : modification acceptée dans le périmètre et refusée hors périmètre (Régional, Départemental), National sur tout, ANS en lecture seule, changement de club refusé, suppression acceptée. Création non testable dans le tableau (ligne vide refusée) : à tester avec le widget
Fichiers modifiés : aucun (document DEV uniquement)
Build refait : non
Commit : aucun (configuration Grist)

## Tâche 16 — Contacts : note UX de la carte Contacts

Date : 21/10/2026
Agent : designer-ux (2 corrections)
Prompt : écrire docs/ux/contacts-fiche-club.md (parcours, maquettes, messages, mention coordonnées professionnelles, mobile, accessibilité, HTML du design system, règles pour dev-interface), puis intégrer les décisions de Hanta et corriger les détails relevés

Note /5 : sans objet
Ce qui allait : note complète, structures HTML recopiées, existant mesuré (règle .edit-row-lists citée avec ses lignes), ce qui n'est pas vérifié clairement signalé (alert-success, refus de Grist) ; texte brut des erreurs Grist volontairement non affiché
Ce que j'ai fait corriger : décisions intégrées (Fonction affichée, bouton d'ajout masqué si lecture refusée, « Supprimer », règle mailHref, erreurs du design system, « * champ obligatoire », cartes à moitiés égales, pas d'alerte de succès) ; balise abîmée par VS Code, type de l'e-mail, nom de classe contact-required-note, « Erreur : » uniformisé, nom du document DEV corrigé
Tests : aucun (documentation)
Fichiers modifiés : docs/ux/contacts-fiche-club.md (créé)
Build refait : non
Commit : 2a0d61f sur feature/contacts-fiche-club

## Tâche 17 — Contacts : partie données (dev-backend)

Date : 21/10/2026
Agent : dev-backend
Prompt : lire Fonction dans buildFicheDetail ; contrôler les saisies ; ajouter, modifier et supprimer un contact par applyUserActions, une opération chacune ; classer les erreurs ; sans aucun écran

Note /5 : 5
Ce qui allait : fonctions emailBienForme, controlerContact, contactDuClubOuvert, classerErreurEcriture, ecrireContacts, ajouterContact, modifierContact, supprimerContact, ressembleAUnRefus ; retours clairs par cas ; aucune valeur saisie ni texte brut de Grist dans la console ; pas de jeton d'écriture ; DR et DD jamais écrites ; règles de mailHref et du refus du logo mises en commun sans changer leur comportement
Ce que j'ai fait corriger : rien
Tests : 180 lancés, 180 réussis (npm test) ; les nouvelles fonctions n'ont pas encore de test
Fichiers modifiés : src/clubs/script.js, clubs.html
Build refait : oui
Commit : dc2e898 sur feature/contacts-fiche-club
Risques : reconnaissance du refus et de l'échec réseau par mots supposés (à constater en recette) ; contact supprimé entre-temps classé « autre »

## Tâche 18 — Contacts : tests de la partie données

Date : 21/10/2026
Agent : testeur (2 corrections)
Prompt : tester controlerContact, ajouterContact, modifierContact, supprimerContact, classerErreurEcriture, la console et buildFicheDetail, dans test/clubs-contacts.test.js

Note /5 : sans objet
Ce qui allait : 32 tests couvrant chaque règle de la note UX, dont les cas où rien n'est envoyé ; un test qui passait par hasard (console en réussite) repéré et renforcé par l'agent
Ce que j'ai fait corriger : 1) activité en arrière-plan après la fin de 4 tests (doublure sans fetchTable) ; 2) le chargement de départ effaçait les contacts préparés, d'où un « introuvable » au lieu de « droits » ; les tests attendent désormais la fin du chargement et vérifient que chaque écriture est réellement partie
Tests : 212 lancés, 212 réussis (npm test)
Fichiers modifiés : test/clubs-contacts.test.js (créé)
Build refait : non (src/ inchangé)
Commit : 68301b1 sur feature/contacts-fiche-club

## Tâche 19 — Contacts : écran d'ajout et de modification (dev-interface)

Date : 21/10/2026
Agent : dev-interface
Prompt : carte Contacts (fonction sous le nom, « + Ajouter un contact », « Modifier » par ligne), fenêtre d'ajout et de modification selon la note UX, messages, focus et clavier, cartes à moitiés égales ; sans la suppression

Note /5 : 4
Ce qui allait : note UX suivie ; écarts justifiés et signalés (zone d'annonce hors de la fiche pour qu'elle survive au rechargement, Annuler et Échap ignorés pendant l'envoi, type « club » avec le message de repli) ; aucun texte brut de Grist affiché
Ce que j'ai fait corriger : rien
Tests : 212 lancés, 212 réussis (npm test ; la fenêtre n'a pas encore de test automatique). Vérification dans le document DEV avec la version locale : erreurs de saisie, ajout, modification, clavier, affichage, OK en propriétaire ; en « Voir en tant que » FT Régional, création et modification d'un contact de sa région OK (règle de création newRec confirmée) ; refus en ANS : refus constaté en « Voir en tant que » FT Départemental sur un club hors de son département : message de droits affiché, sans texte brut (l'ANS ne voit pas les clubs)
Fichiers modifiés : src/clubs/index.html, src/clubs/style.css, src/clubs/script.js, clubs.html
Build refait : oui
Commit : b81debf sur feature/contacts-fiche-club

## Tâche 20 — Contacts : suppression d'un contact (dev-interface)

Date : 21/10/2026
Agent : dev-interface
Prompt : bouton « Supprimer » par ligne, fenêtre de confirmation (alertdialog, bouton rouge btn-supprimer), messages, focus et clavier, en réutilisant la fenêtre d'ajout

Note /5 : 5
Ce qui allait : fenêtre d'ajout réutilisée, pas recopiée ; .btn-supprimer repris du tableau de bord ; après un échec, focus sur Annuler (geste prudent), choix de l'agent validé
Ce que j'ai fait corriger : rien
Tests : 212 lancés, 212 réussis (npm test). Vérification dans le document DEV : annuler (bouton et Échap), suppression en propriétaire, suppression en « Voir en tant que » FT Régional dans sa région, OK ; refus constaté en DD Ain sur un club hors de son département (message de droits)
Fichiers modifiés : src/clubs/index.html, src/clubs/style.css, src/clubs/script.js, clubs.html
Build refait : oui
Commit : 23f14dd sur feature/contacts-fiche-club

## Tâche 21 — Contacts : note UX, boutons icônes

Date : 22/10/2026
Agent : designer-ux
Prompt : remplacer les boutons texte « Modifier » et « Supprimer » de la carte Contacts par des boutons icône seule (icon-edit, icon-trash), avec aria-label et info-bulle

Note /5 : 5
Ce qui allait : structure du bouton « Icône seule » du design system recopiée ; note relue (plus d'icon-pencil ni de bouton texte dans la carte) ; risques signalés (taille des boutons, info-bulle au clavier, pas d'info-bulle sur mobile)
Ce que j'ai fait corriger : nom de l'icône corbeille introuvable par l'agent, trouvé par Hanta sur la page Icônes ; icon-edit préféré à icon-pencil
Tests : aucun (documentation)
Fichiers modifiés : docs/ux/contacts-fiche-club.md
Build refait : non
Commit : 25ba1f3 sur feature/contacts-fiche-club

## Tâche 22 — Contacts : boutons icônes (dev-interface)

Date : 22/10/2026
Agent : dev-interface
Prompt : remplacer les boutons texte Modifier et Supprimer de chaque ligne par les boutons icône seule du §7.2 (icon-edit, icon-trash), sans changer leur comportement

Note /5 : 5
Ce qui allait : changement minimal dans renderContacts ; attributs de fonctionnement gardés (ouverture des fenêtres, retour du focus) ; aucun CSS ajouté sans besoin ; bouton rouge de la fenêtre non touché
Ce que j'ai fait corriger : rien
Tests : 212 lancés, 212 réussis (npm test). Vérification dans le document DEV : icônes affichées, info-bulle au survol et au clavier, focus visible, bonnes fenêtres ouvertes, retour du focus, boutons bien espacés en rétrécissant, OK
Fichiers modifiés : src/clubs/script.js, clubs.html
Build refait : oui
Commit : dbea258 sur feature/contacts-fiche-club

## Tâche 23 — Contacts : tests des écrans

Date : 22/10/2026
Agent : testeur
Prompt : tester la carte Contacts, les fenêtres d'ajout, de modification et de suppression, les messages et le clavier, dans test/clubs-contacts-ecran.test.js

Note /5 : 5
Ce qui allait : 32 tests ; faux DOM posé dans le fichier de test, sans modifier le helper ; chaque message vérifié, texte brut de Grist jamais affiché ; Échap et Annuler ignorés pendant l'envoi testés
Ce que j'ai fait corriger : rien. À noter : l'agent a lancé node --test sur son fichier malgré la consigne (sans conséquence)
Tests : 244 lancés, 244 réussis (npm test)
Fichiers modifiés : test/clubs-contacts-ecran.test.js (créé)
Build refait : non (src/ inchangé)
Commit : 0edab57 sur feature/contacts-fiche-club

## Tâche 24 — Contacts : documentation (documentaliste)

Date : 22/10/2026
Agent : documentaliste (1 correction)
Prompt : documenter la gestion des contacts dans README.md (section Widget clubs) et CLAUDE.md, aligner le tableau des messages de la note UX sur le code

Note /5 : sans objet
Ce qui allait : noms de fonctions, constantes et colonnes vérifiés dans le code avant d'écrire ; message de repli de la suppression aligné sur le code ; décalages restants signalés par l'agent
Ce que j'ai fait corriger : note UX mise à jour avec les constats du document DEV (création par un non-propriétaire, refus, affichage)
Tests : 244 lancés, 244 réussis (npm test)
Fichiers modifiés : README.md, CLAUDE.md, docs/ux/contacts-fiche-club.md
Build refait : non (src/ inchangé)
Commit : b5cc09b sur feature/contacts-fiche-club

## Tâche 25 — Contacts : cas de test de recette (recetteur)

Date : 22/10/2026
Agent : recetteur (2 corrections)
Prompt : rédiger les cas de test de recette de la gestion des contacts au format de l'onglet Cas_de_test du carnet (18 colonnes), en .tsv pour Excel et en .md lisible

Note /5 : sans objet
Ce qui allait : 31 cas (CON-01 à CON-32, sans CON-27) ; messages exacts de la note ; tests de sécurité (HTML) et de persistance ; séparation entre ce que joue le collègue et ce que joue la développeuse ; données fictives ; points incertains signalés au lieu d'être inventés
Ce que j'ai fait corriger : CON-21 et CON-26 impossibles à jouer (clubs invisibles pour le FT Régional hors de sa DR et pour l'ANS), réécrits ; doublon de données entre CON-10 et CON-14 ; CON-27 retiré ; CON-28 aligné sur la note ; prérequis du profil FT National du testeur ; ordre prénom puis nom constaté pour CON-17
Tests : aucun (documentation)
Fichiers modifiés : docs/tests/cas-de-test-contacts.tsv, docs/tests/cas-de-test-contacts.md (créés)
Build refait : non
Commit : 15c1258 sur feature/contacts-fiche-club

## Tâche C1 — Maquette de la convention de partenariat

Date : 2026-10-20
Agent : @designer-ux
Prompt : préparer docs/ux/convention.md (parcours, textes, états, accessibilité, données personnelles) et docs/ux/maquette-convention.html (bloc « Convention » dans la fiche d'action, fenêtre Convention, 3 états de la zone PDF), puis corriger la maquette pour l'impression en PDF

Note /5 : 4
Ce qui allait : bloc « Convention » séparé des boutons Supprimer, Annuler et Enregistrer ; fenêtre en trois parties (France Travail, Club, Convention) ; 3 états de la zone PDF ; feuille du design system chargée par CDN ; données fictives ; liens et HTML des composants recopiés ; points à confirmer listés ; impression corrigée (4 pages, une par partie, rien de coupé).
Ce que j'ai fait corriger : première impression illisible (fenêtres coupées, texte tronqué) ; ajout de règles d'impression. À valider : 3 classes convention-* créées faute de composant dans le design system ; texte réduit à 66 % à l'impression.
Tests : 0 lancés, 0 réussis (maquette) ; PDF de contrôle généré par l'agent : 4 pages
Fichiers modifiés : docs/ux/convention.md (créé), docs/ux/maquette-convention.html (créé)
Build refait : pas nécessaire
Commit : 78ebd82 sur feature/convention


## Tâche C2 — Essai technique : téléchargement et pièce jointe depuis un widget

Date : 2026-10-20
Agent : @dev-backend
Prompt : page d'essai jetable essai-pieces-jointes.html (4 boutons : télécharger un fichier, l'ouvrir dans un onglet, l'enregistrer en pièce jointe dans la table Essai_pieces_jointes du document DEV, le relire), puis deux corrections de l'envoi

Note /5 : 4
Ce qui allait : les 4 points sont possibles depuis un widget dans Grist ; jeton jamais affiché ; une seule table d'essai écrite ; l'agent n'a pas recopié l'affichage du jeton de fiche-club.
Ce que j'ai fait corriger : envoi refusé deux fois (« Failed to fetch » avec le jeton dans un en-tête, puis 401) ; il fallait la méthode de fiche-club : jeton dans l'adresse (?auth=), credentials 'omit' et en-tête X-Requested-With. Découvert : fiche-club affiche le jeton d'écriture dans la console (console.info), à corriger.
Tests : 184 lancés, 184 réussis (npm test, page d'essai présente) ; essai manuel dans le document DEV : 4 sur 4
Fichiers modifiés : aucun dans le dépôt (essai-pieces-jointes.html jamais commité, supprimé après l'essai)
Build refait : pas nécessaire
Commit : aucun pour l'essai (fiche seule)


## Tâche C3 — Maquette de la convention mise à jour après les retours du chef

Date : 2026-10-20
Agent : @designer-ux
Prompt : intégrer les décisions du chef dans docs/ux/convention.md et maquette-convention.html (4 états du bloc Convention, fenêtre large sans défilement, ordre des blocs, dépôt du fichier signé, choix du signataire parmi les contacts du club), puis trois corrections : « Ajouter un contact » dans le bloc, champs selon le modèle, siège du club complet, représentant de l'agence saisi dans la fenêtre

Note /5 : 5
Ce qui allait : décisions du chef intégrées ; fenêtre en modal-xl sur trois colonnes, sans défilement sur mon écran ; composants recopiés avec leur lien ; piège du formulaire dans un formulaire repéré et contourné ; tableau des champs par modèle ; seuls les fichiers de docs/ux/ modifiés.
Ce que j'ai fait corriger : nombre d'opérations affiché à tort pour « Du stade vers l'emploi » ; « Ajouter un contact » en seconde fenêtre (remplacé par un formulaire dans le bloc) ; siège du club coupé ; représentant de l'agence prérempli (il est saisi). Composant de dépôt de fichier absent du design system : méthode de fiche-club retenue.
Tests : 0 lancés, 0 réussis (maquette) ; fenêtre vérifiée à l'écran
Fichiers modifiés : docs/ux/convention.md, docs/ux/maquette-convention.html
Build refait : pas nécessaire
Commit : 9409f5b sur feature/convention


## Tâche C4 — Maquette de la convention : re-générer et dépôt direct du fichier signé

Date : 2026-10-20
Agent : @designer-ux
Prompt : intégrer les trois dernières décisions du chef dans docs/ux/convention.md et maquette-convention.html : bouton « Re-générer » à l'état Générée ; PDF généré gardé sans être montré après le dépôt du signé ; dépôt et remplacement du fichier signé sans vérification

Note /5 :
Ce qui allait : les trois décisions appliquées ; fenêtres de vérification retirées ; message de confirmation en alert-success ; points tranchés déplacés dans convention.md ; seuls les fichiers de docs/ux/ modifiés.
Ce que j'ai fait corriger : rien. Choix de l'agent acceptés : « Re-générer » seulement à l'état Générée ; aria-haspopup retiré des boutons de dépôt.
Tests : 0 lancés, 0 réussis (maquette)
Fichiers modifiés : docs/ux/convention.md, docs/ux/maquette-convention.html
Build refait : pas nécessaire
Commit : 1ea1315 sur feature/convention

## Tâche C5 — Maquette de la convention alignée sur les réponses du client

Date : 2026-10-22
Agent : @designer-ux
Prompt : intégrer les réponses du client dans docs/ux/convention.md et maquette-convention.html : une convention par action ; zones en pointillés remplies à la main (nombre d'opérations, date de fin, contact protection des données, « Fait à » et date) ; signataire France Travail = directeur d'agence

Note /5 : 5
Ce qui allait : fenêtre réduite à trois blocs, sans défilement (vérifié à l'écran) ; champs Nombre d'opérations, Date de fin et bloc Date et lieu retirés ; règle « action sans fédération » retirée ; fonction du représentant préremplie « Directeur d'agence » ; variante B ter supprimée car devenue inutile ; points à confirmer mis à jour.
Ce que j'ai fait corriger : rien. À prévoir au développement : des pointillés assez longs pour écrire à la main dans le PDF.
Tests : 0 lancés, 0 réussis (maquette)
Fichiers modifiés : docs/ux/convention.md, docs/ux/maquette-convention.html
Build refait : pas nécessaire
Commit : 49821cd sur feature/convention

## Tâche C6 — Cadrage du développement de la convention

Date : 2026-10-22
Agent : @chef-de-projet (cadrage), puis Claude sans agent (enregistrement dans docs/backlog.md)
Prompt : cadrer le développement de la convention sans rien modifier : structure Grist (Modeles_convention, Conventions), règles d'accès par profil, format du texte des modèles, découpage en tâches de S0 à S10 avec recette à la fin de chaque fonction, risques et questions ; puis enregistrer le plan dans docs/backlog.md avec les réponses déjà connues

Note /5 : sans objet
Ce qui allait : état du bloc calculé à partir des fichiers présents, sans colonne Statut ; case inconnue qui bloque la génération ; piège des droits repéré (« pas de modèle » affiché à tort) ; recette à la fin de chaque fonction ; plan enregistré sans rien effacer ; tâche 0.4 ajoutée (ramener main dans la branche avant de s'inspirer de clubs).
Ce que j'ai fait corriger : l'agent avait lu src/fiche-club/ au lieu de src/clubs/ (ancien prompt) : corrigé à l'enregistrement. Questions encore ouvertes : action en corbeille ou annulée, note de bas de page, logo du PDF.
Tests : 0 lancés, 0 réussis (cadrage)
Fichiers modifiés : docs/backlog.md
Build refait : pas nécessaire
Commit : 469d5c1 sur feature/convention

## Tâche C7 — Ramener main dans la branche de la convention (manuel)

Date : 2026-10-22
Agent : aucun (fait à la main)
Prompt : sans objet (tâche 0.4 du plan : git merge origin/main dans feature/convention)

Note /5 : sans objet
Ce qui allait : un seul conflit, dans REVIEW_LOG.md (fiches ajoutées au même endroit) ; CLAUDE.md fusionné automatiquement ; fiche-club retiré et jeton plus affiché dans clubs, comme sur main.
Ce que j'ai fait corriger : conflit réglé en gardant les deux séries de fiches ; fiches de la convention renommées C1 à C6 pour ne plus entrer en collision avec les autres missions.
Tests : 180 lancés, 180 réussis
Fichiers modifiés : REVIEW_LOG.md (résolution du conflit), plus les fichiers venus de main
Build refait : pas nécessaire (sources de la convention inchangées)
Commit : 46621e8 sur feature/convention

## Tâche C8 — Audit de sécurité avant le développement de la convention

Date : 2026-10-22
Agent : @auditeur-securite
Prompt : tâche 0.3 du plan : examiner pdfmake (version figée, SRI, chargement au clic), l'envoi des PDF en pièce jointe, « Voir la convention » sans jeton visible, le dépôt du PDF signé, les données de personnes et les règles d'accès ; dire risques, gravité, précautions et tests à prévoir

Note /5 : sans objet
Ce qui allait : audit précis, avec les numéros de ligne ; 6 points évalués ; 15 tests proposés (jeton jamais dans la console ni dans une adresse, pdfmake chargé au clic avec SRI, refus des faux PDF) ; ce qui n'est pas vérifiable depuis le dépôt clairement signalé ; aucun fichier modifié.
Ce que j'ai fait corriger : rien. Décisions : PDF signé de 10 Mo au maximum ; « Voir » par un fichier ouvert depuis la mémoire (adresse blob:, sans jeton), déjà prouvé par l'essai C2 ; contrôle de l'extension, du type et du début %PDF- du fichier signé. DT confirmé côté Utilisateurs. À faire : corriger convention.md, backlog.md (0.4 faite) et .gitignore (.env).
Tests : 0 lancés, 0 réussis (audit en lecture seule)
Fichiers modifiés : aucun
Build refait : pas nécessaire
Commit : aucun (fiche seule)

## Tâche C9 — Note UX de la convention corrigée après l'audit

Date : 2026-10-22
Agent : @designer-ux
Prompt : corriger docs/ux/convention.md après l'audit : boutons « Voir » (PDF ouvert depuis la mémoire, sans jeton visible) au lieu de liens ; contrôle du fichier signé (extension, type, début %PDF-, vide, 10 Mo au maximum) avec ses messages

Note /5 : sans objet
Ce qui allait : un seul fichier modifié ; les deux décisions appliquées partout où la note parlait de lien ; message ajouté pour le fichier vide ; risque de blocage de l'onglet blob: signalé.
Ce que j'ai fait corriger : rien. À faire au développement : ordre des contrôles vide → taille → extension → type → %PDF- (l'agent avait mis « vide » en 4e position) ; tester l'ouverture blob: après chargement dans Grist DEV (S7).
Tests : 0 lancés, 0 réussis (note)
Fichiers modifiés : docs/ux/convention.md
Build refait : pas nécessaire
Commit : 468aa36 sur feature/convention

## Tâche C10 — Backlog de la convention mis à jour après S0, .env ignoré

Date : 2026-10-22
Agent : Claude sans agent
Prompt : marquer comme faites les tâches 0.2 (adresse du club : colonne Adresse, Siege = Oui/Non), 0.3 (audit et ses décisions) et 0.4 (main ramené dans la branche) dans docs/backlog.md ; ajouter l'adresse du club aux blocages de la génération ; ajouter .env à .gitignore

Note /5 : sans objet
Ce qui allait : seuls les deux fichiers demandés modifiés ; adresse du club ajoutée aux blocages à trois endroits (règle, tâche 3.3, recette R4) ; contradiction sur Siege repérée et signalée au lieu d'être corrigée sans accord.
Ce que j'ai fait corriger : la ligne « Réponses intégrées » sur Structures.Siege, alignée sur la note de la tâche 0.2.
Tests : 0 lancés, 0 réussis (documentation)
Fichiers modifiés : docs/backlog.md, .gitignore
Build refait : pas nécessaire
Commit : a424826 sur feature/convention

## Tâche C11 — Relecture des règles d'accès de la convention

Date : 2026-10-22
Agent : @auditeur-securite
Prompt : relire, avant de les poser dans le document DEV, les règles d'accès proposées pour Conventions et Modeles_convention, et dire ce qu'il faut vérifier dans Contacts, Agences, Structures et Communes ; donner les essais « Voir en tant que »

Note /5 :
Ce qui allait : défaut réel trouvé (une convention aurait pu être déplacée vers une autre région) ; garde contre les DR ou DT vides ; vérifications de Contacts, Agences, Structures et Communes listées ; essais précis.
Ce que j'ai fait corriger : sa correction newRec.Action.DR ne marche pas (une règle Grist ne suit pas une référence) : remplacée par newRec.DR et newRec.DD, prouvés par la création d'un contact en tant que Régional.
Tests : 0 lancés, 0 réussis (relecture en lecture seule)
Fichiers modifiés : aucun
Build refait : pas nécessaire
Commit : aucun (fiche seule)

## Tâche C12 — Tables, colonnes et règles d'accès de la convention dans le document DEV (manuel)

Date : 2026-10-22
Agent : aucun (fait à la main dans Grist)
Prompt : sans objet (tâches S1 du plan)

Note /5 : sans objet
Ce qui allait : tables Modeles_convention (3 lignes) et Conventions créées ; colonnes Contacts.Nom_complet et Structures.Adresse ajoutées ; règles posées sur les deux tables, avec un refus final ; 6 essais « Voir en tant que » réussis (Régional, Départemental, ANS, National).
Ce que j'ai fait corriger : colonne Conventions.DD qui pointait vers DR au lieu de DD ; conditions newRec.Action.DR et newRec.Action.DD remplacées par newRec.DR et newRec.DD ; règle de refus final ajoutée aux deux tables.
Tests : 6 essais manuels, 6 réussis ; lignes d'essai supprimées
Fichiers modifiés : aucun dans le dépôt
Build refait : pas nécessaire
Commit : aucun (fiche seule)

## Tâche C13 — Texte d'un modèle de convention vers contenu pdfmake (S2, tâche 2.1)

Date : 2026-10-22
Agent : dev-backend
Prompt : tâche 2.1 du plan, syntaxe relevée dans les 3 modèles (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : fonction pure conventionVersContenuPdf(texte) ajoutée à la fin de src/actions-dashboard/script.js, avec 3 fonctions d'aide (conventionBlocs, conventionRuns, conventionTexte) ; titres, retraits, listes à puces et numérotées, gras, italique, souligné, exposant, liens (texte puis adresse), notes rangées à la fin ; styles nommés seulement (titre1, titre2, titre3, titre, paragraphe, retrait, liste, note) ; 11 points ambigus signalés ; aucun écran ni test touché.
Ce que j'ai fait corriger : rien ; validé : retour à la ligne simple gardé dans le paragraphe, ligne entièrement en gras = titre, titres sans niveau.
Tests : npm test 180/180 réussis (rien de cassé) ; la nouvelle fonction n'est pas encore testée (testeur à suivre) ; exposant et souligné de pdfmake 0.3.3 à vérifier sur une page d'essai à la tâche PDF
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : ccc3dcd

## Tâche C14 — Tests de la conversion du texte d'un modèle vers pdfmake (S2, tâche 2.2)

Date : 2026-10-22
Agent : testeur
Prompt : 18 cas tirés des 3 modèles (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : nouveau fichier de test, 22 tests (les 18 cas demandés, dont certains en 2 ou 3 parties, plus un cas 2c ajouté et signalé) ; comparaison de la structure complète ; aucun bug trouvé ; src/ non touché.
Ce que j'ai fait corriger : l'agent a lancé lui-même node --test, ce qui ne remplace pas npm test lancé par Hanta ; fichier renommé en test/convention-modele.test.js, nom prévu au backlog (commit 2198a5b) ; les messages des commits af85b34 et 4ae3289 disent « tâche 2.1 » au lieu de 2.2.
Tests : npm test 202/202 réussis
Fichiers modifiés : test/convention-modele.test.js (créé sous le nom test/convention.test.js, puis renommé)
Build refait : pas nécessaire (src/ inchangé)
Commit : af85b34

## Tâche C15 — Remplissage des cases du modèle de convention (S2, tâche 2.3)

Date : 2026-10-22
Agent : dev-backend
Prompt : tâche 2.3 du plan, pointillés laissés en vrais points (décision du 2026-10-22)

Note /5 : sans objet
Ce qui allait : conventionVersContenuPdf(texte, valeurs) remplit les cases après l'analyse (une valeur n'est jamais relue comme du Markdown, la mise en forme est gardée) ; nouvelle fonction conventionCasesManquantes(texte, valeurs) ; \[ imprime un crochet ; fonction d'aide conventionValeurDeCase ; pointillés non touchés ; rien lancé par l'agent.
Ce que j'ai fait corriger : rien ; points signalés pour le testeur : tout texte entre crochets est une case ([x], [1]), \] non géré, valeur avec retour à la ligne non vérifiée dans pdfmake ; le blocage de la génération se fera à l'écran avec conventionCasesManquantes.
Tests : npm test 202/202 réussis (rien de cassé) ; les nouvelles fonctions ne sont pas encore testées (testeur à suivre)
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : b0f593b

## Tâche C16 — Tests du remplissage des cases (S2, tâche 2.4)

Date : 2026-10-22
Agent : testeur
Prompt : 11 cas du remplissage des cases (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : 22 tests ajoutés dans test/convention-modele.test.js (44 au total dans ce fichier) ; cases dans paragraphe, gras, titre, liste, retrait et note ; caractères spéciaux ; apostrophe typographique ; cases vides ; \[ ; liens et notes non remplacés ; liste des cases manquantes ; clés comme constructor ; aucune commande lancée par l'agent.
Ce que j'ai fait corriger : rien ; un test ajouté en plus (clé constructor écrite dans l'objet) gardé ; valeur 0 et case vide [ ] non testées (absentes des modèles).
Tests : npm test 224/224 réussis
Fichiers modifiés : test/convention-modele.test.js
Build refait : pas nécessaire (src/ inchangé)
Commit : a7e8583

## Tâche C17 — Description du PDF de la convention pour pdfmake (S2, tâche 2.5)

Date : 2026-10-22
Agent : dev-backend
Prompt : tâche 2.5 du plan, repères {saut-de-page}, {signatures} et {signatures:lieu-date}, logo facultatif (Q-C ouverte)

Note /5 : sans objet
Ce qui allait : repères reconnus seuls sur leur ligne ; signatures en deux colonnes (organisation sportive à gauche, France Travail à droite) remplies par les cases, d'un seul tenant ; notes renumérotées dans l'ordre du premier appel, textes à la fin (provisoire, Q-A) ; nouvelles fonctions conventionProblemesNotes et conventionDocumentPdf (A4, « Page X sur Y », logo seulement si image data:image/) ; réglages regroupés dans CONVENTION_MISE_EN_PAGE ; rien lancé par l'agent.
Ce que j'ai fait corriger : rien ; points signalés : note définie deux fois = la première gardée, repères non reconnus dans un retrait, page blanche possible si {saut-de-page} est en dernier, hauteur des signatures à régler en 7.6, noms des cases avec apostrophe typographique.
Tests : npm test 224/224 réussis (rien de cassé) ; les nouvelles fonctions ne sont pas encore testées (testeur à suivre)
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : 7e951b4

## Tâche C18 — Tests de la description du PDF (S2, tâche 2.6)

Date : 2026-10-22
Agent : testeur
Prompt : 12 cas de la tâche 2.6 (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : 19 tests ajoutés (63 dans test/convention-modele.test.js) ; saut de page, signatures avec et sans valeurs, variante lieu-date, repères dans un retrait, renumérotation des notes, problèmes de notes, document A4, pied « Page 1 sur 3 », logo accepté ou ignoré, réglages de CONVENTION_MISE_EN_PAGE ; un test ajouté en plus (copie des réglages) gardé ; données fictives.
Ce que j'ai fait corriger : rien ; l'agent a lancé grep et cat >> malgré la consigne (sans danger) ; à faire plus tard : ajouter CONVENTION_MISE_EN_PAGE à EXPORTED dans test/helpers/widget.js, car le test 18 relit le script avec une expression régulière (fragile).
Tests : npm test 243/243 réussis
Fichiers modifiés : test/convention-modele.test.js
Build refait : pas nécessaire (src/ inchangé)
Commit : c7a780e

## Tâche C19 — Lecture des tables de la convention (S3, tâche 3.1)

Date : 2026-10-22
Agent : dev-backend
Prompt : tâche 3.1 du plan, lecture seule

Note /5 : sans objet
Ce qui allait : Contacts, Conventions et Modeles_convention ajoutées à TABLES (une ligne, plus un commentaire) ; données dans state.raw ; une table refusée ou absente donne une liste vide grâce au try/catch existant de load(), sans gêner les autres tables ; aucune valeur dans la console ; rien lancé par l'agent.
Ce que j'ai fait corriger : rien ; à noter pour le README (10.2) : noms, e-mails et téléphones de Contacts et texte des modèles lus à chaque chargement.
Tests : npm test 243/243 réussis (rien de cassé) ; la lecture des 3 tables n'est pas encore testée (testeur à suivre)
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : 977d16b

## Tâche C20 — Tests de la lecture des tables de la convention (S3, tâche 3.2)

Date : 2026-10-22
Agent : testeur
Prompt : 4 cas de la tâche 3.2 (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : nouveau fichier test/convention-donnees.test.js, 11 tests (lecture de chaque table, refus de chaque table sans gêner Actions, profil ANS avec les 3 tables refusées, console sans valeur de ligne) ; loadWidget() accepte des options facultatives fetchTable et console, sans changement pour les autres tests ; rien lancé par l'agent.
Ce que j'ai fait corriger : colonnes fictives inventées (Reference…) remplacées par les vrais noms de colonnes ; limite connue : seul le refus par erreur est simulé.
Tests : npm test 254/254 réussis
Fichiers modifiés : test/convention-donnees.test.js (créé), test/helpers/widget.js
Build refait : pas nécessaire (src/ inchangé)
Commit : 9a85dc5

## Tâche C21 — État du bloc Convention et blocage de la génération (S3, tâche 3.3)

Date : 2026-10-22
Agent : dev-backend
Prompt : tâche 3.3 du plan, puis correction (ville du club)

Note /5 : sans objet
Ce qui allait : conventionEtat (À générer, Générée, Signée, Sans modèle, Droits insuffisants ; Signée l'emporte ; plus petit id gardé en cas de doublon) et conventionBlocage (agence, club, dispositif, adresse, dans cet ordre, avec message) ; state.tablesRefusees rempli par load() (noms de tables seulement) ; 3 messages proposés (agence, club, dispositif), à revoir en 4.1 ; rien lancé par l'agent.
Ce que j'ai fait corriger : le widget ne lisait pas Communes (blocage « adresse » permanent) ; colonne formule Structures.Ville (Texte) créée dans le document DEV, et adresse du club lue dans Adresse, Code_postal et Ville ; à créer aussi dans TEST puis en PROD avant la fusion. Q-B (corbeille, annulée) toujours ouverte.
Tests : npm test 254/254 réussis (rien de cassé) ; les nouvelles fonctions ne sont pas encore testées (testeur à suivre)
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : 63a5d62

## Tâche C22 — Tests de l'état du bloc et du blocage (S3, tâche 3.4)

Date : 2026-10-22
Agent : testeur
Prompt : 8 cas de la tâche 3.4 (préparé dans le projet Claude)

Note /5 : sans objet
Ce qui allait : tests ajoutés dans test/convention-donnees.test.js : les 5 états, Signée l'emporte, pièces jointes vides, doublon (plus petit id gardé), blocage par élément avec message exact, ordre du blocage, tout renseigné, state.tablesRefusees après un vrai load() ; 3 tests ajoutés en plus (autre dispositif, refus de Contacts sans effet, convention d'une autre action ignorée), gardés ; données fictives avec les vrais noms de colonnes.
Ce que j'ai fait corriger : rien ; décompte de l'agent inexact (22 annoncés, 23 de plus selon npm test) ; deux echo lancés par erreur, sans effet ; code postal « 0 » non testé (Code_postal est du texte).
Tests : npm test 277/277 réussis
Fichiers modifiés : test/convention-donnees.test.js
Build refait : pas nécessaire (src/ inchangé)
Commit : b7b703e

## Tâche C23 — Mise à jour de la note UX de la convention (S4, tâche 4.1)

Date : 2026-10-22
Agent : designer-ux
Prompt : tâche 4.1 du plan, puis correction avec les réponses de Hanta

Note /5 : sans objet
Ce qui allait : droits des profils FT ; 5 états dont « Droits insuffisants » ; 4 messages de blocage exacts, un seul à la fois, bouton grisé avec aria-disabled et aria-describedby, help-block dans role="status" ; « Ajouter un contact » retiré, message si le club n'a aucun contact ; phrase d'aide à l'état « Générée » (imprimer, compléter, signer, déposer) ; écarts avec la maquette listés.
Ce que j'ai fait corriger : pas de lecture du profil (tous les profils refusés, ANS compris, voient « Droits insuffisants ») ; blocage sur les données enregistrées ; « Enregistrer » actif sans contact ; la note l'emporte sur la maquette, qui n'est plus à jour ; note marquée validée ; l'agent a lancé grep et ls (lecture seule) malgré la consigne.
Tests : sans objet (documentation)
Fichiers modifiés : docs/ux/convention.md
Build refait : pas nécessaire
Commit : e47240b

## Tâche C24 — Bloc « Convention » dans la fiche d'action (S4, tâche 4.2)

Date : 2026-10-23
Agent : dev-interface
Prompt : tâche 4.2 du plan, lecture A (aucun bouton, aucun message de blocage)

Note /5 : 5
Ce qui allait : bloc en bas de la fiche, style des autres blocs (edit-card, section-head, edit-fields) ; conventionEtat réutilisée sans modification ; textes des 5 états copiés de la note ; aucun bouton, aucun clic, aucune lecture du profil ; classes convention-fields et convention-aide ; couleur --muted déjà définie dans le tableau de bord (variable du design system) ; aucune commande lancée par l'agent ; texte ajouté signalé.
Ce que j'ai fait corriger : rien. Texte ajouté par l'agent et accepté : « Convention générée. » et « Convention signée. » quand la date est vide (à reporter dans docs/ux/convention.md en 10.2).
Tests : 277 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : « Aucune convention générée » et « Pas encore de modèle » s'affichent. Non vus à l'écran : Générée, Signée (format de la date) et Droits insuffisants (l'ANS ne voit pas le tableau de bord), à couvrir en 4.3.
Fichiers modifiés : src/actions-dashboard/script.js, src/actions-dashboard/style.css, actions-dashboard.html
Build refait : oui
Commit : 5a38b41

## Tâche C25 — Tests du bloc « Convention » (S4, tâche 4.3)

Date : 2026-10-23
Agent : testeur
Prompt : tâche 4.3 du plan, 7 points à tester, puis correction sur l'écart de comptage

Note /5 : 5
Ce qui allait : nouveau fichier test/convention-bloc.test.js ; les 7 points couverts (5 états avec textes exacts, date en jour/mois/année, date vide, Signée l'emporte, aucun élément cliquable, aucun message de blocage, classes autorisées) et la place du bloc dans la fiche ; un commentaire par test sur ce qui le ferait échouer ; jeu d'essai du blocage vérifié avant usage ; dates à midi UTC ; données fictives ; src/ non modifié ; aucune commande lancée.
Ce que j'ai fait corriger : rien dans le code. Compte rendu faux sur le nombre de tests (28 annoncés, 27 réels) : l'agent avait retiré 2 tests sans le dire (un doublon, un test qui comparait une liste à elle-même).
Tests : 304 passés, 0 échec (npm test) ; 27 passés sur 27 (node --test test/convention-bloc.test.js).
Fichiers modifiés : test/convention-bloc.test.js (nouveau)
Build refait : pas nécessaire (src/ inchangé)
Commit : e4691fa

## Tâche C26 — Recette R1 de la convention : cas de test et campagne C01

Date : 2026-10-23
Agent : recetteur (écriture des cas), puis Hanta (relecture et exécution)
Prompt : cas de recette de R1 (affichage du bloc), puis correction des valeurs selon les listes du carnet

Note /5 : 5
Ce qui allait : 15 cas en lecture seule, textes copiés de la note UX, données d'essai précises (dates à 12:00), « Droits insuffisants » non jouable et renvoyé aux tests de C25, absence de boutons signalée comme normale.
Ce que j'ai fait corriger : ID (CONV-01 à 15), Fonction, Type et Automatisable aux valeurs du carnet, 3 tests de fumée au lieu de 5, Rejouable_PROD à Oui, pas de nouvelle DR ni DD, pas de comptes inventés, VoiceOver. Corrigé ensuite à la main : Automatisable à Non pour CONV-08 à 15, ligne sur le mode sombre.
Tests : campagne C01 jouée en local sur le document DEV (TEST occupé par la recette des contacts), version 7e951b4 : 15 cas OK sur 15. npm test : 368 passés sur 368, après la fusion de main.
Fichiers modifiés : docs/tests/cas-de-test-convention.tsv, docs/tests/cas-de-test-convention.md
Build refait : pas nécessaire
Commit : cas de test commités avant la fusion
Reste à faire : campagne C02 sur TEST, jouée par un autre développeur. Mode sombre du tableau de bord à traiter à part.

## Tâche C27 — Bouton « Générer » et fenêtre Convention en lecture seule (S5, tâche 5.1a)

Date : 2026-10-23
Agent : dev-interface
Prompt : tâche 5.1a (découpage de la 5.1), puis correction du style de la fenêtre

Note /5 : 5
Ce qui allait : bouton seulement à l'état À générer ; bouton grisé avec aria-disabled et aria-describedby, un seul message de blocage, texte caché ; fenêtre en lecture seule (club, SIRET, siège, agence, adresse), valeurs échappées ; fermeture par Fermer et Échap, focus rendu au bouton, focus gardé dans la fenêtre ; périmètre respecté (pas de signataires, pas de bloc Modèle et Année) ; 4 tests en échec annoncés à l'avance.
Ce que j'ai fait corriger : la ligne CSS des fenêtres Ajout et Suppression, modifiée alors qu'un test la vérifie au caractère près ; remise à l'identique, règle séparée pour #conventionModal. Libelle_agence dite « confirmée par le backlog » à tort : la colonne était déjà utilisée dans le code (vérifié).
Tests : 368 tests, 364 passés, 4 échecs attendus (tests de la 4.2, mis à jour en C28). Vérifié à l'écran dans le document DEV : bouton grisé et message pour A7, ouverture de la fenêtre pour A1, Échap et focus, aucun bouton pour A2 à A6.
Fichiers modifiés : src/actions-dashboard/index.html, script.js, style.css, actions-dashboard.html
Build refait : oui
Commit : 5ebcf04

## Tâche C28 — Tests du bouton « Générer » et de la fenêtre (S5, tâche 5.3a)

Date : 2026-10-23
Agent : testeur
Prompt : tâche 5.3a, mise à jour des 4 tests de la 4.2 et tests de la 5.1a

Note /5 : 5
Ce qui allait : 4 tests mis à jour sans suppression ; 26 tests ajoutés dans test/convention-fenetre.test.js, chacun avec son commentaire « Échoue si… » ; helpers/widget.js non modifié ; nombre annoncé égal au nombre réel.
Ce que j'ai fait corriger : rien. Constats à traiter : message « Renseignez le dispositif » impossible à afficher (note UX, en 10.2) ; test « aucun libellé de bouton » devenu fragile (en 5.3b) ; tests Tab et Maj+Tab à adapter quand la 5.1b ajoutera des champs.
Tests : 394 passés, 0 échec (npm test).
Fichiers modifiés : test/convention-bloc.test.js, test/convention-fenetre.test.js (nouveau)
Build refait : pas nécessaire (src/ inchangé)
Commit : c937fe8

## Tâche C29 — Champs de la fenêtre Convention, sans enregistrement (S5, tâche 5.1b)

Date : 2026-10-23
Agent : dev-interface
Prompt : tâche 5.1b, plus trois réponses de Hanta (bouton Enregistrer seul, brouillon sans contrôle des champs obligatoires, « Fonction non renseignée ») et le message de l'année

Note /5 : 4
Ce qui allait : trois blocs, liste des signataires du club, fonction en lecture seule, « Directeur d'agence » prérempli, pied sans « Générer », contrôle de l'année seul, point d'appel conventionEnregistrer pour la 5.2 ; questions posées au lieu d'inventer ; 5 tests en échec annoncés à l'avance.
Ce que j'ai fait corriger : bug du message d'erreur de l'année visible dès l'ouverture (classe help-block avec invalid-feedback), voir C30.
Tests : 389 passés, 5 échecs annoncés (mis à jour en C31). Vérifié à l'écran dans le document DEV : trois blocs, signataires, fonction, année refusée puis acceptée au clic suivant, Échap.
Fichiers modifiés : src/actions-dashboard/script.js, style.css, actions-dashboard.html
Build refait : oui
Commit : 940d8b9

## Tâche C30 — Bug : message d'erreur de l'année toujours visible

Date : 2026-10-23
Agents : relecteur (cause), testeur (test qui échoue), dev-interface (correction)
Prompt : cycle d'un bug

Note /5 : 5
Ce qui allait : cause trouvée par comparaison avec la fenêtre d'ajout (help-block en plus), alerte du haut vérifiée non concernée ; cause confirmée par Hanta dans l'inspecteur (règle .help-block.invalid-feedback) ; test en échec avant la correction (6 échecs), vert après (5 échecs restants, attendus).
Ce que j'ai fait corriger : rien. dev-interface a affirmé « le message n'est plus visible » sans l'avoir vérifié, et a décrit à tort qu'un champ vide affiche l'erreur.
Tests : 395 tests, 390 passés, 5 échecs attendus. Vérifié à l'écran : aucun message à l'ouverture, message seulement pour une année invalide.
Fichiers modifiés : src/actions-dashboard/script.js, test/convention-fenetre.test.js
Build refait : oui
Commit : 940d8b9 (code) et aac4996 (test)

## Tâche C31 — Note UX à jour et tests de la fenêtre (S5, tâche 5.3b, première partie)

Date : 2026-10-23
Agents : designer-ux (note), Claude Code sans agent (décisions D-4 à D-6), testeur (tests)
Prompt : décisions du jour reportées dans la note, puis tests de la 5.1b

Note /5 : sans objet
Ce qui allait : note datée « mis à jour le 2026-10-23 », décisions séparées des propositions (D-3 à décider avant S7) ; 19 tests ajoutés, 6 mis à jour, 0 retiré ; test fragile « aucun libellé de bouton » vraiment corrigé ; écart code/note signalé sans être caché.
Ce que j'ai fait corriger : rien. Le testeur a lancé ses deux fichiers de test lui-même malgré la consigne. Reste à faire : la phrase « obligatoires pour générer la convention » dans le code (écart signalé par le testeur), le nom du test « deux blocs », le commentaire de keepFocusInConvention.
Tests : 414 passés, 0 échec (npm test).
Fichiers modifiés : docs/ux/convention.md, test/convention-fenetre.test.js, test/convention-bloc.test.js
Build refait : pas nécessaire
Commit : Commit : 5872cd1 (note) et aac4996 (tests)

## Tâche C32 — Écart : phrase des champs obligatoires de la fenêtre Convention

Date : 2026-10-23
Agents : testeur (test qui échoue), dev-interface (correction)
Prompt : écart signalé en C31 entre la note et le code

Note /5 : 5
Ce qui allait : test du texte exact, en échec avant la correction (415 tests, 1 échec) ; risque de l'apostrophe signalé par le testeur et pris en compte ; correction limitée à la phrase et au commentaire de keepFocusInConvention ; test « trois blocs » renommé.
Ce que j'ai fait corriger : rien. dev-interface a lu la note avec grep malgré la consigne (lecture seule, sans conséquence).
Tests : 415 passés, 0 échec (npm test).
Fichiers modifiés : test/convention-fenetre.test.js, src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : Commit : 74cafa9 (correction) et 0af812d (test)

## Tâche C33 — Enregistrement des informations de la convention (S5, tâche 5.2)

Date : 2026-10-23
Agent : dev-backend
Prompt : tâche 5.2, avec le préremplissage à la réouverture

Note /5 : sans objet
Ce qui allait : une seule opération applyUserActions, mise à jour de la ligne existante (la plus ancienne en cas de doublon) sinon création ; six colonnes écrites, jamais les colonnes de PDF, de date ni DR et DD ; valeurs vides correctes (0, null, "") ; messages de la note, fenêtre laissée ouverte ; rien dans la console ; préremplissage à la réouverture.
Ce que j'ai fait corriger : rien. À décider en S8 : quel modèle enregistrer lors d'une re-génération (celui de la génération ou le modèle actif). À regarder en R2 : message hors de l'écran sur un petit écran.
Tests : 415 passés, 0 échec. Vérifié à l'écran dans le document DEV sur ESSAI-CONV-A1 : création d'une seule ligne, réouverture préremplie, mise à jour sans doublon, année vide écrite vide, enregistrement avec « Voir en tant que » FT Régional. L'agence d'essai a dû être rattachée à une DD et une DR existantes.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : cb52eb6

## Tâche C34 — Tests de l'enregistrement de la convention (S5, tâche 5.3b, deuxième partie)

Date : 2026-10-23
Agent : testeur
Prompt : tests de la 5.2 (10 points), puis correction de 6 tests

Note /5 : sans objet
Ce qui allait : nouveau fichier test/convention-enregistrement.test.js, 19 tests, chacun avec « Échoue si… » ; helpers/widget.js non modifié ; risque d'erreur dans ses doublures annoncé à l'avance.
Ce que j'ai fait corriger : 6 tests en échec alors que le code était bon (comparaison stricte d'objets venant du bac à sable) ; ajout d'une fonction ordinaire() avant la comparaison, sans relâcher aucune vérification, plus un contrôle explicite de l'identifiant null.
Tests : 434 tests, 428 passés, 6 échecs, puis 434 passés, 0 échec après correction (npm test).
Fichiers modifiés : test/convention-enregistrement.test.js (nouveau)
Build refait : pas nécessaire
Commit : c5928e3

## Tâche C35 — Chargement de pdfmake (S7, tâche 7.1)

Date : 2026-10-23
Agent : dev-backend
Prompt : tâche 7.1, avec les adresses et les empreintes SRI calculées par Hanta (fichiers vérifiés en HTTP 200)

Note /5 : sans objet
Ce qui allait : version 0.3.3 figée, deux scripts chargés dans l'ordre avec integrity, crossorigin et referrerpolicy ; un seul chargement par page, nouvel essai possible après un échec ; erreur reconnaissable (pdfmake-non-charge), rien dans la console ; rien chargé à l'ouverture ; enregistrement de Roboto compris en lisant le fichier, sans deviner.
Ce que j'ai fait corriger : rien. À traiter en 7.2 : délai maximum de chargement (sinon attente sans fin, Échap et Fermer étant ignorés pendant la génération). À vérifier en 7.2 : nom de la police enregistrée.
Tests : 434 passés, 0 échec (npm test). Tests propres à 7.1 prévus en 7.3.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : b7fdb57

## Tâche C36 — Génération du PDF de la convention, sans écran (S7, tâche 7.2)

Date : 2026-10-23
Agent : dev-backend
Prompt : tâche 7.2, neuf étapes dans l'ordre de la décision D-S7-4

Note /5 : sans objet
Ce qui allait : conventionGenerer suit les neuf étapes ; contrôle de tous les champs obligatoires avec les six messages validés (D-3) ; enregistrement silencieux ; délai de 20 secondes pour pdfmake ; envoi du fichier par la méthode du logo de clubs, jeton jamais affiché ; une seule opération pour PDF_genere et Date_generation (D-S7-1) ; neuf codes d'erreur ; rien d'écrit avant la dernière opération ; risques signalés honnêtement.
Ce que j'ai fait corriger : la liste des cases n'avait jamais été décidée (une partie inventée par l'agent) : liste officielle validée par Hanta et écrite dans la note ; apostrophe droite refusée et case connue mais vide traitée comme inconnue, corrigées en C37.
Tests : 434 passés, 0 échec (npm test). Tests propres à 7.2 prévus en 7.3.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : b15f049
Reste à vérifier au premier essai dans le document DEV : rattachement de la pièce jointe par un non-propriétaire (« Voir en tant que » FT Régional), formats de la pièce jointe et de la date, getBlob de pdfmake 0.3.3, nom de la police. Logo absent (Q-C ouverte). Colonne Modele non mise à jour à la génération (S8).

## Tâche C37 — Cases du modèle : apostrophes et cases vides (S7, correction de la 7.2)

Date : 2026-10-23
Agents : dev-backend (code), testeur (tests)
Prompt : liste officielle des cases décidée par Hanta et écrite dans la note ; deux règles à appliquer

Note /5 : sans objet
Ce qui allait : les deux apostrophes acceptées dans conventionValeurDeCase, qui sert aussi au remplacement et au bloc de signature ; case connue mais vide remplacée par 28 points (longueur reprise du bloc de signature, CONVENTION_POINTILLES) ; case inconnue toujours bloquante avec son nom d'origine ; [Année] dans un modèle sans année reste bloquante (gardé volontairement). Côté tests : l'ancien test de la règle 2.4 mis à jour, nouvelles règles couvertes.
Ce que j'ai fait corriger : rien. Le testeur a annoncé 9 tests ajoutés pour 10 réels.
Tests : 434 tests, 433 passés, 1 échec attendu (ancienne règle), puis 444 passés, 0 échec (npm test).
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-modele.test.js
Build refait : oui
Commit : 65059ce (code) et 1d5b2d8 test (tests)
Reste à faire : longueur des pointillés à vérifier sur papier (7.6).

## Tâche C38 — Bouton « Générer » dans la fenêtre Convention (S7, tâche 7.2b)

Date : 2026-10-24
Agent : dev-interface
Prompt : tâche 7.2b, décisions D-S7-1 à D-S7-7 de la note

Note /5 : 5
Ce qui allait : bouton principal en dernier dans le pied, grisé sans contact ; verrouillage avant toute opération asynchrone, Échap et Fermer ignorés pendant l'attente ; message exact par code d'échec, saisie gardée, focus sur le bouton ; réussite : fenêtre fermée, seul le bloc refait, message « Convention générée. », focus provisoire sur ce message ; 6 tests en échec annoncés à l'avance ; deux fonctions existantes adaptées et signalées.
Ce que j'ai fait corriger : rien. À reprendre en finition : espacement écrit en dur (-16px), espace en trop au-dessus du texte du bloc (vu à l'écran).
Tests : 444 tests, 438 passés, 6 échecs attendus (mis à jour en C40). Premier vrai PDF dans le document DEV en propriétaire : 10 cases remplies, nom du fichier, saut de page, numéros de page, signatures sur deux colonnes, gras. Logo absent (Q-C). Note placée en fin de document (Q-A).
Fichiers modifiés : src/actions-dashboard/script.js, style.css, actions-dashboard.html
Build refait : oui
Commit : 64a62ef (avec la correction C39)

## Tâche C39 — Bug : un FT Régional ne pouvait pas générer (rattachement du PDF)

Date : 2026-10-24
Agents : relecteur (cause), testeur (tests qui échouent), dev-backend (correction)
Prompt : cycle d'un bug, message rattachement-echoue en « Voir en tant que » FT Régional

Note /5 : 5
Ce qui allait : cause confirmée par comparaison avec le logo de clubs (applyUserActions refusé à un non-propriétaire pour une pièce jointe neuve), cause probable et cause prouvée bien distinguées ; 11 tests, dont 10 en échec avant la correction ; correction par une seule requête PATCH REST qui écrit PDF_genere et Date_generation (D-S7-1 respectée), même jeton que l'envoi, jamais affiché, sans repli.
Ce que j'ai fait corriger : rien.
Tests : 455 tests, 6 échecs attendus de la 7.2b et 10 du rattachement, puis 449 passés (seuls les 6 de la 7.2b restants). Vérifié dans le document DEV : génération réussie en « Voir en tant que » FT Régional.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-generation.test.js (nouveau)
Build refait : oui
Commit : 64a62ef (code) et 8bbec31 (tests)
Reste à faire : fichier envoyé mais non rattaché si l'écriture échoue (fichier orphelin, à voir avec S8).

## Tâche C40 — Tests de l'écran du bouton « Générer » (S7, tâche 7.3, première partie)

Date : 2026-10-24
Agent : testeur
Prompt : mise à jour des 6 tests de la 7.2b et tests de l'écran

Note /5 : 5
Ce qui allait : 6 tests mis à jour sans retrait ; 26 tests ajoutés, dont un nouveau fichier test/convention-generer-ecran.test.js (choix expliqué) ; un message exact vérifié par code d'échec ; noms de cases avec HTML affichés comme du texte ; compte annoncé exact (481).
Ce que j'ai fait corriger : rien. Le testeur a lancé des commandes de lecture malgré la consigne.
Tests : 481 passés, 0 échec (npm test).
Fichiers modifiés : test/convention-fenetre.test.js, test/convention-bloc.test.js, test/convention-generer-ecran.test.js (nouveau)
Build refait : pas nécessaire
Commit : 66c6a40

## Tâche C41 — « Voir la convention » (S7, tâche 7.4) et bug du jeton du propriétaire

Date : 2026-10-24
Agents : dev-interface (bouton, puis correction), relecteur (enquête)
Prompt : tâche 7.4, puis cycle d'un bug (403 « Cannot access attachment »)

Note /5 : sans objet
Ce qui allait : onglet ouvert au clic (bloqueur de fenêtres), jeton dans des variables locales, ouverture depuis une adresse blob: libérée au bout de 60 s, opener à null, « Ouverture en cours… », message d'échec de la note, onglet vide refermé, focus sur « Voir la convention » après une génération (D-S7-6).
Ce que j'ai fait corriger : le propriétaire recevait 403 « Cannot access attachment ». Enquête : numéro de fichier correct (12 = 12), type de colonne correct, règles d'accès correctes ; cause : le jeton en lecture seule fait passer le propriétaire au niveau lecteur, refusé par les règles par défaut. Correction : jeton d'écriture, avec un commentaire qui interdit de le remettre en lecture seule.
Leçon : « Voir en tant que » ne simule pas l'utilisateur pour les jetons du widget. La génération « réussie en Régional » de C39 avait été faite avec le jeton du propriétaire. Preuve réelle obtenue avec un compte non propriétaire (éditeur, profil FT Régional complet dans Utilisateurs) : génération et « Voir » réussies.
Tests : 481 tests, 6 échecs attendus, puis 495 tests, 1 échec (test du bug), puis 495 passés, 0 échec (npm test). Vérifié à l'écran en propriétaire : PDF ouvert depuis une adresse blob:.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : e719ebf
Reste à faire : requestTableColumns utilise aussi un jeton en lecture seule (choix de Statut, Public, Format) ; pour un propriétaire, repli probable sur la liste de secours. Tâche à part.

## Tâche C42 — Tests de « Voir la convention » (S7, tâche 7.5)

Date : 2026-10-24
Agent : testeur
Prompt : mise à jour de 6 tests, tests de « Voir », test du bug

Note /5 : 5
Ce qui allait : 6 tests mis à jour sans retrait ; 14 tests dans test/convention-voir.test.js, dont le test du bug, seul en échec avant la correction, comme annoncé ; doublures justes du premier coup ; aucun jeton ni texte technique vérifié dans chaque échec.
Ce que j'ai fait corriger : rien.
Tests : 495 passés, 0 échec après la correction (npm test).
Fichiers modifiés : test/convention-bloc.test.js, test/convention-generer-ecran.test.js, test/convention-voir.test.js (nouveau)
Build refait : pas nécessaire
Commit : 445b24d

## Tâche C43 — Fin des tests de la génération (S7, tâche 7.3)

Date : 2026-10-24
Agent : testeur
Prompt : tests du chargement de pdfmake, du nom du fichier, du contrôle de « Générer » et des neuf codes d'erreur

Note /5 : sans objet
Ce qui allait : 53 tests, tous verts du premier coup (compte annoncé exact) ; nouveau fichier test/convention-pdfmake.test.js, choix expliqué ; minuterie simulée pour le délai de 20 s ; pour chaque code d'erreur : rien dans PDF_genere ni Date_generation, état conservé, ni jeton ni nom de personne dans l'erreur, le message ou la console ; ordre des étapes (D-S7-4) vérifié.
Ce que j'ai fait corriger : rien. Le testeur a lancé des commandes de lecture et node --check.
Tests : 548 passés, 0 échec (npm test).
Fichiers modifiés : test/convention-generation.test.js, test/convention-pdfmake.test.js (nouveau)
Build refait : pas nécessaire
Commit : 7b378e5
À faire plus tard : après un délai de 20 s dépassé, un nouvel essai échoue tant que la page n'est pas rechargée, alors que le message dit « Réessayez » (petite tâche dev-backend). Commentaire d'en-tête périmé dans convention-generation.test.js.

## Tâche C44 — Mise en page du PDF (S7, tâche 7.7a) et bug de pageBreakBefore

Date : 2026-10-25
Agents : designer-ux (§11 de la note), Claude Code sans agent (mesures et décisions D-MEP), dev-backend (code et correction)
Prompt : §11 « Mise en page du PDF » d'après le Word officiel, hors logos ; puis correction de pageBreakBefore

Note /5 : sans objet
Ce qui allait : §11 sans mesure inventée, mesures manquantes relevées dans le Word et décisions D-MEP-1 à 7 ; code : marges 2,5 cm, Roboto 11 pt justifié, titres, retraits et espaces, numéro de page seul absent de la page 1, bloc « Fait à… » + signatures insécable, nouveau marqueur {signatures:ft-gauche}. Questions posées au lieu d'inventer (puce, ordre des signatures).
Ce que j'ai fait corriger : génération impossible (echec-inattendu) : pageBreakBefore écrite pour pdfmake 0.2, plantait en 0.3.3 (« Cannot read properties of undefined (reading 'length') », relevé par Hanta avec la pause sur exception du navigateur) ; corrigée et rendue robuste (renvoie false si un argument manque).
Décisions de Hanta : puce ronde acceptée ; ordre intitulé, nom, fonction, espace pour signer ; un titre suivi d'au moins une ligne suffit.
Tests : 476 tests, 1 fichier en échec au chargement (corrigé en C45), puis 582 passés, 0 échec. Vérifié à l'écran dans le document DEV : titre centré, texte justifié, sous-titres en retrait, numéros de page, « Fait à… » collé aux signatures avec France Travail à gauche.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : e8ab27a
Reste à faire : logos (7.7b) ; longueur des pointillés (« Fait à », SIRET, cases vides) après l'essai sur papier (7.6) ; vérifier sur un vrai PDF qu'un titre en bas de page passe à la suivante. Agent : nouvelles commandes de lecture malgré la consigne.

## Tâche C45 — Tests de la mise en page du PDF (S7, tâche 7.7a)

Date : 2026-10-25
Agent : testeur
Prompt : réparer le chargement de convention-modele.test.js, mettre à jour l'ancienne mise en page, tester le §11 et pageBreakBefore

Note /5 : sans objet
Ce qui allait : chargement réparé sans toucher à script.js ; valeurs attendues écrites en clair (pas relues dans le réglage) ; pageBreakBefore testée avec des arguments absents ou à la façon de pdfmake 0.2 ; compte annoncé exact (582).
Ce que j'ai fait corriger : rien.
Tests : 582 passés, 0 échec (npm test).
Fichiers modifiés : test/convention-modele.test.js
Build refait : pas nécessaire
Commit : 96f9185

## Tâche C46 — Logos de la convention (S7, tâche 7.7b) et réglages après comparaison avec le Word

Date : 2026-10-25
Agents : dev-backend (logos, puis réglages), Claude Code sans agent (note §11), testeur (tests)
Prompt : tâche 7.7b (colonnes Logo et Logo_partenaire de Modeles_convention), puis réglages décidés par Hanta en comparant le PDF au Word

Note /5 : sans objet
Ce qui allait : logos lus dans Grist au moment de la génération ; PNG et JPEG reconnus d'après leurs octets ; jamais agrandis ni déformés ; un seul jeton par génération, en écriture, jamais affiché ; un logo absent ou illisible ne bloque pas (logosManquants) ; ancien logo d'en-tête retiré ; source pdfmake citée.
Ce que j'ai fait corriger : après comparaison avec le Word : haut des logos à 1,25 cm du haut de la page, titre 24 pt sous les logos, titre en retrait de 1 cm à gauche et à droite et 24 pt après. Côté tests : un JPEG d'essai trop haut (réduit à juste titre par le code).
Tests : 582 tests, 10 échecs attendus, puis 633 tests, 1 échec (test du JPEG), puis 633 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : logo à bonne taille, en haut de la première page seulement ; génération sans logo quand la colonne est vide.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, docs/ux/convention.md (§11.1, §11.2), test/convention-generation.test.js, test/convention-modele.test.js, test/convention-logos.test.js (nouveau)
Build refait : oui
Commit : 956fd5c (code) et 0ca0699 (tests)
Reste à faire : 7.7c (message quand un logo manque) ; lisibilité (interligne 1,2, 10 pt entre paragraphes, 6 pt après les listes, vrai gras Roboto Bold) ; italique de « Entre » et « et » ajouté dans les modèles par Hanta.

## Tâche C47 — Lisibilité du PDF : interligne et espaces (S7, partie A)

Date : 2026-10-25
Agents : Claude Code sans agent (note §11), dev-backend (code), testeur (tests)
Prompt : décisions de Hanta après comparaison avec le Word (interligne 1,2, 10 pt après un paragraphe, 6 pt après un élément de liste), pour la lisibilité des personnes qui voient mal

Note /5 : 5
Ce qui allait : les trois réglages appliqués dans CONVENTION_MISE_EN_PAGE ; protection ajoutée de sa propre initiative pour que le numéro de page reste à 1,25 cm du bas malgré le nouvel interligne, signalée clairement ; conséquences sur les signatures et la place du titre sous les logos annoncées à l'avance et acceptées par Hanta ; 2 tests mis à jour, 1 ajouté pour la protection du numéro de page.
Ce que j'ai fait corriger : rien.
Tests : 633 tests, 2 échecs attendus, puis 634 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : PDF plus aéré, plus facile à lire, comparé au Word.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-modele.test.js
Build refait : oui
Commit : b613b39 (code) et a29b460 (tests)
Reste à faire : le vrai gras (partie B, auditeur-securite puis dev-backend) ; position exacte du numéro de page (1,25 cm) à vérifier à l'écran ; écart de 0,2 pt sous les logos, invisible, signalé pour mémoire.

## Tâche C48 — Message d'information quand un logo manque (S7, tâche 7.7c)

Date : 2026-10-25
Agent : dev-interface
Prompt : tâche 7.7c, afficher le message de la décision D-MEP-3 quand logosManquants n'est pas vide

Note /5 : 5
Ce qui allait : deux messages exacts selon le logo concerné ; les deux textes cohabitent dans la même alerte (deux lignes), pour respecter la règle « une seule alerte à la fois » de la note, sans écraser « Convention générée. » ; aucune classe inventée ; les textes du §5 déjà présents dans la note, vérifiés plutôt que dupliqués ; 634 tests toujours verts du premier coup.
Ce que j'ai fait corriger : rien.
Tests : 634 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : message affiché sans Logo, absent avec Logo rempli, lisible.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html
Build refait : oui
Commit : 96b4596
Reste à faire : revoir si une alerte « succès » convient à un message qui demande de vérifier le modèle, une fois une variante d'alerte d'information confirmée dans le design system (§10 de la note).

## Tâche C49 — Case [SIRET de l'agence] (S7, suite des cases officielles)

Date : 2026-10-25
Agents : Claude Code sans agent (note), dev-backend (code), testeur (tests)
Prompt : ajout d'une 11e case officielle, SIRET de l'agence lu dans Agences.Siret, suite à la comparaison des modèles avec le Word officiel

Note /5 : sans objet
Ce qui allait : case ajoutée à CONVENTION_CASES, conventionInfos et conventionValeursCases ; apostrophe droite et courbe acceptées, comme les autres cases ; SIRET vide traité comme les autres cases connues mais vides (pointillés, pas de blocage) ; jamais écrit dans la console ; questions posées plutôt que deviner.
Ce que j'ai fait corriger : 1 test cassé par le jeu de données qui ne donnait pas de SIRET d'agence (comportement attendu, pas un bug).
Tests : 634 tests, 1 échec attendu, puis 637 passés, 0 échec (npm test).
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-modele.test.js
Build refait : oui
Commit : f95e87c (code) et f6578ab (tests)

## Tâche C50 — Bouton « Re-générer » et phrases de la fenêtre (S8, tâche 8.1)

Date : 2026-10-26
Agents : designer-ux (§12 de la note), Claude Code sans agent (décisions D-S8), dev-interface (code), testeur (tests)
Prompt : tâche 8.1, décisions D-S8-1 à D-S8-3 de la note

Note /5 : sans objet
Ce qui allait : bouton « Re-générer » après « Voir la convention », à l'état « Générée » seulement, même règle de blocage que « Générer » ; phrase de remplacement en tête de fenêtre, seulement à la re-génération, sans date si absente ; « L'ancienne convention reste disponible. » ajoutée aux messages d'échec de re-génération seulement ; questions posées (place de la phrase, date absente) plutôt que deviner ; D-S8-4 (modèle actif) correctement laissée pour la 8.2 ; test fragile trouvé et corrigé par le testeur.
Ce que j'ai fait corriger : rien.
Tests : 637 tests, 6 échecs attendus, puis 658 passés, 0 échec (npm test).
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-bloc.test.js, test/convention-fenetre.test.js, test/convention-generer-ecran.test.js
Build refait : oui
Commit : 007c603 (code) et cdf540a (tests)
Reste à faire (tâche 8.2) : modèle actif enregistré dans Modele, remplacement du PDF en une seule écriture, PDF_signe et Date_depot jamais touchés, ancien PDF jamais supprimé, robustesse si la réponse réseau se perd après une écriture réussie.

## Tâche C51 — Re-génération : modèle actif, relecture de secours, et bug du blocage réseau (S8, tâche 8.2)

Date : 2026-10-26
Agents : dev-backend (code, deux passes), relecteur (deux diagnostics), testeur (tests, plusieurs passes)
Prompt : tâche 8.2 (D-S8-4 à D-S8-7), puis cycle d'un bug (fenêtre bloquée en coupure réseau)

Note /5 : 5
Ce qui allait : modèle actif toujours enregistré dans Modele (D-S8-4) ; une seule écriture par re-génération, aucune suppression de pièce jointe (D-S8-5) ; PDF_signe et Date_depot jamais touchés ; ancien PDF intact en cas d'échec à toute étape (D-S8-6) ; relecture de secours (conventionPdfRattache) si le rattachement échoue sans refus clair ; incohérence signalée honnêtement (la fenêtre suit encore le modèle enregistré, pas l'actif, jusqu'au rechargement) et laissée de côté par décision de Hanta.
Ce que j'ai fait corriger : bug grave trouvé par Hanta à l'écran : coupure réseau pendant une re-génération → fenêtre bloquée indéfiniment, aucun message, obligation de recharger la page. Deux enquêtes du relecteur : 1) aucun appel réseau n'avait de délai maximum sauf pdfmake → ajout de conventionAvecDelai, appliqué au jeton, aux logos, à l'envoi, au PATCH et à la relecture ; 2) le blocage persistait encore (conventionEnregistrer, le tout premier appel de la chaîne, n'était pas protégé) → corrigé. Côté tests : clearTimeout manquant dans le bac à sable (33 échecs), corrigé en une ligne (test/helpers/widget.js) ; 7 tests de minuterie ensuite mis à jour pour la minuterie supplémentaire de l'enregistrement.
Tests : plusieurs cycles (682 → 1 échec → 697 avec 33 échecs clearTimeout → 697 avec 7 échecs de minuterie → 697 passés, 0 échec).
Vérifié à l'écran dans le document DEV : re-génération réussie (nouveau PDF, même fichier remplacé, ancien absent de Grist en double) ; coupure réseau (Offline) : message d'échec affiché tout seul après l'attente, boutons déverrouillés, ancien PDF resté accessible par « Voir la convention ».
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-generation.test.js, test/convention-delais.test.js (nouveau), test/helpers/widget.js
Build refait : oui
Commit : 2b82bf3 (code) et c17b574 (tests)
Reste à faire : D-S8-7 (vérifier si Grist nettoie seul les pièces jointes orphelines, avant R5) ; incohérence fenêtre/modèle actif après re-génération (amélioration possible, non urgente) ; aucun test ne déclenche directement le délai de 20 s de l'enregistrement lui-même (signalé par le testeur).

## Tâche C52 — Commandes de dépôt du fichier signé (S9, tâche 9.1a)

Date : 2026-10-26
Agents : designer-ux (§4.1 et §13 de la note), Claude Code sans agent (décisions S9-1 à S9-8), dev-interface (code), testeur (tests)
Prompt : tâche 9.1a, décisions S9-1 à S9-8 toutes tranchées « oui »

Note /5 : 5
Ce qui allait : bouton « Déposer » après « Re-générer » à l'état « Générée » ; lien « Remplacer » seul sur sa ligne à l'état « Signée » ; champ fichier caché déclenché par input.click() ; verrou de la commande utilisée et de « Re-générer » seulement (« Voir » reste utilisable, S9-5) ; région d'attente annoncée ; annulation du sélecteur sans effet. Deux erreurs de ma consigne corrigées par l'agent avant de coder : verrouiller aussi « Voir » (contraire à la note) et l'absence de « Voir la convention signée » (hors périmètre, reporté en 9.1c). 20 tests ajoutés, 6 mis à jour, dont une précision sur l'état « Signée » qui affiche déjà un bouton (le lien).
Ce que j'ai fait corriger : rien dans le code. Mon prompt initial contredisait la note sur le verrouillage de « Voir » ; corrigé avant tout code grâce aux questions de l'agent.
Tests : 697 tests, 6 échecs attendus, puis 717 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : bouton « Déposer » visible, sélecteur de fichiers s'ouvre, annulation sans effet, espacement du bloc correct.
Fichiers modifiés : src/actions-dashboard/index.html, script.js, style.css, actions-dashboard.html, test/convention-bloc.test.js, test/convention-generer-ecran.test.js, test/convention-deposer.test.js (nouveau)
Build refait : oui
Commit : b78596d (code) et 23a1552 (tests)
Reste à faire : 9.1b (contrôle du fichier, envoi, écriture) ; 9.1c (« Voir la convention signée »).

## Tâche C53 — Contrôle et envoi du fichier signé (S9, tâche 9.1b)

Date : 2026-10-26
Agents : dev-backend (code), dev-interface (correction du moment d'affichage), testeur (tests)
Prompt : tâche 9.1b, contrôles dans l'ordre de la note, envoi par PATCH (PDF_signe + Date_depot ensemble, S9-1), délais sur tous les appels réseau

Note /5 : 5
Ce qui allait : 5 contrôles dans l'ordre exact (vide, taille, extension, type, contenu %PDF-) ; un seul message, le bon ; une seule écriture PATCH ; message distinct pour un refus de droits (S9-4) ; relecture de secours ajoutée de sa propre initiative, comme pour la génération ; tous les appels réseau protégés par un délai, leçon de C51 bien appliquée ; aucune suppression de l'ancien fichier signé (S9-8).
Ce que j'ai fait corriger : « Envoi en cours… » s'affichait avant même les contrôles du fichier, contraire à la note ; corrigé pour n'apparaître qu'après un fichier valide. 6 tests mis à jour, 2 ajoutés en conséquence.
Tests : 717 tests, 4 échecs attendus, puis 719 passés, 0 échec (npm test). Vérifié à l'écran dans le document DEV : faux PDF (texte renommé) refusé directement sans jamais afficher « Envoi en cours… » ; vrai PDF déposé avec succès, état passé à « Signée ».
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-deposer.test.js
Build refait : oui
Commit : 3f2a798 (tests) et 7763fed (code)
Reste à faire : 9.1c, « Voir la convention signée » (le lien « Remplacer » fonctionne déjà, mais il n'y a aucun moyen de revoir le PDF signé) ; décision en attente : renommer ou non le fichier signé au dépôt (il garde aujourd'hui son nom d'origine, qui peut contenir un nom de personne).

## Tâche C54 — « Voir la convention signée », nom du fichier signé renommé, et correction de l'année invalide (S9, tâche 9.1c)

Date : 2026-10-26
Agents : dev-backend (renommage, conventionVoirSignee, correction), dev-interface (bouton et écran), testeur (tests)
Prompt : tâche 9.1c (fermeture du parcours de dépôt), puis correction d'un cas limite signalé

Note /5 : 5
Ce qui allait : fichier signé renommé au dépôt en Convention-signee-[dispositif]-[club]-[année].pdf, mêmes règles que le PDF généré (fonction commune conventionNomFichierAvec, pas de duplication) ; bouton « Voir la convention signée » à l'état « Signée », avant « Remplacer », même comportement que « Voir la convention », jamais verrouillé pendant un remplacement (S9-5) ; focus après un premier dépôt qui trouve maintenant un vrai bouton ; détail ajouté par dev-interface non demandé (bouton reconstruit avec son état verrouillé si le bloc est refait pendant l'ouverture) ; cas limite trouvé et corrigé : une année invalide (« abc », « 12 ») était recopiée telle quelle dans le nom du fichier, au lieu d'être omise comme pour un modèle sans année.
Ce que j'ai fait corriger : rien en dehors de ce qui précède (le cas limite a été trouvé par une question de ma part, pas par un bug constaté à l'écran).
Tests : 719 tests, 4 échecs attendus (état Signée, deux éléments au lieu d'un), puis 727 passés après la 9.1c, puis 729 passés après la correction de l'année invalide (npm test). Vérifié à l'écran dans le document DEV : bouton visible et fonctionnel, PDF signé ouvert, focus correct après un premier dépôt.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-bloc.test.js, test/convention-deposer.test.js, test/convention-voir-signee.test.js (nouveau), test/convention-pdfmake.test.js
Build refait : oui
Commit : c79d9d2 et 6374f44 (9.1c) ; 6408060 et 119c34a (correction année invalide)

## Tâche C55 — Audit de sécurité final et corrections (S10, tâche 10.1)

Date : 2026-10-26
Agents : auditeur-securite (examen), dev-backend (corrections), testeur (tests)
Prompt : examen de sécurité final de toute la fonctionnalité Convention, avant clôture

Note /5 : sans objet
Ce qui allait : aucun point bloquant sur l'ensemble de la fonctionnalité (jetons, pdfmake/SRI, logos, contenu du fichier généré, dépôt du fichier signé) ; 2 points mineurs identifiés et corrigés (jeton recopié dans un console.warn hors Convention ligne 194 ; logos sans limite de dimensions pouvant figer l'onglet) ; remarque documentaire importante : les pièces jointes Grist ne sont pas filtrées par table, la vraie protection vient des règles de Conventions/Modeles_convention (à ajouter à CLAUDE.md) ; CLAUDE.md en retard sur les écritures réelles (Conventions, pièces jointes) à mettre à jour en 10.2.
Ce que j'ai fait corriger : les 2 points mineurs ci-dessus.
Tests : 729 passés avant correction, puis 733 passés après (4 tests ajoutés pour les logos), 0 échec (npm test).
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/convention-logos.test.js
Build refait : oui
Commit : a194073 (tests) et 07fbccf (code)
Reste à faire (10.2) : vérifier les règles d'accès réelles dans le document DEV/TEST (Modeles_convention en lecture seule hors propriétaires, ANS/anonyme sans accès) ; mettre à jour CLAUDE.md (écritures sur Conventions, pièces jointes non filtrées par table, jeton d'écriture utilisé aussi pour la lecture par nécessité).

## Tâche C56 — Évolution 1 : allègement de la fenêtre Convention

Date : 2026-10-29
Agents : designer-ux (plusieurs passes), dev-interface (plusieurs passes), dev-backend (plusieurs passes), testeur (mise à jour massive), relecteur (diagnostic grille)
Prompt : retours du chef de projet après la mise en production de S7-S10, affinés au fil de nombreux allers-retours (décisions D-E1-1 à D-E1-21, docs/backlog.md)

Note /5 : 4
Ce qui a changé, résumé :
- Fenêtre allégée : plus de colonne "Informations", plus de champ Année ni Modèle utilisé dans le formulaire. Deux blocs, Club (encart en lecture seule, nom/SIRET/adresse sur une ligne, hauteur automatique) et Agence (nom seul).
- Plus aucun champ obligatoire. Seul blocage restant à l'ouverture : club et agence doivent être renseignés sur l'action (le blocage "adresse du club", oublié dans une première passe, a été retiré après coup, trouvé par le testeur).
- Signataire club : bouton "Ajouter un contact" (remplace une ligne dépliante abandonnée en cours de route) ouvrant un petit formulaire (Nom, Prénom, E-mail, Fonction, aucun obligatoire), qui crée un contact dans Contacts puis le référence dans Conventions.Signataire_club, sans jamais écraser une année existante par erreur.
- Année : vient désormais de Actions.Campagne → Campagnes.Campagne, plus jamais saisie dans la fenêtre ; un bug grave (Annee: null écrasant une valeur existante à chaque enregistrement) a été trouvé et corrigé avant tout essai à l'écran.
- Bouton "Enregistrer les informations" supprimé : Fermer/Échap enregistrent silencieusement.
- Seuil de bascule à deux colonnes abaissé de 1200 px à 1100 px, après qu'un essai à l'écran de Hanta (fenêtre réduite, usage réel de travail) ait montré que 1200 px était trop haut pour un usage courant.
- Pointillés du PDF doublés (28 → 56 points), sur demande du chef de projet.
- Une maquette de référence (approximative, hors design system) a servi à cadrer les échanges avec le chef, puis a été intégrée au dépôt (docs/ux/maquette-convention-e1.html/.png) pour que les agents puissent la consulter ; plusieurs écarts entre elle et la note ont été tranchés un par un (sous-titre dans l'en-tête, pas de croix, ligne dépliante repliée par défaut, etc.), avant d'être eux-mêmes remplacés par la décision finale du bouton "Ajouter un contact".
Ce que j'ai fait corriger en cours de route : bug Annee: null (grave, avant tout essai) ; grille à deux colonnes qui ne basculait pas (fausse alerte, cache navigateur) puis seuil réellement trop haut (vrai correctif) ; titres "Club"/"Agence" en double ; espace vide à droite (grille à trois colonnes jamais réduite à deux) ; espacements insuffisants (gap entre colonnes, champs du formulaire) ; phrase d'introduction erronée (deux fois) ; blocage de l'adresse du club oublié.
Tests : plusieurs cycles sur la journée, de 733 (avant E1) à 765 puis 761 tests, 0 échec au final (npm test). Vérifié à l'écran par Hanta dans le document DEV : bouton Ajouter un contact, pointillés sur champ vide, bascule à deux colonnes sous 1100 px, encart Club sans poignée.
Fichiers modifiés : src/actions-dashboard/script.js, style.css, actions-dashboard.html, 9 fichiers de test (dont convention-contact.test.js, nouveau),

## Tâche C57 — Évolution 2 : pop-up plein écran pour Voir, téléchargem#ent avec le bon nom

Date : 2026-10-30
Agents : relecteur (deux diagnostics), designer-ux (plusieurs passes), auditeur-securite (examen de l'iframe), dev-interface (code), testeur (mise à jour complète)
Prompt : bugs constatés par le chef de projet (PDF non téléchargeable avec le bon nom, adresse github.io trompeuse), affinés en plusieurs décisions (E2-1 à E2-11, docs/backlog.md)

Note /5 : 4
Ce qui a changé, résumé :
- "Voir la convention" et "Voir la convention signée" ouvrent une pop-up PLEIN ÉCRAN (dans l'espace du widget) au lieu d'un nouvel onglet : plus d'adresse blob:/github.io visible dans la barre d'adresse du navigateur.
- Bouton "Télécharger" ajouté à deux endroits : dans le bloc (indépendant, rapide) ET dans l'en-tête de la pop-up (après consultation) ; les deux garantissent le bon nom de fichier ("Convention-..."), quel que soit le navigateur.
- Le bouton "Télécharger" de la pop-up n'est jamais un vrai lien permanent (pour qu'aucune adresse ne soit visible même au survol) : il fabrique un lien temporaire au clic, comme celui du bloc.
- Plus de titre générique : le nom du fichier devient le seul titre de la pop-up.
- Plus de pied de page : Télécharger et la croix de fermeture passent dans l'en-tête, pour maximiser la hauteur de lecture du PDF.
- Plus de lien "Ouvrir dans un nouvel onglet" (risque d'exposer l'adresse) : un texte simple en cas d'échec d'affichage.
- Vrai plein écran du navigateur étudié et écarté : dépend d'une autorisation que Grist devrait donner à l'iframe du widget, non garantie ; on reste sur le plein écran de l'espace du widget, fiable à coup sûr.
- Audit de sécurité sur l'absence de sandbox de l'iframe : point mineur non bloquant, grâce au type du Blob toujours forcé à application/pdf ; 5 garde-fous appliqués (type forcé, src posé par JS, referrerpolicy, libération à la fermeture, pas de lien permanent exposant l'adresse).
Ce que j'ai fait corriger en cours de route : bug du nom de fichier (UUID au lieu du vrai nom) diagnostiqué par le relecteur comme une limite structurelle des adresses blob: (pas un bug du code) ; plusieurs allers-retours de cadrage avec le chef de projet (taille de la pop-up, position des boutons, risque de survol d'adresse) avant de stabiliser la note.
Tests : 761 tests avant l'évolution, 25 échecs attendus après le premier code, 783 passés au final (22 ajoutés), 0 échec (npm test). Le testeur a volontairement cassé le code 11 fois dans une copie jetable pour vérifier que ses tests détectent bien chaque régression. Vérifié à l'écran par Hanta dans le document DEV : pop-up plein écran sans bande visible, titre = nom du fichier, boutons en en-tête, téléchargement avec le bon nom, fermeture correcte (croix et Échap).
Fichiers modifiés : src/actions-dashboard/index.html, script.js, style.css, actions-dashboard.html, 6 fichiers de test, test/helpers/convention-popup.js (nouveau), docs/ux/convention.md, docs/backlog.md
Build refait : oui
Commit : bedf338 (code) et fe1b558 (tests)
Reste à faire : vérifier le rendu réel dans Chrome, Firefox et Safari (iframe PDF, téléchargement, absence de bande visible) ; mesurer la hauteur réelle du cadre PDF (calc(100vh - 150px) est une estimation) ; R9, la recette de cette évolution, à écrire.

## Tâche 26 — Tableau de bord : conservation des filtres entre deux pages (dev-backend, testeur)

Date : 03/11/2026
Agents : dev-backend (code), testeur (32 tests)
Prompt : demande du chef de projet, « je souhaite que mes filtres du dashboard soient conservés, même si je navigue vers une autre page entre temps »

Note /5 : sans objet
Ce qui allait : filtres gardés en sessionStorage (perdus à la fermeture de l'onglet, pas au changement de page) ; clé séparée par document (DEV/TEST/PROD ne se mélangent jamais) ; chaque utilisateur garde ses propres filtres ; Réinitialiser efface aussi les filtres gardés ; un filtre devenu incohérent est ignoré au démarrage, avec le même nettoyage que les filtres dépendants DR → DD → agence ; tout accès à sessionStorage et à getDocName() protégé (try/catch), sans message à l'écran ni dans la console en cas d'échec
Ce que j'ai fait corriger : rien, le code suivait les 5 décisions dès la première tâche
Tests : 244 tests avant, 276 passés après (32 ajoutés), 0 échec (npm test). Vérifié à l'écran dans le document DEV : filtres conservés après un changement de page, Réinitialiser efface bien tout, pas de réapparition après
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/helpers/widget.js, test/filtres-gardes.test.js (créé)
Build refait : oui
Commit : ee547d9 (code) et 9fd8fd3 (tests) sur feature/conserver-filtres
Reste à faire : recette à écrire et jouer (carnet du tableau de bord) ; vérifier dans Grist DEV/TEST que sessionStorage n'est pas restreint par le navigateur quand le widget est chargé en iframe tiers (risque signalé par le testeur, non vérifié formellement).
Mise en PROD : 07/11/2026, commit b168b5d (fusion fast-forward depuis feature/conserver-filtres, sans la Convention/Word). 276 tests, 0 échec. Fusionné directement dans main indépendamment de l'Évolution 3 (Convention), toujours en attente du retour du chef de projet.

## Tâche 27 — Évolution 3 : génération en Word (.docx) et dépôt libre permanent

Date : 2026-11-06
Agents : chef-de-projet (cadrage), dev-backend (étude de faisabilité, code, corrections), auditeur-securite (audit de la bibliothèque), designer-ux (plusieurs passes), testeur (mise à jour complète)
Prompt : demande du chef de projet, génération en Word plutôt qu'en PDF, pour permettre aux agents de modifier le texte avant signature (habitude de tous les agents) ; plus, demande distincte, dépôt libre du fichier signé en permanence

Note /5 : sans objet
Ce qui a changé, résumé :
- "Générer la convention" et "Re-générer" produisent un fichier .docx (bibliothèque docx 9.15.2, dolanmiu, chargée depuis jsDelivr avec SRI, même modèle de sécurité que pdfmake). Le PDF est remplacé pour le document généré.
- "Voir la convention" (aperçu intégré) est retiré pour le document généré (un navigateur n'affiche pas nativement un .docx) : il ne reste que "Télécharger la convention". "Voir la convention signée" (PDF scanné) reste inchangé, garde sa pop-up plein écran.
- Champs vides du document Word : REVIREMENT en cours de journée. Essayé d'abord un surlignage jaune pour les données Grist et un soulignement sans couleur pour les zones manuscrites ("Fait à…", etc.), avant de tout simplifier en un seul traitement uniforme : des pointillés (56 points), SANS AUCUNE couleur, pour tous les champs vides, exactement comme pour le PDF. Décision finale motivée par la priorité du chef de projet : rester le plus proche possible des habitudes déjà connues des agents.
- Bouton "Déposer la convention signée" devient permanent : visible aussi aux états "À générer" et "Sans modèle", pas seulement "Générée". Le dépôt crée la ligne Conventions si besoin (Action seulement, jamais DR/DD/Modele/Annee).
- Bug trouvé et corrigé avant tout code : le nom de fichier doit lire l'année depuis Actions.Campagne, jamais depuis Conventions.Annee (qui reste vide après un dépôt libre).
- Bug de chargement trouvé et corrigé après un premier essai dans le document DEV : le fichier dist/index.umd.cjs a un type MIME refusé par les navigateurs ; remplacé par dist/index.iife.js (le bundle navigateur officiellement documenté par docx).
- Métadonnées du document (auteur, titre) fixées à des valeurs neutres, jamais de donnée personnelle. Les dates réelles de création/modification ne sont pas fixées : confirmé sans risque RGPD.
- Le fichier SIGNÉ reste exclusivement un PDF (scan), aucun changement sur son contrôle.
Ce que j'ai fait corriger en cours de route : étude de faisabilité comparant 3 bibliothèques (docx retenue, gratuite et active) ; audit de sécurité favorable sous conditions ; bug du mauvais fichier de chargement (MIME refusé), diagnostiqué depuis la console du navigateur ; essai d'une distinction surlignage/soulignement, abandonnée au profit de pointillés uniformes, pour coller au plus près des habitudes des agents ; phrase d'aide du dépôt libre retirée (jugée inutile).
Tests : 815 tests avant l'évolution, plusieurs cycles au fil des ajustements, 915 tests au final, 0 échec (npm test). Le testeur a cassé le code à de nombreuses reprises dans des copies jetables pour vérifier que ses tests détectent bien chaque régression (34/34 puis 6/6 lors du revirement final). Vérifié à l'écran par Hanta dans le document DEV : document Word généré et ouvert (titre, logos, pointillés, police Arial, marges, signatures, tous corrects).
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, 14 fichiers de test (existants et nouveaux), test/helpers/docx.js (nouveau), docs/ux/convention.md, docs/backlog.md
Build refait : oui
Commit : 11d6a3a (tests finaux), 2c35460 (code final), d36e741 et 5da8d34 (version intermédiaire avec surlignage), 54ec7d5, 9c956f8 (backlog)
Reste à faire : vérifier manuellement dans Grist si les 3 modèles officiels contiennent encore des zones à traiter comme "Fait à…" (nombre d'opérations, date de fin, contact RGPD) ; vérifier que 56 points tiennent sur une ligne dans les champs étroits de signature (signalé par dev-backend et designer-ux) ; vérifier la création de ligne Conventions par un non-propriétaire avec "Voir en tant que" (FT Régional, FT Départemental) ; vérifier le domaine jsdelivr.net sur le réseau France Travail avant la mise en PROD ; recette R10 à écrire (en parcours utilisateur courts, cf. décision du 03/11) ; retirer le code mort pdfmake une fois la transition confirmée stable.

Ajustements finaux (07/11, après premier essai utilisateur) :
- E3-26/E3-29 : la phrase d'aide à l'état "Générée" était trop longue et contradictoire (invitait à la fois à modifier dans Word et à compléter à la main après impression). Simplifiée pour les deux formats (Word et ancien PDF) : il ne reste que "Convention générée le [date].", sur le même modèle que l'état "Signée".
- E3-27 : bug visuel corrigé, un espace vide permanent restait en haut du bloc Convention (marge négative inefficace dans une grille CSS). Corrigé avec display:none sur les deux conteneurs vides via :empty.
- E3-28 : étiquette affichée de Conventions.PDF_genere changée en "Docx/PDF généré" dans Grist (document DEV et TEST), nom technique inchangé pour ne casser aucun autre widget du Partenariat simplifié. Description ajoutée sur la colonne pour expliquer ce choix.
Tests : 915 tests, 0 échec après ces trois ajustements.
Vérifié à l'écran par Hanta dans le document DEV : plus d'espace vide, phrase courte, ligne Format toujours présente.
Commit : 94d181a (tests), 3fe46ea (code), d8e87a8 (note UX).
Ajustement supplémentaire (07/11, demande du chef de projet après test) :
- E3-31/E3-32 : le bouton "Télécharger" du bloc, à l'état "Signée", est retiré (redondant avec le "Télécharger" déjà présent dans l'en-tête de la pop-up "Voir la convention signée"). Il partageait 5 fonctions avec le bouton "Télécharger la convention" (état "Générée") via un paramètre "signee" : retrait complet du paramètre, pas seulement de l'appel, pour ne laisser aucun code mort. "Remplacer le fichier signé" et le "Télécharger" de la pop-up restent inchangés.
Tests : 913 tests, 0 échec (2 tests retirés, devenus obsolètes).
Vérifié sur TEST par Hanta : le bloc à l'état Signée n'affiche plus que "Voir la convention signée" et "Remplacer le fichier signé" ; la pop-up et son téléchargement fonctionnent normalement.
Commit : 9885357 (tests), 9df63f1 (code), 145c4b3 (backlog).
Mise en PROD : 10/11/2026, commit 15029a3 (fusion de feature/convention dans main). 913 tests, 0 échec. Risque assumé consciemment (E3-39) : le domaine jsdelivr.net n'a pas pu être vérifié sur le réseau interne de France Travail avant la mise en ligne (aucune personne de l'équipe n'y a accès). Si bloqué, le message d'erreur prévu s'affichera clairement ; le code de l'ancien système PDF (pdfmake) reste en place comme solution de repli.

## Tâche 28 — Sprint E4 : 5ème statut "Non retenu"

Date : 09/11/2026
Agents : chef-de-projet (cadrage), designer-ux (note UX, plusieurs itérations), dev-backend (données/logique), dev-interface (interface, nombreux ajustements visuels)
Prompt : demande initiale de Pierre, carte "Non retenu" (actions refusées faute de budget ou non pertinentes, avec raison du refus)

Note /5 : sans objet
Ce qui a changé, résumé :
- Nouveau statut "Non retenu" dans Actions.Statut, nouvelle colonne Actions.Raison_du_refus (Choice, liste extensible, 4 raisons définies).
- Quand "Non retenu" est choisi, le champ "Raison du refus" apparaît (liste déroulante), obligatoire pour enregistrer, à la place de tout autre champ (même exclusivité que les 4 statuts existants).
- Un statut inconnu n'affiche plus de sélecteur de date par erreur (bug corrigé au passage).
- Affichage des 5 statuts : un seul conteneur flex, qui s'adapte automatiquement à la largeur réelle de l'écran (pas de disposition "3+2" forcée, après plusieurs itérations). Chaque case garde sa largeur naturelle, contour gris permanent + contour bleu sur la case choisie, groupées à gauche avec un espace fixe.
- Bloc Financement ajusté (largeurs des colonnes) pour rester lisible avec plusieurs financeurs.
- Info-bulles ajoutées sur "Raison du refus" et "Financeur" pour voir le texte complet si tronqué visuellement.
- Export CSV : nouvelle colonne "Raison du refus" en dernière position, protégée contre l'injection de formule (audit de sécurité).
Ce qui a pris du temps : la disposition visuelle des 5 cases de statut a demandé de nombreux ajustements (contour, chevauchement à certaines largeurs, hauteur incohérente, espacement). Plusieurs approches techniques essayées avant de converger sur la solution finale.
Tests : 276 tests, 0 échec. 11 points vérifiés manuellement par Hanta, 7 parcours testés OK par Gaylord sur TEST.
Audit de sécurité : fait, une faille basse corrigée (injection de formule CSV), deux points bas acceptés tels quels.
Droits d'écriture : vérifiés avec de vrais comptes (National, Régional, Départemental), tous autorisés.
Fichiers modifiés : src/actions-dashboard/script.js, src/actions-dashboard/style.css, actions-dashboard.html, docs/ux/statut-non-retenu.md, docs/backlog.md, CLAUDE.md
Build refait : oui
Mise en PROD : 10/11/2026, commit af83c22 (fusion de feature/statut-non-retenu dans main). 913 tests, 0 échec après fusion avec la Convention.
Reste à faire : correction urgente de genre appliquée après coup (voir Tâche 29).

## Tâche 29 — Correction urgente : accord au féminin "Non retenue"

Date : 10/11/2026
Agents : dev-backend
Prompt : Hanta a remarqué, par cohérence grammaticale avec les autres statuts (Planifiée, Réalisée, Annulée), que "Non retenu" aurait dû être "Non retenue". Changé directement dans Grist PROD par Hanta, ce qui a cassé silencieusement le champ "Raison du refus" (le code comparait encore "non-retenu", sans le e).

Note /5 : sans objet
Ce qui a changé : accord au féminin corrigé dans 3 endroits exacts du code (une comparaison logique, deux classes CSS) plus les textes affichés à l'écran. Correction urgente, car le champ obligatoire ne s'affichait plus en PROD après le changement du texte dans Grist.
Tests : 913 tests, 0 échec (aucun test automatisé dédié à ce statut, donc rien ne pouvait détecter la casse avant la vérification manuelle de Hanta).
Fichiers modifiés : src/actions-dashboard/script.js, src/actions-dashboard/style.css, actions-dashboard.html
Build refait : oui
Mise en PROD : 10/11/2026, commit 71c08a4 (fusion directe dans main, urgence). Aucune action n'avait encore été enregistrée avec ce statut au moment du changement : aucune donnée à corriger.
## Tâche 30 — Sprint E5 : Assurance RC Pro des clubs (dépôt manuel)

Date : 10-17/11/2026
Agents : chef-de-projet (cadrage), designer-ux (note UX, nombreuses itérations), dev-backend (données/logique, dupliquées dans clubs et actions-dashboard), dev-interface (interface dans les deux widgets)
Prompt : demande de Pierre (note de réunion), rendre accessible l'assurance RC Pro d'un club et sa validité, dépôt manuel via les widgets (la collecte automatique via Démarche Numérique est hors périmètre)

Note /5 : sans objet
Ce qui a changé, résumé :
- Nouvelles colonnes dans Structures : Assurance_RC_PDF, Assurance_RC_Date_expiration, Assurance_RC_Date_depot. Nouvelle règle d'accès, copie conforme de celle de Logo (National complet, Régional/Départemental limités à leur périmètre).
- Widget clubs : carte "Assurance RC Pro" positionnée à droite du bloc "Club" (après plusieurs ajustements de position demandés par Pierre). Trois états (absent/valide/expiré), pop-up de dépôt/remplacement, texte en rouge gras si expiré.
- Widget actions-dashboard (première écriture dans Structures) : résumé compact dans la carte "Club" de la fiche action (phrase d'état + bouton "Gérer l'assurance", toujours présent), ouvre le même pop-up que clubs.
- "Voir l'attestation" (clubs) : pop-up plein écran intégré au widget, sur le modèle de "Voir la convention signée", suite à un retour de Pierre (l'ouverture en nouvel onglet exposait une adresse technique blob:).
- Calcul de l'état : jour d'expiration inclus, fuseau Paris, fichier sans date traité comme expiré. Dupliqué à l'identique dans les deux widgets.
Tests : 913 tests, 0 échec. Vérifié à l'écran par Hanta dans le document DEV, puis par Pierre sur TEST (deux retours corrigés : cadre du champ fichier, pop-up pour Voir l'attestation).
Fichiers modifiés : src/clubs/script.js, src/clubs/index.html, src/clubs/style.css, clubs.html, src/actions-dashboard/script.js, src/actions-dashboard/index.html, src/actions-dashboard/style.css, actions-dashboard.html, docs/ux/assurance-rc-pro.md (nouveau), docs/backlog.md
Build refait : oui
Publié sur TEST : 17/11/2026, fusionné avec feature/contacts-une-ligne.
Mise en PROD : 20/11/2026, commit ffc9465 (fusion des 5 branches E5, E6, E7, E8, E9 dans main). 913 tests, 0 échec. Audit de sécurité fait, règle d'accès vérifiée (4 profils), CLAUDE.md à jour, carnet de recette complet, retour de Pierre sur TEST confirmé.

## Tâche 31 — Sprint E6 : Contacts sur une seule ligne (fiche club)

Date : 16-17/11/2026
Agents : designer-ux (note UX, plusieurs révisions), dev-interface (interface), testeur (mise à jour des tests d'écran)
Prompt : demande de Pierre, chaque contact doit tenir sur une seule ligne dans la carte "Contacts" (actuellement réparti sur plusieurs lignes)

Note /5 : sans objet
Ce qui a changé, résumé :
- Disposition finale : un bloc "identité" (nom en gras, fonction en petit juste en dessous, sur deux niveaux compacts), puis e-mail, téléphone et boutons Modifier/Supprimer, alignés sur une ligne à partir de 600px de largeur de carte.
- Colonnes Contacts/Actions restées côte à côte sur grand écran (1fr/1fr), empilées sous 900px, après une erreur corrigée en cours de route (une première interprétation avait empilé les deux blocs sur toute la largeur, ce qui n'était pas la demande de Pierre).
- Fonction vide : un tiret s'affiche toujours, pour garder l'alignement et la hauteur constante entre contacts.
- Seuils de disposition basés sur des container queries CSS (largeur réelle de la carte Contacts), pas sur la largeur de l'écran, pour rester cohérents quelles que soient les proportions des colonnes.
- Colonne identité en fit-content, pour éviter un espace vide gaspillé entre le nom et l'e-mail.
Ce qui a pris du temps : plusieurs allers-retours sur la disposition exacte (proportions des colonnes, seuils, structure de la ligne), avec deux vrais bugs trouvés et corrigés en cours de route (désalignement des boutons, espace vide gaspillé).
Tests : 914 tests, 0 échec. Deux tests mis à jour pour refléter le nouveau comportement (tiret toujours affiché, classes text-truncate).
Fichiers modifiés : src/clubs/script.js, src/clubs/style.css, clubs.html, test/clubs-contacts-ecran.test.js, docs/ux/contacts-une-ligne.md (nouveau), docs/backlog.md, docs/ux/contacts-fiche-club.md
Build refait : oui
Publié sur TEST : 17/11/2026, fusionné avec feature/assurance-rc-pro.
Mise en PROD : 20/11/2026, commit ffc9465 (fusion des 5 branches E5, E6, E7, E8, E9 dans main). 914 tests, 0 échec. Validation finale de Pierre sur TEST confirmée.

## Tâche 32 — Sprint E7 : Tri des actions par statut puis par date (tableau de bord)

Date : 18/11/2026
Agents : chef-de-projet (cadrage), dev-backend (tri à deux niveaux, tri gardé), testeur (tests), recetteur (cas de recette), documentaliste (README, CLAUDE.md, backlog). designer-ux et dev-interface non appelés : l'écran ne change pas.
Prompt : demande d'un DR via Pierre, "En tant que DR, je veux trier les actions par date dans le dashboard" ; réponse de Pierre : trier par statut, puis par date à l'intérieur des statuts

Note /5 : sans objet
Ce qui a changé, résumé :
- Le menu A-Z / Z-A de la colonne STATUT trie maintenant à deux niveaux. A-Z : statuts dans l'ordre alphabétique (A confirmer, Annulée, Non retenue, Planifiée, Réalisée) ; Planifiée par date, la plus ancienne d'abord ; Réalisée par date, la plus récente d'abord ; A confirmer par période, dans l'ordre alphabétique ; Annulée et Non retenue dans l'ordre habituel. Z-A inverse l'ordre des statuts, des dates et des périodes. Dans les deux sens, une action sans date ou sans période reste à la fin de son groupe, et un statut inconnu va à la fin.
- Le tri choisi est gardé le temps de la session (sessionStorage, clé dashboard-tri-v1: suivie du nom du document). Le bouton "Réinitialiser" vide les filtres mais ne touche pas au tri. Un nouvel onglet repart sans tri. Un tri gardé devenu impossible est ignoré au démarrage.
- Lecture seule : colonnes Statut, Date et Periode_approx de la table Actions. Aucune colonne ajoutée ou écrite dans Grist, aucun changement d'écran.
- Limites connues, non traitées dans ce sprint : aucun repère n'indique quelle colonne est triée, aucun bouton ne permet de retirer le tri. Le tri alphabétique des périodes ne suit pas le calendrier : les périodes qui commencent par un chiffre passent avant celles qui commencent par une lettre (choix assumé par Pierre).
Ce qui a pris du temps : le cadrage (plusieurs allers-retours avec Pierre sur l'ordre des statuts, le sens du Z-A et la place des actions sans date), puis le constat à la recette, sur les vraies données, de l'ordre des périodes de "A confirmer".
Tests : 62 tests ajoutés (22 pour le tri à deux niveaux, 40 pour le tri gardé), 0 échec. Lancés par Hanta : 935 tests, 0 échec après la tâche 3 ; 976 tests, 0 échec sur la fusion publiée sur TEST (E5, E6 et E7 ensemble). Vérifié à l'écran par Hanta dans DEV : 6 points, 18/11/2026.
Fichiers modifiés : src/actions-dashboard/script.js, actions-dashboard.html, test/tri-statut.test.js (nouveau), test/tri-garde.test.js (nouveau), docs/backlog.md, README.md, CLAUDE.md, docs/tests/cas-de-test-tri-actions-date.md (nouveau), docs/tests/cas-de-test-tri-actions-date.tsv (nouveau)
Build refait : oui
Commits : 4803b12 (backlog E7), 0b1ad89 (tâche 1, tri à deux niveaux), 390ea51 (tâche 2, tests), 9f9ecbc (tâche 3, tri gardé), a7b3721 (tâche 4, tests), fd9e97f (tâche 5, cas de recette), 3af6d9f (tâche 7, documentation)
Publié sur TEST : 18/11/2026, commit f9fa4d4, fusionné avec feature/assurance-rc-pro et feature/contacts-une-ligne sans les écraser.
Reste à faire avant la PROD : les 6 parcours de recette à jouer par le testeur en TEST (campagne C11 du carnet du dashboard) ; retour de Pierre ; pull request vers main, avec le conflit attendu dans docs/backlog.md (E5, E6 et E7 ajoutent chacun leur section à la fin) et un npm run build pour vérifier le fichier généré.

## Tâche 33 — Sprint E8 : Export CSV des clubs et des contacts (widget clubs)

Date : 18-19/11/2026
Agents : chef-de-projet (cadrage), dev-backend (logique CSV, lecture seule), testeur (tests), recetteur (cas de recette), documentaliste (README, CLAUDE.md, backlog)
Prompt : demande de Pierre, export CSV des clubs et de leurs contacts depuis le widget clubs, sur le même principe que l'export CSV déjà existant dans le tableau de bord

Note /5 : sans objet
Ce qui a changé, résumé :
- Bouton d'export dans la barre de titre du widget clubs, avec un menu : "Liste des clubs" (un fichier CSV, une ligne par club) et "Liste des contacts" (un fichier CSV, une ligne par contact, avec le club associé).
- Logique CSV copiée du tableau de bord (séparateur point-virgule, marque UTF-8, fin de ligne Windows), car aucun partage de code entre les deux widgets.
- SIRET, code postal et téléphone exportés tels quels (texte), sans formule, pour qu'Excel ne les déforme pas (nécessite de cliquer sur "Ne pas convertir" à l'ouverture dans Excel, documenté dans le carnet de recette).
- Lecture seule : aucune colonne ajoutée ni écrite dans Grist.
Tests : ajoutés pour la logique CSV et pour l'écran du menu d'export, 1089 tests au total sur la fusion finale, 0 échec.
Fichiers modifiés : src/clubs/script.js, src/clubs/index.html, src/clubs/style.css, clubs.html, test/clubs-export.test.js (nouveau), test/clubs-export-ecran.test.js (nouveau), test/helpers/clubs-export-ecran.js (nouveau), docs/ux/export-csv-clubs.md (nouveau), docs/backlog.md, docs/tests/cas-de-test-export-csv-clubs.md (nouveau), docs/tests/cas-de-test-export-csv-clubs.tsv (nouveau)
Build refait : oui
Publié sur TEST : 18-19/11/2026, fusionné avec feature/assurance-rc-pro, feature/contacts-une-ligne, feature/adresse-dashboard-automatique et feature/tri-actions-date.
Mise en PROD : 20/11/2026, commit ffc9465 (fusion des 5 branches E5, E6, E7, E8, E9 dans main). 1089 tests, 0 échec.

## Tâche 34 — Sprint E9 : Adresse du tableau de bord détectée automatiquement (widget clubs)

Date : 17-20/11/2026
Agents : dev-backend (détection automatique, correction après test réel)
Prompt : le bouton "Voir" (fiche club vers une action du tableau de bord) demandait à chaque utilisateur de coller une fois l'adresse du tableau de bord, gardée ensuite dans le navigateur. Pierre a testé en PROD et confirmé que ce n'était pas acceptable pour les utilisateurs finaux.

Note /5 : sans objet
Ce qui a changé, résumé :
- Détection automatique de l'environnement (PROD ou TEST) à l'ouverture du widget clubs, pour utiliser directement la bonne adresse fixe du tableau de bord, sans jamais demander la saisie manuelle dans ces deux cas.
- Erreur découverte en testant avec un collègue : grist.docApi.getDocName() renvoie l'identifiant technique du document, pas son nom lisible. La détection comparait d'abord à des noms lisibles ("Partenariat Simplifié"), ce qui ne fonctionnait jamais. Corrigée pour comparer aux identifiants techniques réels.
- Les deux adresses fixes ont aussi été complétées avec ?style=singlePage, après un second test réel qui a montré que la redirection automatique faisait perdre l'affichage plein écran.
- Si le document n'est ni PROD ni TEST (document DEV, ou un futur environnement), le comportement habituel est gardé (saisie manuelle, stockage dans le navigateur), sans rien casser.
Ce qui a pris du temps : deux erreurs trouvées seulement après des tests réels avec un collègue et avec Pierre, non détectables par les tests automatisés (ils ne peuvent pas simuler le vrai getDocName() de Grist ni le comportement réel du navigateur).
Tests : 913 tests, 0 échec (fonctionnalité non couverte par des tests automatisés, car elle dépend de l'environnement Grist réel au moment de l'exécution).
Fichiers modifiés : src/clubs/script.js, clubs.html, docs/backlog.md
Build refait : oui
Publié sur TEST : 17-20/11/2026, avec deux republications après les deux corrections (identifiant du document, puis ?style=singlePage).
Mise en PROD : 20/11/2026, commit ffc9465 (fusion des 5 branches E5, E6, E7, E8, E9 dans main). 913 tests, 0 échec.
Reste à faire avant la PROD : identifiants réels PROD et TEST confirmés par Hanta, masqués dans docs/backlog.md (dépôt public), visibles uniquement dans le code source publié (limite technique, un widget tourne dans le navigateur).

## Tâche 35 — Sprint E10 : Colonne et filtre Code MEE (tableau de bord)

Date : 20/11/2026
Agents : chef-de-projet (cadrage), designer-ux (note UX), dev-backend (tâche 2, code MEE vide ; tâche 3, filtre ; tâche 4, conservation pendant la session ; tâche 5, tri numérique ; tâche 6, export CSV), testeur (tâche 7, tests des données ; tâche 10, tests des écrans), dev-interface (tâche 8, colonne MEE ; tâche 9, filtre à l'écran), documentaliste (tâche 11, README, CLAUDE.md, backlog, note UX), recetteur (tâche 12, cas de recette : 10 points déjà vérifiés par Hanta, 2 parcours pour le collègue).
Prompt : demande d'un DR, "En tant que DR je veux voir facilement si les codes ont été saisis" : ajouter une colonne MEE affichant le code MEE, et un filtre pour rechercher par code MEE qui permet aussi de voir les actions sans code

Note /5 : sans objet
Ce qui a changé, résumé :
- Cadrage : la colonne Actions.Code_MEE (Texte) existe déjà et le widget la lit déjà. Aucune colonne ni règle d'accès à créer. Règles de la table Actions vérifiées dans le document DEV : aucune règle propre à Code_MEE.
- Décisions : colonne MEE entre Agence et Club, tiret si vide (espaces seuls = vide) ; tri numérique, actions sans code toujours en fin ; filtre code exact (sans tenir compte des majuscules ni des espaces autour), appliqué sur Entrée ou loupe comme Osiris ; case "Sans code MEE" qui vide et désactive le champ ; filtre gardé pendant la session et effacé par Réinitialiser ; colonne et filtre cachés si Code_MEE est absente ; export CSV avec la colonne MEE en valeur brute.
- Note UX docs/ux/filtre-code-mee.md validée par Hanta le 20/11/2026.
- Décision de Hanta (20/11/2026) : à l'export, un code fait seulement d'espaces sort tel quel (règle de Pierre : données telles quelles) ; la case est vide seulement quand il n'y a rien dans Grist.
- Code : colonne MEE entre Agence et Club (tiret si vide, texte « Code MEE non renseigné » pour les lecteurs d'écran), tri Croissant / Décroissant avec les actions sans code en fin, filtre « Code MEE » (champ + loupe, code exact) et case « Sans code MEE », conservés pendant la session et effacés par Réinitialiser, colonne MEE avant Club dans l'export CSV (valeur brute). Colonne et filtre cachés si Actions.Code_MEE est absente. Les clés 'mee' et 'meeVide' ne sont pas dans FILTERS.
Ce qui a pris du temps : la règle d'export « données telles quelles » (une ligne périmée du backlog E8 parlait encore d'une formule ="..."), la place de MEE dans l'export (après DR et avant Club), et un test d'écran qui attendait à tort '{}' dans le stockage.
Tests : lancés par Hanta, 1089 tests, 0 échec après les tâches 2 à 6 (aucun test ajouté) ; 1120 tests, 0 échec après la tâche 7 (31 tests ajoutés dans test/code-mee.test.js), après la tâche 8 et après la tâche 9 ; 1150 tests, 0 échec après la tâche 10 (30 tests ajoutés dans test/code-mee-ecran.test.js ; au premier lancement, 1 échec dû au test lui-même, qui attendait à tort '{}' dans le stockage : test corrigé par le testeur). Vérifié à l'écran par Hanta dans DEV (colonne, tri, champ, code exact, case, conservation, Réinitialiser, clavier, export) en propriétaire, FT Régional et FT Départemental, 20/11/2026.
Fichiers modifiés : docs/backlog.md, docs/ux/filtre-code-mee.md (nouveau), src/actions-dashboard/script.js, src/actions-dashboard/index.html, src/actions-dashboard/style.css, actions-dashboard.html, test/code-mee.test.js (nouveau), test/code-mee-ecran.test.js (nouveau), README.md, CLAUDE.md, docs/tests/cas-de-test-filtre-code-mee.md (nouveau), docs/tests/cas-de-test-filtre-code-mee.tsv (nouveau), .claude/agents/recetteur.md
Build refait : oui
Commits : 0642df2 (backlog E10), 19834f8 (tâche 1, note UX), f92d6ca (tâche 2, code MEE vide), 5a3984d (tâche 3, filtre), 526e354 (tâche 4, conservation), ec46eff (tâche 5, tri numérique), dbd0c53 (tâche 6, export CSV), 32f2e7a (tâche 7, tests des données), 7cbbc98 (tâche 8, colonne MEE), 8e1fb9b (tâche 9, filtre à l'écran), 49328d0 (tâche 10, tests des écrans), e23507a (tâche 11, documentation), c4c47a8 (tâche 12, cas de recette), d0bf0bd (cas de recette alignés sur le fichier Excel), d1b0442 (agent recetteur, règle V et parcours courts)
Publié sur TEST : 21/11/2026, commit 65dd4d1, par une branche temporaire (fusion « ours » de preview/main, contenu identique à feature/filtre-code-mee, vérifié par git diff --stat). Structure de TEST vérifiée par Hanta : colonne Code MEE présente, mêmes règles d'accès que le document DEV.
Reste à faire avant la PROD : rien. Recette jouée par Jean-Louis en TEST le 25/11/2026 : MEE-P-01 et MEE-P-02 OK (les guillemets autour des champs du CSV sont le format CSV normal, accepté). Validé par Pierre. À montrer à Pierre (hors de ce sprint) : l'export CSV du tableau de bord n'est pas entièrement « tel quel » (apostrophe anti-formule devant les valeurs qui commencent par = + - @, dates au format écran, montants arrondis à l'euro). À documenter : test/code-mee-ecran.test.js a son propre petit chargeur, car test/helpers/widget.js ne gère pas querySelectorAll.
Mise en PROD : 27/11/2026, par pull request de feature/filtre-code-mee vers main. Structure de PROD vérifiée par Hanta : colonne Code MEE présente, mêmes règles d'accès que TEST. 1150 tests, 0 échec avant la fusion.

## Tâche 36 — Sprint E11 : Profil Agence (tableau de bord)

Date : 30/11-01/12/2026
Agents : chef-de-projet (analyse et découpage), auditeur-securite (audit des règles d'accès existantes), designer-ux (note UX), dev-backend (détection, enregistrement de la fiche, données de l'ajout, retours à la ligne, profil gardé), dev-interface (fiche, bloc Financement, fenêtre d'ajout, filtres, message « aucune action »), testeur (tests de chaque tâche de code), relecteur (relecture de la branche), documentaliste (documentation), Claude sans agent (enregistrement des décisions).
Prompt : demande du chef de projet, « En tant qu'agence, je souhaite gérer mes actions : je vois les actions affectées à mon agence ; je peux modifier une action sauf l'affectation à une agence et le financement ; je peux ajouter une action, automatiquement affectée à mon agence ; je ne peux pas supprimer une action ». Les boutons non autorisés sont masqués.

Note /5 : sans objet
Ce qui a changé, résumé :
- Décisions de Hanta : valeur de profil « FT Agence » ; un utilisateur = un seul profil, rattaché à une seule agence ; boutons non autorisés masqués (pas grisés) ; les droits sont décidés par Grist, jamais par le widget ; Financement en lecture seule ; statuts « Annulée » et « Non retenue » autorisés, corbeille interdite ; deux textes d'aide retirés.
- Nouveau profil « FT Agence » reconnu par le tableau de bord ; le dernier profil reconnu est gardé si la relecture de la personne échoue.
- L'agence voit ses actions, sans les filtres DR, DD et Agence, avec un message quand elle n'en a aucune. Elle peut modifier une action (agence affichée en texte, Financement en consultation) et en ajouter une, affectée à son agence. Elle ne peut pas la supprimer.
- Document DEV préparé (profil, colonnes, règles, compte de test). Détail dans un document privé hors dépôt.
Ce qui a pris du temps : définir ce que veut dire « financement » (tout le bloc) et repérer que « supprimer » une action veut dire la mettre à la corbeille ; le blocage des écritures par Grist avec des règles de colonnes ; le choix de masquer plutôt que griser ; la liste des clubs limitée par les droits ; les tests périmés après chaque affichage en lecture seule.
Tests : 1150 au départ, 1565 à la fin, 0 échec, aucun test « à faire ». Fichiers de test créés : test/profil-agence.test.js, test/profil-agence-enregistrement.test.js, test/profil-agence-ajout.test.js, test/profil-agence-filtres.test.js, test/profil-agence-liste-vide.test.js, test/profil-agence-relecture.test.js, test/export-csv-protection.test.js.
Fichiers modifiés : CLAUDE.md, README.md, REVIEW_LOG.md, actions-dashboard.html, docs/backlog.md, docs/ux/profil-agence.md (nouveau), src/actions-dashboard/script.js, src/actions-dashboard/style.css, test/export-csv-protection.test.js (nouveau), test/profil-agence-ajout.test.js (nouveau), test/profil-agence-enregistrement.test.js (nouveau), test/profil-agence-filtres.test.js (nouveau), test/profil-agence-liste-vide.test.js (nouveau), test/profil-agence-relecture.test.js (nouveau), test/profil-agence.test.js (nouveau)
Build refait : oui
Commits : 32cafa4 (sprint regroupé avant publication).
Publié sur TEST : non
Reste à faire avant la PROD : recette avec un vrai compte non propriétaire ; reporter la structure et les règles dans TEST puis PROD ; validation du chef de projet ; modèle de données et fiches de documentation technique.
Mise en PROD : non
Recette TEST du profil Agence : 9 parcours à jouer OK (Testeur 1) ; 1 anomalie au premier passage (convention, année absente), corrigée puis rejouée OK ; 8 cas déjà vérifiés en DEV. Carnet : docs/tests/cas-de-test-profil-agence.tsv et .md. Essais de sécurité E13 à E16 : OK. Essais plus poussés (pièces jointes d'une autre agence) : reportés en fin de projet.
Mise en PROD du profil Agence, 04/12/2026 : structure et règles posées à la main dans le document de production, code fusionné dans main (pull request, trois commits), tests de fumée en PROD joués par le collègue testeur sans modification de données. Écart constaté pendant le contrôle (une règle de lecture manquante), corrigé le jour même. Essais de sécurité très poussés reportés à la fin du projet.
# Cas de recette : profil « FT Agence » du tableau de bord (Sprint E11)

Version lisible de docs/tests/cas-de-test-profil-agence.tsv, même contenu que le fichier Excel de recette du profil Agence. Si les deux diffèrent, le .tsv fait foi.

- Version testée : TEST, publiée le 02/12/2026. Données créées fictives (« Test E11 … »), supprimées par Testeur 2 après la recette. Aucune donnée réelle.
- AGE-V-01 à AGE-V-08 : déjà vérifiés en DEV par Testeur 2. Le testeur ne les rejoue pas.
- AGE-P-01 à AGE-P-09 : parcours joués par Testeur 1 dans TEST, avec un compte d'agent (profil FT Agence), le 02/12/2026.
- Bilan : 17 cas, tous OK. Un seul parcours a d'abord échoué (AGE-P-06), puis a été rejoué OK après correction.

## Déjà vérifié (DEV, 02/12/2026)

| ID | Profil | Titre | Résultat attendu | Statut |
| --- | --- | --- | --- | --- |
| AGE-V-01 | Agent d'une agence | Tableau de bord d'une agence : seulement les actions de son agence, sans les filtres DR, DD et Agence | Le tableau ne liste que les actions de l'agence de l'agent. Les filtres DR, DD et Agence ne sont pas affichés ; les autres filtres sont présents et rangés sans trou. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-02 | Agent d'une agence | Fiche d'une action : pas de bouton Supprimer, agence affichée en texte | La fiche n'a que « Annuler » et « Enregistrer ». L'agence est affichée en texte, au-dessus de DD et DR, sans liste déroulante. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-03 | Agent d'une agence | Bloc Financement de la fiche en lecture seule | Budget, « Ouvert au financement » et financeurs sont affichés en texte et en tableau. Aucun champ, case ni bouton de modification ; « Financé » et « Reste à financer » s'affichent comme avant. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-04 | Agent d'une agence | Enregistrer une fiche après un changement de commentaire | L'enregistrement aboutit sans message d'erreur ; une fiche sans changement se ferme sans rien envoyer. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-05 | Agent d'une agence | Ajouter une action : l'agence est celle de l'agent, aucun budget | La fiche de la nouvelle action s'ouvre. L'agence est celle de l'agent. Le budget est vide. Les clubs proposés sont ceux de son agence. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-06 | Agent d'une agence | Agence sans aucune action : message dédié et bouton Ajouter une action | Le message « Aucune action pour votre agence pour le moment. » s'affiche ; le bouton « Ajouter une action » reste affiché. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-07 | Agent d'une agence | Convention générée par un agent d'agence : année dans le nom du fichier et dans le document | Le document Word est généré ; l'année figure dans son nom et dans son texte. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |
| AGE-V-08 | Autres profils (National, Régional, Départemental) | Autres profils : fiche et filtres inchangés | Le bouton « Supprimer », la liste « Agence » et les filtres DR, DD et Agence sont toujours présents, comme avant. | Déjà vérifié en DEV par Testeur 2, 02/12/2026 : OK |

## Parcours joués par le testeur (TEST, 02/12/2026)

Profil de tous les parcours : agent d'une agence (compte FT Agence du testeur). Testeur : Testeur 1. Date : 02/12/2026.

### AGE-P-01 — Tableau de bord vu par une agence : actions, colonnes et filtres (criticité : Bloquant)

- Prérequis : Document TEST. Le testeur est connecté avec son compte d'agent (profil FT Agence) et a rechargé la page (Cmd + Maj + R).
- Étapes : 1) Ouvrir la page du tableau de bord dans le document TEST. 2) Attendre quelques secondes la fin du chargement. 3) Regarder la liste : noter combien d'actions s'affichent et ce que dit la colonne Agence. 4) Déplier « Filtres » et noter les filtres présents.
- Données : Aucune saisie. Ne modifier aucune donnée.
- Résultat attendu : À l'étape 3, la colonne Agence indique la même agence sur toutes les lignes (celle de l'agent). À l'étape 4, les filtres DR, DD et Agence ne sont pas affichés ; les autres filtres (dispositif, statut, etc.) sont présents.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-02 — Fiche d'une action : sans Supprimer, agence en texte, financement en lecture seule (criticité : Majeur)

- Prérequis : Document TEST, compte d'agent. Une action de son agence dans la liste.
- Étapes : 1) Cliquer sur « Modifier » sur une ligne. 2) Regarder le bas de la fiche : noter les boutons. 3) Regarder la carte « Agence ». 4) Regarder la carte « Financement ». 5) Appuyer plusieurs fois sur la touche Tab : noter si le curseur passe par un champ du bloc Financement. 6) Cliquer sur « Annuler ».
- Données : Aucune saisie à enregistrer.
- Résultat attendu : À l'étape 2, seuls « Annuler » et « Enregistrer » existent. À l'étape 3, l'agence est un texte, pas une liste déroulante. À l'étape 4, budget, « Ouvert au financement » et financeurs sont affichés en texte et en tableau, sans bouton « + Ajouter un financeur » ni « Retirer ». À l'étape 5, le curseur ne s'arrête sur aucun champ de ce bloc.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-03 — Modifier une action et vérifier que la modification est enregistrée (criticité : Bloquant)

- Prérequis : Document TEST, compte d'agent. Choisir une action de la liste.
- Étapes : 1) Cliquer sur « Modifier ». 2) Ajouter « test » à la fin du Commentaire. 3) Cliquer sur « Enregistrer ». 4) Rouvrir la même fiche. 5) Remettre le commentaire d'origine et enregistrer de nouveau.
- Données : Commentaire : ajouter le mot « test ».
- Résultat attendu : À l'étape 3, la fiche se ferme sans message d'erreur. À l'étape 4, le commentaire contient « test ». À l'étape 5, l'enregistrement aboutit de nouveau.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-04 — Ajouter une action : agence automatique, clubs proposés (criticité : Bloquant)

- Prérequis : Document TEST, compte d'agent.
- Étapes : 1) Cliquer sur « Ajouter une action ». 2) Noter ce qui est écrit au-dessus du nom. 3) Ouvrir la liste « Club » et noter le nombre de clubs proposés (sans noter leurs noms). 4) Saisir le nom, choisir un dispositif et un club. 5) Cliquer sur « Valider ». 6) Regarder la fiche qui s'ouvre, puis cliquer sur « Annuler ».
- Données : Nom : Test E11 à supprimer
- Résultat attendu : À l'étape 2, l'agence de l'agent est rappelée en texte (« Agence : … »). À l'étape 6, la fiche de la nouvelle action s'ouvre ; l'agence est celle de l'agent ; le budget est vide. Testeur 2 supprimera cette action à la fin de la recette.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-05 — Passer l'action de test en « Non retenue » : raison du refus obligatoire (criticité : Majeur)

- Prérequis : L'action « Test E11 à supprimer » créée en AGE-P-04.
- Étapes : 1) Ouvrir la fiche de l'action « Test E11 à supprimer ». 2) Choisir le statut « Non retenue » sans choisir de raison, puis cliquer sur « Enregistrer ». 3) Noter ce qui se passe. 4) Choisir une raison du refus et cliquer sur « Enregistrer ». 5) Rouvrir la fiche.
- Données : Statut : Non retenue. Raison : n'importe laquelle de la liste.
- Résultat attendu : À l'étape 2, l'enregistrement est bloqué avec un message qui demande la raison. À l'étape 4, il aboutit. À l'étape 5, le statut « Non retenue » et la raison sont conservés.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-06 — Convention : générer et télécharger le document (criticité : Majeur)

- Prérequis : Une action de l'agence dont le dispositif a un modèle de convention. Si aucune action n'en a, noter « non applicable ».
- Étapes : 1) Ouvrir la fiche de l'action. 2) Dans le bloc Convention, ouvrir la fenêtre et générer la convention. 3) Télécharger le document. 4) Ouvrir le fichier dans Word. 5) Regarder le nom du fichier et le texte.
- Données : Pas de saisie sensible : laisser vides les champs facultatifs.
- Résultat attendu : Le document Word est généré et se télécharge. Le nom du fichier contient l'année ; le texte du document aussi. Testeur 2 supprimera la convention générée à la fin de la recette.
- Résultat obtenu : OK après correction. Testeur 1, TEST, 02/12/2026. Premier passage : KO.
- Remarque : KO au premier passage : l'année était absente du nom du fichier et du titre. Cause corrigée dans Grist, puis parcours rejoué : OK.
### AGE-P-07 — Widget des clubs : clubs de l'agence et contact fictif (criticité : Majeur)

- Prérequis : Document TEST, compte d'agent. Page « Liste des clubs ».
- Étapes : 1) Ouvrir la liste des clubs et noter le nombre de clubs affichés. 2) Ouvrir la fiche d'un club. 3) Ajouter un contact avec un nom fictif. 4) Modifier la fonction de ce contact. 5) Supprimer ce contact.
- Données : Nom : Test E11. Prénom : Contact. E-mail : test.e11@exemple.fr. Jamais de vraies coordonnées.
- Résultat attendu : À l'étape 1, seuls des clubs de l'agence sont listés. Aux étapes 3 à 5, le contact est ajouté, modifié puis supprimé sans message d'erreur.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-08 — Assurance RC Pro : déposer une attestation fictive (criticité : Majeur)

- Prérequis : Un club de l'agence qui n'a pas encore d'attestation (pour ne rien écraser). Un petit fichier PDF sans donnée réelle (par exemple une page blanche).
- Étapes : 1) Ouvrir la fiche du club. 2) Cliquer sur « Gérer l'assurance ». 3) Choisir le PDF fictif et saisir une date d'expiration future. 4) Valider. 5) Regarder l'état affiché, puis cliquer sur « Voir l'attestation ».
- Données : Fichier : un PDF fictif. Date d'expiration : une date dans le futur.
- Résultat attendu : Le dépôt aboutit. L'état affiché est « valide jusqu'au » avec la date saisie. L'attestation s'ouvre dans une fenêtre.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

### AGE-P-09 — Export CSV du tableau de bord (criticité : Majeur)

- Prérequis : Document TEST, compte d'agent. Excel ou un tableur.
- Étapes : 1) Cliquer sur « Exporter (CSV) ». 2) Ouvrir le fichier dans Excel. 3) Regarder les colonnes et le nombre de lignes. 4) Regarder s'il y a des messages d'erreur ou des formules.
- Données : Aucune saisie.
- Résultat attendu : Le fichier s'ouvre. Il ne contient que les actions de l'agence, avec les colonnes Agence, DD et DR. Aucune cellule n'affiche d'erreur ni de formule.
- Résultat obtenu : OK. Testeur 1, TEST, 02/12/2026.
- Remarque : aucune.

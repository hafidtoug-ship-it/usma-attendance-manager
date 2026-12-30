# Coach TOUG Pro — audit de finalisation (en cours)

## Règles et référence
- Mission du 30 décembre 2026 : ne pas toucher à TOUG Academy Pro ; préserver les clubs USMA, MCA et Test ; pas de suppression, écrasement d'historique ou dépense supplémentaire.
- Référence de production : commit `2ca8172864ca86cf266dd225e19bc2fc814dcd1b`, Vercel READY, alias hafidtougbasket.vercel.app. Sauvegarde Git : `backup/finalisation-2026-12-30` créée sur ce commit.
- Inventaire SQL en lecture seule (aucun changement métier pendant cet audit). 35 tables publiques, RLS activée sur chacune. Les avertissements sur les fonctions SECURITY DEFINER exigent une revue individuelle (ne pas désactiver ni révoquer aveuglément les fonctions nécessaires aux politiques). Deux tables publiques sans politiques sont protégées par défaut ; à vérifier via RPC.
- État constaté à l'ouverture : USMA 18 fiches, 18 licences, 72 séances, 1183 présences, 14 rencontres (archives incluses), 118 statistiques individuelles. MCA 1 équipe, 0 fiche. Test 1 équipe, 1 rencontre, 0 fiche. USMA : 1 sauvegarde manuelle + 1 automatique, dernière le 29 décembre à 23:52 UTC (30 décembre 00:52 Alger) ; planification active. MCA/Test : aucune archive dans cette table ; vérifier modalités de sauvegarde avant travail sur leurs données.
- Les nombres sont un instantané, pas une cible à écraser. Ne pas rétablir artificiellement les chiffres des anciennes versions.
- Régression initiale : 31/31 tests Node.

## Rapport de contrôle progressif
| Domaine | Contrôles et preuves | État |
|---|---|---|
| Effectif / licences | 18 licences renseignées DB ; création atomique, retry et RLS déjà testés ; tests licence/ajout | Validé partiellement ; photo, appareil et rôles restent à vérifier |
| Présences / statistiques / chargement | Pagination stable et contrôle de contexte, 1183 lignes simulées, échec réseau et changement d'équipe testés | Correction technique testée ; validation utilisateur réelle à faire |
| Auth / Google / comptes | Retry jeton frais, huit appels concurrents, déconnexion pendant renouvellement, preview isolée | Partiel : Google et comptes réels à vérifier |
| Clubs / équipes / RLS | 3 clubs présents, 35/35 RLS ; politique et RPC à tester par rôle | Audit partiel |
| Hors connexion / synchronisation | Coffre par compte, périmètre équipe, conservation avant envoi, reprise ordonnée, confirmation des présences et statut, guide FR/AR | Partiel : tests hors ligne appareil et conflits inter-appareils à faire |
| Dashboard | Vérifier agrégats et chargement complet | À auditer |
| Matchs / convocations / feuilles | Licence présente sur PDF, vérifier NJ/NPJ, cohérence quart-temps et résultats | Partiel |
| Classement / calendrier | Vérifier corrections GSC, nom USMA, doublons et persistance | À auditer |
| Objectifs et progression | Vérifier proposition joueur, validation coach, export et historique | À auditer |
| Tactique 2D/3D | Tests existants géométrie, édition, annotation, export/lecture, cloisonnement | Partiel |
| Séances, exercices et planning | Vérifier filtres, semaines, stockage, heures multiples | À auditer |
| Rotations / temps de jeu / live | Vérifier chronomètre et conservation des quarts-temps | À auditer |
| Vidéo / scouting | Vérifier visibilité et droits média | À auditer |
| Préparation physique / récupération | Vérifier saisie, calculs et périmètre | À auditer |
| Médical / kiné | Tests existants de projection, historique,-clinique privée et rôles | Partiel |
| Staff / communication / notifications push | Vérifier ciblage, droits et livraison sans envoi réel | À auditer |
| PDF / impression | Contrôler chaque rendu et format | À auditer |
| Sauvegardes / récupération | Archives et planning USMA vérifiés ; tester restauration isolée et couverture autres clubs | Partiel |
| Interface iPhone, Android, tablette, bureau | Écran connexion testé dans Chrome 1363×936 ; formulaire effectif adaptatif, labels, login modal et contrôle statique | Partiel : recette sur iPhone/Android/tablette nécessaire |
| Guide FR/AR | 37 chapitres présents ; actualiser à la fin de chaque lot | Partiel |

## Lot 1 : fiabilité du chargement
- L'ancienne lecture REST ne paginait pas les présences, risque concret de troncature à partir de 1000 lignes (1183 présentes dans la DB). Toutes les grandes lectures du chargement principal sont paginées, ordre stable sur clés uniques, et protégées contre changement de contexte. Une erreur de lecture du principal n'est plus assimilée à une ligne inexistante.
- Les résultats tardifs ne remplacent pas le cache d'un autre compte/club/équipe ; une lecture dépassant la limite de sécurité échoue explicitement au lieu d'afficher des données partielles.
- 35/35 tests Node passent, dont 4 nouveaux tests ciblés ; aucun changement Supabase.
- Limites : pas encore de recette connectée sur iPhone/Android ; la file hors ligne et les écritures restent des lots distincts. Ne pas déclarer la mission terminée.

## Lot 2 : renouvellement de session
- Défaut : les appels REST avec en-tête Authorization explicite réutilisaient le jeton expiré lors de la seconde tentative ; les renouvellements simultanés risquaient de faire tourner plusieurs jetons, et une réponse tardive pouvait rétablir une session déconnectée.
- Correction : un renouvellement partagé par session, utilisation du nouveau jeton à la reprise, garde de génération et identité, exclusion des endpoints de connexion/déconnexion/renouvellement de la relance automatique, arrêt du minuteur à la déconnexion.
- Recette automatisée : 40/40 tests, dont cinq tests auth (retry avec en-têtes, concurrence, déconnexion pendant refresh, rejet de réponse d'un autre compte, preview sans production).
- Limites : authentification Google et connexion sur appareil réel non encore vérifiées. Aucun changement de configuration Auth ni de données Supabase.

## Lot 3 : conservation et cloisonnement des écritures
- Défauts : la file des matchs et présences pouvait être effacée au changement de compte, rejouée dans une autre équipe ou réutiliser des variables globales pendant les requêtes. La confirmation des présences vérifiait les identifiants mais pas le statut et les minutes de retard.
- Correction : stockage par compte de toutes les actions et indicateurs de synchronisation ; chaque nouvelle écriture conserve une copie indépendante, équipe/club/auteur, avant le premier appel réseau. Les écritures de match/présence/archivage contrôlent le contexte à chaque étape. Les anciens brouillons sans équipe ne partent que sur confirmation ; sans propriétaire établi ils sont conservés séparément. Les échecs antérieurs d'une même rencontre/séance bloquent l'envoi des actions plus récentes de cette même fiche.
- Interface : bouton Réessayer les saisies en attente dans Sauvegardes & données ; liste des saisies actives, avertissement pour anciennes saisies et autres équipes ; guide dépannage FR/AR mis à jour.
- 47/47 tests, 7 nouveaux tests de file/reprise : changement compte, retour à l'auteur, réponse tardive, confirmation legacy, ordre, confirmation statut/retard et conservation de file non attribuée.
- Limites : tests de navigateur connectés et conflits entre plusieurs appareils encore nécessaires ; les historiques cliniques n'ont pas été modifiés. Revue séparée des séances multiples, quarts-temps et de la sauvegarde des espaces de travail à poursuivre.

## Lot 4 : ergonomie et accessibilité
- La production a été ouverte dans Chrome : formulaire de connexion affiché, bascule création de compte / connexion et validation de champs vides réussies sans inscription ni login ; aucune erreur JavaScript de l'application signalée lors du contrôle public. L'arrière-plan était encore accessible au lecteur d'écran malgré l'écran de connexion ; correction par inert, rôle modal et blocage du défilement de fond.
- Le formulaire Effectif affiche les libellés explicites, dont le numéro de licence et la date de naissance, avec grille responsive, champs mobile 16 px (éviter zoom iOS à la mise au point) et cibles tactiles 44 px. Tableau effectif défilant avec libellé accessible. Rangée saison et bandeau ajustés.
- Tests automatisés : 50/50 ; trois nouveaux tests d'interface, labels et confinement de l'écran de connexion. Vérification syntaxique des scripts.
- Limite : la recette publique sur navigateur de bureau ne remplace pas la vérification de l'effectif connecté sur iPhone/Android/tablette. Aucun compte ni joueur fictif créé dans la production.

## Vérification de l'intégrité après les lots 1 à 3
- Production READY aux trois commits successifs ; après les publications, les comptages SQL sont strictement identiques à l'inventaire initial, y compris USMA 18 licences / 1183 présences et les clubs MCA/Test. Aucun changement de schéma ni de données métier.

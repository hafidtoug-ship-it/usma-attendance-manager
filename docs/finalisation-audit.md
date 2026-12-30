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
| Classement / calendrier | Alias GCS→GSC ; sélection par propriétaire et contrôle version ; protection des scores par quart-temps et tests | Partiel : contrôle complet des calculs et conflits sur appareils réels |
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

## Lot 5 : qualité des relations et calendrier
- RLS : 40 SECURITY DEFINER publics, dont 25 exécutables par authenticated mais aucun par anon ; toutes les fonctions definer contrôlées ont un search_path fixé. Tests SQL en transactions READ ONLY : administrateur central voit les trois clubs, coach Test voit uniquement Test, administrateur MCA uniquement MCA ; une joueuse voit une seule fiche, ses 70 pointages (70/70 propres), ses stats et aucun principal coach ; compte non affecté voit zéro donnée. Aucun coach USMA distinct de l'admin central ni manager affecté n'a été trouvé pour la recette réelle. Aucune identité ou donnée clinique n'a été copiée.
- Contrôle des relations : 0 incohérence club/équipe pour sessions, présences, affectations et workspace ; aucun doublon normalisé de licence ni séance à même date/heure/type. 17 statistiques USMA (72 points) du match EIA Annaba J7 du 06/11/2026 sont rattachées à une fiche Test alors que la fiche USMA de même rencontre est archivée et sans statistiques. RLS masque ces 17 lignes (101 visibles sur 118). Réparation des données réelles en attente d'autorisation spécifique : conserver le match Test, sauvegarder les lignes intégrales et la fiche USMA, rattacher les 17 lignes à la fiche USMA puis réactiver. Ne rien modifier sans accord.
- Calendrier : Test a deux lignes calendrier (propriétaires différents). L'ancienne lecture prenait arbitrairement la première et réécrivait au chargement. Sélection déterministe : propriétaire courant pour staff s'il existe, sinon dernière version partagée, pas de copie automatique d'une autre version. Lecture/écriture bornée au périmètre, écriture conditionnelle sur updated_at, pending conservé en cas de conflit. Les joueurs ne publient rien. Pas de sauvegarde automatique avant reconstruction intégrale des données.
- Alias GCS corrigé sur la projection des rencontres et calendrier, sans toucher aux données réelles. À l'enregistrement, recherche des deux variantes pour éviter la création d'un doublon. Les scores par quart-temps existants ne sont pas aplatis ; un changement de total contradictoire est refusé. Les statistiques écrites doivent être confirmées par le serveur.
- Guide FR/AR complété. 56/56 tests avec 6 nouveaux contrôles ciblés. Limite : les cas de conflit demandent encore une revue humaine des deux versions ; audit de toutes les formules et recette multi-appareils restent à faire.

## Lot 6 : pointages, séances multiples et préservation des historiques
- L'ancien formulaire remplaçait toutes les séances d'une même date par la feuille courante, choisissait arbitrairement la première séance côté serveur, et initialisait les absences sans pointage. Les nouveaux contrôles utilisent l'identifiant de séance, le sélecteur par heure/thème et des brouillons distincts. Création à identifiant stable ; conflits d'identité ou d'heure/thème refusés, anciennes saisies ambiguës conservées dans la file. Les pointages des autres séances ne sont jamais effacés. Les brouillons explicitement attribués à l'équipe sont conservés au rechargement.
- Les statuts absents ou inconnus restent non renseignés ; les listes anciennes sans statut conservent uniquement les présences connues. Les taux du détail, dashboard, historique et rapports reposent sur les pointages effectivement renseignés, pas sur un effectif actuel appliqué rétrospectivement. Export CSV : heure, présences, absences, blessures et non renseignés distincts.
- L'ancienne action Supprimer effaçait définitivement les pointages, justificatifs et séance : remplacée par Ouvrir. Une future fonction d'archivage réversible exige une migration et une recette séparées. Les contrôles interactifs (sélecteur motif, fichier) ne changent plus implicitement le statut. Dépôt de justificatif protégé contre la bascule d'équipe et réponse serveur contrôlée.
- 63/63 tests (7 nouveaux), incluant arrivée d'un nouveau joueur, anciennes feuilles, deux séances par date, collisions, idempotence et absence de suppression destructive. Guide FR/AR actualisé. Aucun enregistrement réel ajouté/modifié/supprimé.
- Limites connues : contrainte Supabase existante n'autorise pas un statut distinct « examinée » (ancien mapping vers justifiée). Les règles financières ne doivent pas être déduites d'un statut non renseigné ; absence examinée requiert un lot de compatibilité serveur/client avant de garantir sa persistance distincte. Recette connectée à faire sur appareils réels et contrôle des conflits multi-utilisateurs.

## Réparation autorisée de la rencontre USMA–EIA Annaba (J7)
- Après accord de Hafid (« Oui fait ce que il faut »), sauvegarde serveur privée des deux fiches complètes et des 17 statistiques intégrales. Archive `coachpro_audit_private.repair_snapshots`, clé `usma_annaba_j7_20261230`, empreinte SHA-256 vérifiée ; schéma et table interdits à anon/authenticated, RLS active. La première tentative de sauvegarde a été annulée automatiquement : les scores sont stockés sous forme de chaîne JSON, non de tableau JSON. Le contrôle corrigé a réussi.
- Transaction simulée puis annulée, et ensuite exécutée après contrôle exact de l'archive (aucun changement concurrent). Les 17 identifiants de statistiques ont été conservés : seul leur match_id a changé. La fiche USMA a été réactivée, seul son is_archived a changé. La fiche Test entière est identique à l'archive. Le total 72 points est inchangé. Aucun effacement ou recréation de lignes.
- Contrôle après réparation : 0 rattachement interclub incorrect ; 118 statistiques USMA visibles sous RLS administrateur central (contre 101 auparavant), dont les 17 de J7. USMA : 18 joueuses/18 licences, 72 séances, 1183 pointages, 14 rencontres (dont 1 archivée), 118 statistiques. MCA et Test conservés. Les résultats actifs enregistrés sont 10V–2D, 790 points marqués et 571 encaissés ; J10 est à 0–0 (non joué / score non renseigné), exclu du bilan sportif. Test conserve sa rencontre à 72–32, mais ne possède aucune statistique joueuse.
- Retour arrière contrôlé : l'archive serveur contient chaque ligne avant intervention ; toute restauration éventuelle doit vérifier qu'aucune ligne n'a changé depuis cette réparation et obtenir une nouvelle autorisation. Ne pas restaurer automatiquement. Aucune autre donnée historique n'a été modifiée.

## Lot 7 : calcul sportif et protection des fiches de marque
- Les 3 points étaient inclus deux fois dans le taux de réussite du rapport général. Les catégories 2 pts/3 pts/LF sont séparées ; les points officiels du tableau d'affichage, les points des fiches individuelles et leurs écarts sont distincts. Les matchs à 0–0 ne sont pas comptés dans les moyennes de résultats. Correction d'un champ de cumul par poste mal nommé (pts au lieu de points). Les données manquantes ne sont pas assimilées à un taux de 0 % dans les indicateurs de tir corrigés.
- Même journée avec deux adversaires distincts : aucune fusion arbitraire ; alias GSC/GCS toujours pris en charge. Une fiche de marque à points directs ne passe en détail des tirs qu'après confirmation. Une fiche avec des statistiques ne peut plus être mise NPJ par effacement de ses chiffres. Les tentatives inférieures aux réussites sont refusées avant mise en file ou écriture. La confirmation Supabase contrôle tous les champs soumis, pas seulement les points.
- PDF de match : numéro de licence et distinction entre NPJ explicite et données non renseignées ; points directs repris dans les bilans. Guide français/arabe complété. 69/69 tests ; 6 nouveaux tests ciblés. Les 118 lignes existantes ont été contrôlées : aucune incohérence points/tirs, aucune réussite supérieure aux tentatives, 7 lignes entièrement à zéro (ne pas déduire leur participation).
- Limites : pas de colonne participation dans le schéma actuel, donc un nouveau statut NPJ local n'est pas garanti après reconnexion ; migration additive prévue séparément. Un statut ancien sans données ne prouve pas une participation ni une non-participation. Les interfaces de rapport et tous les PDF doivent encore faire l'objet d'une recette visuelle connectée.

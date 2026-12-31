# Centre de sauvegarde — Coach TOUG Pro

## Fonctionnement
- Ouvrir Administration / Données avec un compte coach autorisé. L'archive concerne ce compte, le club et l'équipe actifs.
- Créer une archive serveur datée et nommée, avec compteurs et empreinte SHA-256. Les sources sont sélectionnées côté PostgreSQL sous les politiques RLS existantes.
- Pour une copie hors ligne, sélectionner l'archive et télécharger un fichier AES-GCM chiffré avec un mot de passe distinct (PBKDF2, 310 000 itérations). La vérification du fichier local est en lecture seule. Conserver le mot de passe séparément.
- Pour récupérer des éléments, sélectionner une archive en ligne, choisir les modules, simuler et confirmer. Seuls les identifiants absents sont ajoutés. Les conflits de version bloquent la récupération; une archive de sécurité est créée dans la même transaction avant toute écriture.

## Périmètre et limites
La récupération sans écrasement couvre les systèmes tactiques, exercices, séances de bibliothèque et notes/scouting de l'espace privé du coach, ainsi que la récupération sportive contrôlée des séances, matchs, pointages et statistiques manquants autorisés par RLS. Les parents doivent être présents pour restaurer les enfants : relancer après la récupération des parents. Aucun identifiant existant n'est remplacé. L'effectif, les associations de comptes, les dossiers cliniques, les autres tables relationnelles et les conflits nécessitent une intervention d'opérateur contrôlée. Une copie chiffrée peut maintenant inclure les photos et justificatifs référencés (16 Mio de fichiers maximum), vérifiés par SHA-256. Les absents sont signalés ; aucune copie binaire automatique dans Supabase. La récupération de fichiers s'effectue uniquement pour les chemins encore référencés dans le périmètre actif, en création sans upsert, puis vérification des octets. Un objet existant, même différent, reste intact. Aucun mot de passe de compte ni jeton d'authentification n'est archivé. Les archives sont détenues par le compte qui les a créées et ne sont ni modifiables ni supprimables depuis le client. Cette archive logique dans le même projet Supabase ne remplace pas une sauvegarde indépendante de la base et du stockage; la planification automatique est disponible et configurée pour USMA, MCA et Test (voir automatic-backups.md).

## Vérification
Tests JS : `node --test tests/backup/backup-center.test.cjs tests/tactical/*.test.cjs`.
Les essais serveur sous les rôles coach Test, coach USMA et joueuse ont été réalisés dans des transactions annulées. La simulation et la restauration sélective, le contrôle de concurrence, l'archive de sécurité et l'isolation club/compte ont été vérifiés.

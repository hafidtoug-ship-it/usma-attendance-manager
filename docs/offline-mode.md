# Programme hors connexion sécurisé — Coach TOUG Pro

## Utilisation
Avec Internet, ouvre « Hors connexion » sur le tableau de bord (coach) ou dans le menu et la fiche personnelle (joueur). Sur un appareil personnel, choisis une phrase secrète distincte de 10 caractères minimum, confirme-la et prépare la copie. Une fois le bouton « Ouvrir la copie en lecture seule » disponible, elle peut être consultée en mode avion. Le lecteur séparé est aussi accessible à /offline.html. Une copie dure 24 h à compter de son téléchargement et couvre aujourd'hui + 14 jours. Le lecteur se verrouille à la fermeture, au changement de copie/session, à l'expiration ou après inactivité. Sur Internet, un jeton valide est nécessaire pour actualiser; refus confirmé = retrait de la copie locale. La déconnexion et le changement de périmètre vérifié retirent cette copie, pas les données originales.

## Limites
Aucun envoi ni fusion hors ligne dans ce module. Seuls date/heure/type/lieu de séance et date/adversaire/lieu de match à venir sont exportés; les réunions staff ne sont pas exportées aux joueurs. Pas de notes, présence, photos, données médicales, statistiques privées ou dossiers. Aucun secret ni clé de chiffrement n'est persisté dans la nouvelle copie. PBKDF2-SHA256 (600 000 itérations, sel aléatoire), AES-GCM 256 avec IV aléatoire et métadonnées authentifiées; cette protection dépend d'une phrase forte et d'un appareil sûr. Pas de révocation distante sans réseau, ni garantie contre une manipulation de l'horloge ou un appareil compromis. Les caches et files de synchronisation métier historiques ne sont pas déplacés, supprimés ni chiffrés par ce module. Ce n'est pas une garantie de chiffrement de toute l'application. Aucune nouvelle permission d'écriture.

## Vérification
- Migration Supabase 20261229122425, fonction SECURITY INVOKER, permissions d'exécution authenticated, refus anon; tests SQL avec fixtures dans transaction annulée.
- `node --test tests/offline/offline.test.cjs` (Node 22+)
- Contrôle syntaxique des scripts; vérifier chargement Vercel, cache v7, PWA. Sur iPhone/Android réels : préparer, ouvrir, mode avion, verrouiller/réouvrir, revenir en ligne, actualiser, déconnexion, changer de compte. Ne pas prétendre avoir réalisé des essais sur des téléphones non accessibles.

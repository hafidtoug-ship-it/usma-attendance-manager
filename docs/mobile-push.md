# Coach TOUG Pro – application mobile et Web Push

Application web progressive (PWA) : même compte, même URL, mêmes données. Aucun abonnement aux notifications sans demande explicite de l’utilisateur.

- iPhone/iPad compatible (16.4+) : Safari → Partager → Sur l’écran d’accueil → ouvrir l’icône → Notifications → Activer.
- Android compatible : Chrome → Installer l’application / Ajouter à l’écran d’accueil → Notifications → Activer.
- Demander un test, fermer l'application, toucher la notification du système puis actualiser Notifications. Un statut « accepté » signifie accepté par le fournisseur push, pas une preuve de réception sur l’appareil. Le service worker conserve localement une heure de présentation réussie au système et, si la notification de test est touchée, une heure d’ouverture. Aucun nom, compte, club ou contenu n'est conservé dans ce reçu ; l'interface associe le reçu à une demande récente du même compte/appareil. Une réception tardive d'un test antérieur peut confirmer un test reçu après la demande, pas son identifiant individuel.
- Le planificateur Supabase vérifie toutes les cinq minutes environ. Le système d’exploitation, la connexion et les réglages peuvent retarder ou bloquer la réception.
- Les alertes locales restent accessibles en secours pendant l’ouverture. Les alertes push sont génériques, sans titre de message ni donnée de joueur, d'équipe ou de club.
- Désactivation dans Notifications ; la déconnexion tente de désinscrire l’appareil. Chaque envoi revalide la session et le périmètre.
- Aucun cache supplémentaire de données métier. L’enveloppe PWA et les icônes sont mises en cache, pas les réponses privées de Supabase. Il ne s’agit pas d’une application publiée dans l’App Store ou le Play Store.

## Opérations et tests

La fonction Edge `coachpro-mobile-push` utilise `verify_jwt=false` uniquement parce qu’elle authentifie chaque requête avec une preuve de dispatch aléatoire à usage unique (4 minutes) consommée via RPC service_role. Ne pas l'exposer comme API client, ne pas publier les clés de service ni les données de souscription. Les clés VAPID privées sont chiffrées avec un secret Vault. Le planificateur ne dépose aucun secret réutilisable dans pg_net. Les fonctions worker sont réservées au rôle service_role. Les migrations créent uniquement de l'infrastructure et des métadonnées de push, sans modification des données métier.

Après vérification du serveur et du planificateur, activer uniquement la configuration `coachpro_push_private.settings.enabled` en tant qu'opérateur de production. Garder désactivé dans les environnements de test. Le serveur est orange si le dernier passage n'a pas été confirmé récemment.

Tests locaux (Node 24+) :
```sh
node tests/mobile-push/crypto-test.mjs
node tests/mobile-push/ui-test.cjs
node tests/mobile-push/swtest.cjs
```

Le test SQL `tests/mobile-push/database-rollback.sql` utilise des portées existantes et des fixtures entièrement annulées dans une sous-transaction ; exécuter uniquement sur une instance autorisée avec les droits d’opérateur. Il ne fait aucune requête vers les services push.

Validation physique iPhone/Android nécessaire avant de considérer la réception de bout en bout confirmée.

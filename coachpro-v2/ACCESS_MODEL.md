# CoachPro 2.0 — Accès, rôles et parcours de comptes

**Statut :** spécification de conception — aucune authentification réelle activée  
**Branche :** `coachpro-v2-foundation`

## 1. Décision produit

CoachPro utilise une identité unique par personne. Un compte peut être membre de plusieurs clubs et recevoir des rôles différents selon le club et, si nécessaire, selon l'équipe. Le rôle n'est jamais déterminé par un choix libre dans le formulaire d'inscription.

## 2. Rôles et périmètres

| Rôle | Périmètre | Autorisations principales |
|---|---|---|
| Administrateur plateforme | Toute la plateforme | Gestion technique et support exceptionnel, actions auditées |
| Administrateur club | Un club | Paramètres du club, équipes, saisons, invitations et affectations |
| Directeur sportif | Club et équipes autorisées | Supervision sportive, staffs, effectifs, rapports |
| Entraîneur principal | Équipes affectées | Joueurs, séances, présences, matchs, tactique, rapports |
| Entraîneur adjoint | Équipes affectées | Travail sportif et saisie selon délégation du club |
| Staff médical | Club/équipes affectés | Disponibilité et données médicales strictement autorisées |
| Joueuse / joueur | Son propre compte et ses équipes | Consultation de ses informations, présence, planning et documents partagés |
| Lecture seule | Club/équipes affectés | Consultation sans modification |

Les rôles sont attribués par une personne autorisée au sein du club. Le formulaire public ne permet jamais de s'auto-déclarer administrateur ou entraîneur.

## 3. Parcours d'inscription et d'invitation

### Coach indépendant
1. Saisir son adresse e-mail et son mot de passe.
2. Confirmer l'adresse e-mail.
3. Créer son espace personnel.
4. Créer une équipe et sa saison.
5. Inviter les joueuses et joueurs par e-mail ou lien d'invitation sécurisé.

### Club
1. Un administrateur crée ou rejoint un espace club.
2. Le club vérifie son identité et son droit d'administration selon le processus produit à définir.
3. L'administrateur crée les équipes et saisons.
4. Il invite les entraîneurs et attribue leurs rôles.
5. Les entraîneurs invitent les joueuses et joueurs de leurs équipes.
6. Chaque invitation est à usage unique, limitée dans le temps et liée au rôle et au club prévus.

### Joueuse / joueur
1. Recevoir une invitation officielle du club ou de l'entraîneur autorisé.
2. Ouvrir le lien sécurisé.
3. Créer ou associer son compte.
4. Confirmer son e-mail.
5. Accéder uniquement à son espace et aux informations partagées avec son rôle.

Si un compte existe déjà, l'invitation associe ce compte existant ; elle ne crée pas un doublon de personne.

## 4. Règles de sécurité non négociables

- Vérification de l'identité par le fournisseur d'authentification ; aucune authentification simulée en production.
- Les autorisations sont vérifiées côté serveur et dans les politiques RLS, jamais uniquement dans l'interface.
- Les métadonnées de profil modifiables par l'utilisateur ne confèrent aucun rôle.
- Un utilisateur ne peut pas s'ajouter à un club ni augmenter ses permissions lui-même.
- Toutes les requêtes de données sensibles sont limitées au club et/ou à l'équipe autorisés.
- Les données médicales disposent d'un périmètre distinct et plus strict.
- Les invitations sont expirables, révocables, à usage unique et journalisées.
- Les opérations sensibles (changement de rôle, révocation, export, accès médical) sont auditées.
- Aucun secret de service ou clé privilégiée n'est livré au navigateur.
- Le Preview n'utilise jamais les identifiants du projet Supabase de production USMA.

## 5. Modèle conceptuel

- `auth.users` : identité et authentification fournies par le service d'auth.
- `profiles` : profil applicatif associé à l'identité.
- `clubs` : organisations.
- `club_members` : appartenance d'un utilisateur à un club et rôle au niveau du club.
- `teams` : équipes appartenant à un club.
- `team_members` : affectation à une équipe et rôle/droits spécifiques si nécessaire.
- `invitations` : invitations sécurisées, statut, expiration, rôle proposé, club et équipe cible.
- `audit_events` : journal des opérations sensibles, avec accès restreint.

Ce modèle est conceptuel. Il ne signifie pas que ces tables doivent toutes être créées : l'inventaire de la base existante et la cartographie des colonnes/contraintes précèdent toute migration. Les tables existantes doivent être réutilisées si elles satisfont le modèle.

## 6. Tests obligatoires avant ouverture

1. Un coach ne peut pas créer un rôle administrateur en modifiant le navigateur.
2. Un joueur ne peut pas consulter le dossier d'un autre joueur.
3. Un membre du Club A ne peut ni lire ni modifier les données du Club B.
4. Un entraîneur ne peut agir que sur les équipes qui lui sont affectées.
5. Un adjoint ne peut pas modifier les paramètres réservés à l'administrateur.
6. Un membre du staff médical ne peut consulter que les dossiers médicaux autorisés.
7. Une invitation expirée, révoquée ou déjà utilisée est refusée.
8. Une invitation destinée à une autre adresse e-mail est refusée ou nécessite une procédure explicite de transfert.
9. L'association d'un compte existant ne crée pas un doublon.
10. La récupération de mot de passe et la confirmation e-mail fonctionnent sur iPhone et ordinateur.

## 7. État réel du développement

- Cette spécification ne constitue pas une authentification fonctionnelle.
- Aucun compte utilisateur réel n'est créé par la maquette.
- Aucun e-mail d'invitation n'est envoyé.
- Aucun rôle n'est encore appliqué à des données réelles.
- L'intégration attend la mise en place d'un environnement Supabase de staging indépendant, puis l'audit de la structure et des règles existantes.

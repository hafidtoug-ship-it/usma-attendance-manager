# CoachPro 2.0 — Plan de tests et critères d'acceptation

Dernière mise à jour : 16 décembre 2026  
Branche : `coachpro-v2-foundation`

## 1. État actuel du prototype

La page `coachpro-v2/index.html` est un prototype autonome en mode démonstration.
- Les données affichées sont fictives.
- Les interactions locales (navigation, pointage de démonstration, ajout local d'une séance et déplacement des pions tactiques) ne sont pas enregistrées sur un serveur.
- Aucune connexion à Supabase, aucun compte réel et aucune donnée USMA ne sont utilisés.
- Le prototype ne doit pas être présenté comme une application métier prête à l'exploitation.

## 2. Tests manuels du prototype

| ID | Test | Résultat attendu |
|---|---|---|
| UI-01 | Ouvrir le tableau de bord sur iPhone en mode portrait | Aucun débordement horizontal ; navigation accessible en bas |
| UI-02 | Ouvrir chaque rubrique du menu | Le titre et le contenu correspondent à la rubrique |
| UI-03 | Basculer Personnel / Club | L'état de démonstration change clairement sans prétendre changer les droits réels |
| UI-04 | Ouvrir Présences et modifier un statut | Le compteur présent/absent se recalcule correctement en local |
| UI-05 | Marquer tout le groupe présent | Les 17 lignes passent à présent et le compteur affiche 17 |
| UI-06 | Ajouter une séance | La séance apparaît dans la liste locale ; elle disparaît au rechargement |
| UI-07 | Déplacer un pion sur le terrain tactique | Le pion reste dans les limites du terrain et peut être déplacé sur écran tactile |
| UI-08 | Ouvrir Matchs, Médical et Rapports | Les écrans indiquent clairement qu'il s'agit de données fictives |
| UI-09 | Recharger la page | Le prototype revient à son état initial ; aucune persistance serveur n'est suggérée |
| UI-10 | Tester largeur mobile, tablette et ordinateur | Mise en page utilisable sans éléments superposés |

## 3. Tests obligatoires avant toute connexion backend

- Vérifier que l'environnement Preview n'utilise aucune URL ni clé du projet Supabase USMA de production.
- Créer un projet de staging distinct, uniquement après validation de son statut et de ses éventuels coûts.
- Utiliser des données synthétiques, jamais une copie non protégée des dossiers personnels ou médicaux.
- Vérifier les politiques RLS table par table et les accès aux fichiers privés.
- Tester deux clubs distincts : un utilisateur du Club A ne doit ni lire ni modifier les données du Club B.
- Tester chaque rôle : administrateur plateforme, administrateur club, directeur sportif, entraîneur principal, adjoint, personnel médical, joueuse/joueur et lecteur.
- Vérifier qu'une joueuse ou un joueur ne consulte que son propre espace et les données explicitement autorisées.
- Restreindre les dossiers médicaux au personnel habilité ; ne jamais les exposer dans les rapports généraux.
- Vérifier invitation, expiration, usage unique, rattachement au bon club/équipe et révocation d'accès.
- Vérifier les journaux d'audit pour les changements de rôles, accès sensibles et modifications de données.

## 4. Intégrité et migration

- Aucun DROP, TRUNCATE, remplacement global ou suppression de données existantes.
- Toute évolution de schéma doit être additive, versionnée et réversible lorsque c'est possible.
- Avant migration : sauvegarde vérifiée, inventaire des tables, clés, contraintes, politiques, fonctions et objets Storage.
- Comparer les nombres d'enregistrements et les relations avant/après.
- Vérifier les photos, présences, justifications, statistiques, rotations, rapports et suivis médicaux.
- Éviter les doublons par des clés métier et contraintes adaptées, après audit préalable.
- Prévoir une procédure de retour arrière documentée et testée.

## 5. Critères de mise en production

La mise en production est bloquée tant que tous les points suivants ne sont pas validés :
1. Authentification coach et joueuse/joueur testée de bout en bout.
2. Autorisations multi-clubs et multi-équipes testées, y compris les refus d'accès.
3. Présences : création, modification, historique et export validés.
4. Joueurs : fiches, photos et rattachements validés.
5. Entraînements, matchs, statistiques et tableau tactique validés.
6. Données médicales cloisonnées et accès audités.
7. Rapports et exports conformes aux permissions.
8. Tests mobiles iOS/Android et ordinateur réussis.
9. Sauvegarde, restauration et retour arrière testés.
10. Validation explicite du propriétaire avant toute promotion en production.

## 6. Décisions de sécurité

- Les environnements Preview et staging ne doivent jamais pointer vers la base USMA de production.
- Les secrets sont configurés directement dans les paramètres sécurisés des services ; ils ne sont pas copiés dans le code ni partagés dans la conversation.
- Aucun abonnement, restauration de projet inactif ou service payant ne sera activé sans vérification du coût et accord explicite.
- Une démonstration visuelle ne vaut pas preuve de sécurité ni preuve de persistance.

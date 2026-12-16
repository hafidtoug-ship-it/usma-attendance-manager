# CoachPro 2.0 — Inventaire de compatibilité des données

Date de contrôle : 16 décembre 2026  
Projet inspecté en lecture seule : Supabase `USMA` (`zwlatbukmunifussdber`)  
Environnement cible : branche `coachpro-v2-foundation` / Preview  
**Aucune modification SQL, Auth, Storage ou RLS n'a été exécutée.**

## 1. Décision d'architecture

CoachPro 2.0 doit être construit en parallèle. Le schéma USMA existant constitue une source de compatibilité à préserver, pas un schéma à remplacer. Les futures évolutions doivent être additives, documentées et testées dans un projet de staging isolé.

Le projet Supabase `USMA` est actuellement `ACTIVE_HEALTHY`. Le projet séparé `vvvoaqzqjzlzlwrndzai` est `INACTIVE`. Il n'a pas été réactivé : son coût éventuel n'est pas établi.

## 2. Inventaire observé

Les nombres ci-dessous sont des instantanés de la consultation, pas des garanties de comptage permanent.

| Domaine | Tables existantes | Lignes observées |
|---|---|---:|
| Comptes et espaces | profiles, clubs, club_members, platform_admins, coachpro_workspace | 17 au total |
| Équipes et effectifs | teams, team_members, players | 36 au total |
| Présences | sessions, attendance, absence_justifications | 1 387 au total |
| Matchs | matches, match_player_stats, match_rotations | 101 au total |
| Entraînement | training_plans, coach_training_details | 3 |
| Médical et médias | medical_records, team_media_assets, player_media_assets | 12 |
| Développement individuel | player_position_evaluations, player_development_goals, player_development_goal_updates, player_goal_responses | 3 |
| Primes et suivi de connexion | player_monthly_primes, player_login_activity, player_login_events | 88 |

Toutes les tables publiques retournées par l'inventaire avaient RLS activé. **Cela ne prouve pas que les politiques sont correctes** : chaque politique doit encore être examinée par rôle, relation et cas d'accès croisé entre clubs.

## 3. Réutilisation privilégiée — sous réserve d'audit des politiques

| Besoin CoachPro 2.0 | Structures existantes à étudier | Décision provisoire |
|---|---|---|
| Identité | auth.users, profiles | Conserver l'identité Auth ; enrichir le profil seulement si nécessaire |
| Organisations et adhésions | clubs, club_members | Réutiliser le modèle existant après audit des rôles |
| Équipes et membres | teams, team_members | Réutiliser ; vérifier saisons et affectations multi-équipes |
| Fiches joueuses/joueurs | players, player_media_assets | Préserver les identifiants et chemins photo |
| Présences | sessions, attendance, absence_justifications | Préserver l'historique et les statuts existants |
| Entraînements | training_plans, coach_training_details | Étendre de manière additive si les besoins le justifient |
| Matchs et statistiques | matches, match_player_stats, match_rotations | Préserver les données et valider les règles de calcul |
| Santé | medical_records | Cloisonnement strict ; accès uniquement au personnel habilité |
| Primes | player_monthly_primes et champs de prime de players | Ne pas recalculer ni écraser les montants existants sans règles validées |
| Objectifs individuels | player_development_goals, player_development_goal_updates, player_goal_responses | Réutiliser après vérification des droits joueuse/coach |

## 4. Points de sécurité à examiner avant connexion

Le contrôle Supabase a retourné les avertissements suivants :
- Protection contre les mots de passe compromis désactivée.
- 23 fonctions `SECURITY DEFINER` exécutables par le rôle `authenticated`, dont des fonctions liées aux droits club/équipe, présences, dossiers médicaux, statistiques, connexions et gestion de comptes.
- Les avertissements sont des signaux d'audit, pas la preuve automatique d'une faille. Il faut examiner le corps de chaque fonction, son `search_path`, les contrôles `auth.uid()`, ses paramètres, les grants et les usages par les politiques RLS avant toute correction.
- Les fonctions ne doivent pas être toutes basculées mécaniquement en `SECURITY INVOKER` : certaines peuvent avoir un besoin légitime de privilèges contrôlés. La correction doit être spécifique et testée.

Documentation Supabase utile :
- Protection des mots de passe : https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Audit des fonctions SECURITY DEFINER : https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable

## 5. Conditions avant développement Auth connecté

1. Identifier un staging dédié et vérifier son coût/état ; ne pas réactiver automatiquement le projet inactif.
2. Aucun secret de production dans le code, dans les variables publiques ou dans les Preview.
3. Auth coach, création de club et invitations joueuses testées exclusivement avec comptes et données synthétiques.
4. Rôles stockés côté serveur dans des tables contrôlées ou des claims fiables ; ne jamais utiliser les métadonnées utilisateur modifiables pour autoriser l'accès.
5. Tester les scénarios Club A / Club B, entraîneur / adjoint / joueuse / médical / lecture seule.
6. Vérifier les règles Storage et les chemins d'accès aux photos et justificatifs.
7. Corriger les avertissements après examen individuel, puis lancer les contrôles Supabase.
8. N'envisager une migration de production qu'après sauvegarde vérifiée, répétition complète et validation explicite.

## 6. Journal

- Inventaire de tables et colonnes effectué en lecture seule.
- Statuts des deux projets Supabase vérifiés.
- Aucune migration, requête d'écriture, modification RLS, changement Auth ou action de facturation exécutée.

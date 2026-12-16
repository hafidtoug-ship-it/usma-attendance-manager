# CoachPro 2.0 — Revue ciblée des autorisations Supabase

Date : 16 décembre 2026  
Projet : `USMA` — lecture seule  
**Statut : constats à confirmer et corriger dans un environnement de test. Aucune correction n'a été appliquée en production.**

## Synthèse des constats

Cette revue a examiné les définitions des fonctions `SECURITY DEFINER` et les politiques RLS retournées par PostgreSQL. Les points ci-dessous sont des constats techniques précis ; ils ne constituent pas un test d'intrusion complet.

### SEC-01 — Condition tautologique sur les médias d'équipe

Les politiques `team_media_assets_insert_staff` et `team_media_assets_update_staff` contiennent le prédicat :

```sql
EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = team_media_assets.team_id
    AND t.club_id = t.club_id
)
```

La comparaison `t.club_id = t.club_id` est vraie pour toute valeur non NULL de la ligne, et n'assure donc pas la cohérence entre le club du média et celui de l'équipe. Le contrôle de gestion de l'équipe reste présent, mais la vérification d'appartenance au même club est ineffective.

**Action recommandée en staging :** remplacer la condition par une comparaison explicite `t.club_id = team_media_assets.club_id`, puis tester INSERT/UPDATE autorisés et refusés avec deux clubs distincts.

### SEC-02 — Fonction de rattachement des comptes joueuses spécifique à USMA

`link_my_player_profile_by_email()` contient des identifiants fixes de club et d'équipe dans sa recherche de joueuse. Elle vérifie correctement plusieurs éléments visibles dans son corps (session authentifiée, rôle joueur, email confirmé, unicité du résultat, absence de rattachement concurrent), mais son périmètre est codé en dur pour une organisation et une équipe précises.

**Impact produit :** elle ne peut pas servir telle quelle à l'inscription multi-clubs de CoachPro 2.0.

**Action recommandée :** concevoir un rattachement par invitation à usage unique, avec club/équipe explicitement ciblés côté serveur, expiration, révocation et validation d'email. Ne pas remplacer cette fonction en production avant tests de non-régression du parcours USMA.

### SEC-03 — Accès aux dossiers médicaux à clarifier

La politique `medical_records_staff_only` s'appuie sur `can_manage_medical_record(player_id)`. Le corps consulté de cette fonction autorise le platform admin, le club admin et les entraîneurs membres d'une équipe de la joueuse. Aucun rôle distinct de personnel médical n'est présent dans cette condition.

**Impact produit :** cela ne correspond pas au modèle CoachPro 2.0 où les données médicales doivent être limitées aux personnes expressément habilitées. Un entraîneur ne doit pas obtenir automatiquement l'accès médical simplement parce qu'il encadre l'équipe.

**Action recommandée :** définir un rôle médical explicite dans les adhésions du club, puis tester les accès par rôle. Ne pas couper brutalement les accès existants : cartographier d'abord les utilisateurs qui en dépendent et prévoir une transition contrôlée.

### SEC-04 — Politiques de réponses aux objectifs ciblant le rôle PUBLIC

Les politiques `player_goal_responses_insert_own`, `player_goal_responses_select_own_or_staff` et `player_goal_responses_update_own` ciblent `{public}` au lieu de `{authenticated}`. Les prédicats utilisent toutefois `auth.uid()` et une correspondance avec le compte de la joueuse, ce qui empêche normalement une requête anonyme sans identité de satisfaire la condition.

**Action recommandée :** en staging, vérifier le besoin fonctionnel puis cibler explicitement `authenticated` si aucun accès anonyme n'est voulu. Tester anon, joueuse propriétaire et coach autorisé.

### SEC-05 — Rôle de profil initial attribué automatiquement

Le déclencheur `handle_new_user_profile()` crée le profil avec `role = 'player'` pour tout nouvel utilisateur. Le champ de nom provient de `raw_user_meta_data`, ce qui convient à l'affichage, mais les métadonnées modifiables par l'utilisateur ne doivent jamais servir à décider des autorisations.

**Impact produit :** l'inscription coach doit être complétée par un flux serveur contrôlé qui valide le rôle et l'adhésion ; le client ne doit pas pouvoir s'auto-attribuer un rôle privilégié.

**Action recommandée :** séparer identité, profil d'affichage et rôles/adhésions vérifiés côté serveur. Conserver le comportement actuel tant que le parcours USMA existant n'a pas été testé.

### SEC-06 — Fonctions SECURITY DEFINER exposées

Le contrôle Supabase signale 23 fonctions `SECURITY DEFINER` exécutables par `authenticated`. La revue a observé des contrôles explicites `auth.uid()` et des vérifications d'appartenance dans plusieurs fonctions, ainsi que des fonctions de lecture/gestion sensibles.

**Action recommandée :** ne pas retirer les privilèges en bloc. Pour chaque fonction : documenter ses appelants, vérifier les paramètres contrôlables, l'identité de l'appelant, le `search_path`, les droits EXECUTE, les effets de bord et le comportement sous RLS. Conserver SECURITY DEFINER uniquement lorsqu'un besoin de privilèges est démontré et compensé par des contrôles stricts.

## Plan de validation requis

1. Créer un environnement de staging isolé, sans connexion à la base USMA de production.
2. Générer deux clubs fictifs et des comptes de test pour chaque rôle.
3. Tester les cas autorisés et interdits, y compris les identifiants d'un autre club.
4. Vérifier le cloisonnement médical, des photos, des présences, des justifications et des objectifs.
5. Vérifier les parcours d'inscription et de liaison de compte existants avec comptes de test.
6. Corriger les politiques/fonctions uniquement en staging, puis exécuter les contrôles de sécurité Supabase et les tests de non-régression.
7. Préparer une migration additive versionnée et un retour arrière avant toute demande de déploiement en production.

## Décision

Aucune modification de production n'est justifiée par une simple alerte de linter. Les constats SEC-01 à SEC-06 doivent être transformés en tests reproductibles, puis corrigés dans un environnement isolé avant toute décision de migration.

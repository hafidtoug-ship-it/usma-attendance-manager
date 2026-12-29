# Centre médical et rééducation

## Affecter le professionnel
1. Le kinésithérapeute crée **son propre compte CoachPro**, confirme son adresse e-mail et ne choisit aucun rôle de coach/joueur.
2. Un coach autorisé (ou administrateur autorisé) ouvre Suivi médical, saisit l'adresse exacte et confirme l'affectation. Le serveur vérifie le compte indépendant et l'équipe, et refuse les comptes déjà liés à un autre rôle ou une autre équipe.
3. À sa prochaine connexion, le professionnel accède exclusivement à son espace médical. Retirer l'accès depuis la même page préserve tout le journal et révoque les requêtes serveur. Les écrans ouverts sont aussi recontrôlés périodiquement et au retour de l'application au premier plan.

## Flux métier
- Coach : tableau de disponibilité, restrictions sportives, signalements au kiné, consultation de l'état de ses signalements. Les restrictions doivent être non cliniques.
- Kiné : ouvrir un dossier par épisode, reprendre les dossiers historiques, noter bilan/circonstances/soins/objectifs, journal chronologique horodaté des interventions, douleur déclarée (facultative), mesures, réponse, prochain contrôle, état et échéance du certificat. Les dossiers fermés ne sont pas réécrits : rectificatifs au journal.
- Disponibilité : indisponible, travail adapté, entraînement collectif sans validation du match, retour complet validé. Pas de retour automatique à une date estimée. Pour le retour complet, le professionnel doit documenter la décision de reprise et confirmer qu'il détient l'autorisation professionnelle requise, avec état de certificat valide ou déclaré non requis. Les autres dossiers encore ouverts continuent de bloquer la disponibilité.
- Joueuse : statut et restrictions sportives de sa propre fiche uniquement.
- Les marqueurs non cliniques de l'ancienne table alimentent les modules sportifs existants. Seul le RPC médical peut modifier les dossiers ; l'ancienne saisie directe du coach est retirée.

## Confidentialité et limites
Les dossiers, actes, affectations et audits sont dans un schéma non exposé, sans droits directs des clients. Les RPC contrôlent le compte, le club, l'équipe et l'appartenance de la joueuse. Les cinq dossiers historiques ne sont pas réécrits par la migration ; ils peuvent être repris individuellement. Le nouvel espace est en ligne exclusivement, pas d'informations cliniques en cache local. Les sauvegardes générales futures contiennent uniquement les marqueurs sportifs ; les archives antérieures demeurent inchangées. Une sauvegarde/restauration clinique indépendante, l'ajout sécurisé de fichiers de certificats et la messagerie/notifications de santé sont des évolutions séparées : les références et dates de certificat sont actuellement saisissables, pas les fichiers. Le module ne diagnostique pas, ne propose pas d'actes de soins, ne délivre pas de certificat ou d'autorisation et ne remplace pas le professionnel compétent. Il ne constitue pas une certification réglementaire de dossier médical.

## Tests
`node --test tests/medical/*.test.cjs tests/backup/*.test.cjs tests/tactical/*.test.cjs`
Tests SQL dans une transaction annulée : compte synthétique affecté, isolation par équipe, interdiction d'écriture coach et d'accès aux notes, journal, dépôt/lecture de fichier confidentiel, refus des formats incorrects, conflit de version, contrôle de retour au jeu, joueuse lecture seule, revocation immédiate, régression sauvegarde. Aucune affectation réelle ni donnée de test persistante.

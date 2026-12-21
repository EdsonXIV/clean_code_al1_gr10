# Revue de code - back

Back-end de l'app de revue de code. 

Six endpoints HTTP qui respectent la doc Swagger.

## Prérequis

- Node.js 20 ou plus
- npm

## Installation

```
npm install
```

## Démarrage

```
npm start
```

Le serveur écoute sur `http://localhost:8080`. Pour utiliser un autre port il vous faut :

```
PORT=3000 npm start
```

## Tests

```
npm test
```

Couverture de test :

```
npm run test:coverage
```

Vérification des types :

```
npm run typecheck
```

## Architecture

Architecture hexagonale, trois layers qui ne dépendent que vers l'intérieur

- `src/domain/` — métier pur. Agrégats et value objects, catalogue de métriques, ports 
- `src/application/` = cas d'usage
- `src/infrastructure/` = adapters, repositories en mémoire, routes Express, mapping json, error handling, jeu de données
- `src/main.ts` 

Un fichier de test par fichier de code sous `tests/`. Helpers dans `tests/support/`

## Schémas

sur Myges

## Choix de conception

| Choix | Justification |
|---|---|
| La session est enregistrée avec ses fiches proposées et revues | vérifier directement qu'une fiche a été proposée et empêcher une double revue |
| Une nouvelle fiche est incluse dans la prochaine session | on veut vérifier un module dès qu'on décide de le surveiller, donc la fiche fera partie de la session du jour si pas encore faite sinon celle de demain |
| La revue se rattache à la dernière session démarrée | le champ `date` du contrat permet de simuler des jours pour les tests du prof; la date de revue suit cette session. Cela permet donc de commencer des revues à n'importe quelle date (ça peut avoir commme comportement de "décaler" les délais de certaines fiches) Dans une vraie app de prod on aurait plutôt fait en sorte de forcer la date du jour et pas accepter ce champs |
| Métriques en catalogue, comparaisons et transitions de niveau en tables | ajouter un cas = ajouter une entrée, sans modifier la logique (open/close) |
| La règle de niveau vit dans la fiche | la fiche protège ses règles |
| Value objects pour le module, le seuil, la mesure, le niveau, les tags, l'écart, l'évaluation et les dates | valeurs toujours valides, règles regroupées au même endroit |
| Port `Clock` | simuler la date dans les tests (inversion des dépendances) |
| Ports `CurrentUser` et `ReviewReminderNotifier` avec faux adapters | anticiper l'authentification et les notifications sans les implémenter |
| Repositories en mémoire | parce que autorisé par le sujet lol; un adapter SQL pourrait être ajouté plus tard |


## Règles de gestion de certains edges cases 

1. Fiche à revoir un jour donné : jamais revue → oui ; `STABILIZED` → jamais ; sinon oui si `jour ≥ dernière revue + délai du niveau`.
2. Session de référence d'une revue : la dernière session démarrée par l'utilisateur, quelle que soit sa date. Le champ `date` de `POST /review-sessions` sert à simuler des jours.
3. Date de revue enregistrée sur la fiche : la date de cette session de référence, pas la date réelle.
4. Revue sans aucune session démarrée : 400.
5. Revue d'une fiche absente de la session de référence : 400.
6. Deuxième revue d'une même fiche dans une session : 400.
7. Deux sessions pour la même date : 409 pour la seconde.
8. Session sans fiche à revoir : créée quand même, 201 avec `cards: []`.
9. `POST /review-sessions` sans corps ou sans `date` : date du jour donnée par l'horloge.
10. Fiche créée après le démarrage d'une session : absente de cette session, proposée à la suivante.
11. Fiche non revue pendant sa session : rien ne change pour elle, elle reste à revoir.
12. `POST /cards/{id}/evaluation` : sur toute fiche existante, sans vérifier la session, sans rien enregistrer.
13. Revue d'une fiche `STABILIZED` : 400 (garde-fou du domaine).
14. `waived` : `true` seulement si `forceConformity` vaut `true` et que la mesure n'est pas conforme.
15. `GET /cards` et fiches stabilisées : listées avec `level: "STABILIZED"`.
16. Ordre de `GET /cards` et de `cards` d'une session : ordre de création des fiches.
17. Tags : facultatifs, `[]` par défaut ; chaque tag est rogné, les tags vides et les doublons sont retirés (côté fiche et côté filtre) ; filtre par égalité exacte, sensible à la casse.
18. Module : rogné ; vide après rognage → 400.
19. Dates : jour calendaire sans heure (`YYYY-MM-DD`) partout ; une date mal formée ou inexistante (ex. `2026-02-30`) → 400.
20. Comparaison à 20 % : `écart ≤ 0.2 + 1e-9` pour absorber les erreurs d'arrondi.
21. Corps de requête invalide : 400 (JSON illisible ; champ obligatoire absent ; `threshold` ou `measuredValue` qui n'est pas un nombre fini ; `metric` absent ou inconnu ; `tags` qui n'est pas un tableau de textes ; `forceConformity` présent mais non booléen ; `date` présente mais non texte).
22. `cardId` inconnu, d'un autre utilisateur ou qui n'est pas un UUID : 404.
23. Utilisateur courant : toujours le même, UUID fixe `00000000-0000-4000-8000-000000000001` ; toutes les fiches lui appartiennent.
24. Notification de rappel : port défini, faux adapter

## Bonus 1 

L'échéance d'une fiche se calcule à partir de **sa dernière revue**, pas d'un calendrier fixe. Une fiche qui passe au niveau 3 lors d'une revue le 2026-12-20 n'est plus proposée avant le 2026-12-23, quelle que soit la cadence des sessions. Une fiche jamais revue est toujours proposée

## Comment ajouter une métrique

Ajouter une entrée au tableau `METRIC_CATALOG` dans `src/domain/metric/metricCatalog.ts` avec son `code`, son `label`, son `unit` et son `comparison` (`AT_LEAST` ou `AT_MOST`). Aucun autre fichier ne change : la validation des requêtes et le calcul de conformité passent par le catalogue, et les transitions de niveau ne dépendent pas de la métrique.


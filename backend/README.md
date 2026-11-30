# Backend HERY

API REST NestJS + PostgreSQL pour le prototype mobile. L'API utilise directement le schéma SQL du dépôt avec le client `pg`.

## Prérequis

- Node.js 20 ou plus récent
- PostgreSQL démarré, avec la base `Eric`
- Le schéma de `../database/schema.sql` appliqué

Si le schéma a été créé avant l'ajout du mot de passe, applique une fois la migration :

```bash
psql -d Eric -f ../database/migrations/001_add_account_password_hash.sql
```

Les anciens comptes n'ont pas de mot de passe enregistré. Ils doivent créer un nouveau compte avec un autre numéro ou être réinitialisés par l'administrateur de la base.

## Démarrer en local

Depuis le dossier `backend` :

```bash
npm install
cp .env.example .env
```

Modifie `.env` : indique le bon mot de passe PostgreSQL dans `DATABASE_URL` et remplace `JWT_SECRET` par une longue valeur aléatoire. Ensuite :

```bash
npm run start:dev
```

L'API écoute sur `http://localhost:3000/api`. Vérifie qu'elle répond sur `http://localhost:3000/api/health`.

## Routes disponibles

| Méthode | Route | Accès | Fonction |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | public | Créer un compte, un ménage et sa personne responsable |
| `POST` | `/api/auth/login` | public | Se connecter et obtenir un jeton Bearer |
| `GET` | `/api/health` | public | Vérifier que l'API répond |
| `GET` | `/api/households/me` | connecté | Voir son ménage et ses personnes |
| `GET` | `/api/contributions` | connecté | Voir les cotisations et paiements confirmés de son ménage |
| `POST` | `/api/contributions` | admin | Créer une cotisation pour un ménage |
| `POST` | `/api/claims` | connecté | Soumettre une demande d'aide |
| `GET` | `/api/claims` | connecté | Voir les demandes et leur historique pour son ménage |
| `POST` | `/api/claims/:id/review` | relais du comité ou admin | Changer le statut et ajouter une note à l'historique |
| `POST` | `/api/payments/contributions/:id` | connecté | Créer une intention de paiement en mode manuel |

Après connexion, envoie le jeton dans l'en-tête `Authorization: Bearer <accessToken>`.

Exemple d'inscription :

```json
{
  "nom": "Soa Rakoto",
  "telephone": "+261341234567",
  "password": "un-mot-de-passe-solide",
  "localite": "Antsirabe"
}
```

Pour créer les premiers comités, membres de comité ou comptes administrateurs, ajoute-les dans PostgreSQL. Un comité doit avoir la même `localite` que le ménage afin que les demandes lui soient affectées automatiquement.

## Limites du prototype

- Le paiement est en mode manuel : aucune transaction mobile money réelle n'est envoyée. L'intégration Vanilla Pay doit être ajoutée côté serveur après confirmation de ses identifiants, endpoints et règles de webhook.
- Les comptes, rôles et comités initiaux se gèrent dans la base. L'inscription publique crée uniquement un rôle `ADHERENT`.
- Configure `CORS_ORIGINS` avec l'adresse de développement du téléphone ou de l'émulateur. Ne publie pas le serveur avec le secret d'exemple.

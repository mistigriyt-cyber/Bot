# 🤖 Bot Discord complet

Bot Discord (discord.js v14 + SQLite) avec **préfixe personnalisable par serveur**, **système de niveaux avec boosts d'XP par rôle**, modération, bienvenue / au revoir, logs et autorole. Aucune clé payante : tout est auto-hébergé.

## Fonctionnalités

| Catégorie | Commandes |
|---|---|
| ⚙️ Configuration | `prefix`, `config`, `welcome`, `leave`, `autorole`, `logs`, `xpconfig` |
| 📈 Niveaux | `rank`, `leaderboard`, `boost`, `reward`, `setxp`, `noxp` |
| 🛡️ Modération | `kick`, `ban`, `unban`, `timeout`/`mute`, `untimeout`, `warn`, `warnings`, `clearwarns`, `clear`, `slowmode`, `lock`, `unlock` |
| 🧰 Utilitaires | `help`, `ping`, `avatar`, `userinfo`, `serverinfo` |

Le bot répond aussi à sa **mention** (`@Bot` seul = rappel du préfixe).

## Installation

1. **Crée l'application** sur le [portail développeur Discord](https://discord.com/developers/applications) → *Bot* → copie le token.
2. Dans *Bot → Privileged Gateway Intents*, active **Server Members Intent** et **Message Content Intent**.
3. Invite le bot (*OAuth2 → URL Generator* : scopes `bot`, permission `Administrator` ou au minimum : gérer les rôles, expulser, bannir, modérer les membres, gérer les messages, gérer les salons).
   **Important :** place le rôle du bot *au-dessus* des rôles qu'il doit attribuer (récompenses, autorole).
4. Sur ta machine / ton serveur (Node.js ≥ 18) :

```bash
git clone https://github.com/mistigriyt-cyber/bot.git
cd bot
npm install
cp .env.example .env     # puis colle ton token dans .env
npm start
```

## Préfixe personnalisable

```
!prefix            → affiche le préfixe actuel
!prefix ?          → change le préfixe (permission « Gérer le serveur »)
```
Le préfixe par défaut se règle dans `.env` (`DEFAULT_PREFIX`).

## Système de niveaux

- Gain d'XP aléatoire par message (défaut 15–25, délai de 60 s) — tout est réglable avec `xpconfig`.
- Formule MEE6 : `5·n² + 50·n + 100` XP pour passer du niveau *n* à *n+1*.
- **Boosts par rôle** : le membre bénéficie du **plus haut multiplicateur** parmi ses rôles.

```
!boost add @VIP 2          → les VIP gagnent x2
!boost add @Booster 1.5    → les boosters du serveur gagnent x1.5
!boost remove @VIP
!boost list
```

- **Rôles-récompenses** : `!reward add 10 @Actif`, `!reward remove 10`, `!reward list`
  (`!xpconfig stack on|off` : cumuler les rôles ou ne garder que le plus haut).
- **Annonces** : `!xpconfig channel #niveaux|here|off` et `!xpconfig message GG {user}, niveau {level} !`
- **Admin** : `!setxp add|remove|set|level|reset @membre <valeur>`, `!noxp add #salon`.

## Messages personnalisables

Variables disponibles : `{user}` (mention), `{username}`, `{server}`, `{count}`, `{level}`.

```
!welcome channel #bienvenue
!welcome message Bienvenue {user} sur {server} ! Tu es le membre n°{count}
!welcome test
```

## Structure

```
src/
├── index.js            # démarrage + chargement automatique
├── database.js         # SQLite (better-sqlite3) → data/bot.db
├── events/             # messageCreate (XP + commandes), arrivées, départs…
├── commands/           # une commande = un fichier, classé par catégorie
└── utils/              # helpers, calcul des niveaux
```

**Ajouter une commande** : crée `src/commands/<catégorie>/macommande.js` exportant `{ name, aliases, description, usage, permissions, execute(message, args, client, settings) }` — elle est chargée automatiquement.

## Dépannage

Si le bot plante au démarrage, l'erreur est affichée dans la console **et** enregistrée dans `crash.log` (le processus reste actif pour que la console ne se ferme pas).

| Erreur | Solution |
|---|---|
| `Used disallowed intents` | Active *Server Members Intent* et *Message Content Intent* dans le portail développeur Discord |
| `DISCORD_TOKEN manquant` / token invalide | Ajoute la variable `DISCORD_TOKEN` chez ton hébergeur (ou dans `.env`) et régénère le token si besoin |
| `Cannot find module …` | Lance `npm install` (ou active l'installation automatique chez l'hébergeur) |
| `Impossible d'ouvrir la base SQLite` | Choisis **Node 22 ou plus** chez ton hébergeur : le bot utilise alors le SQLite intégré, sans compilation |

## Hébergement

**Node 22 ou plus recommandé** : `better-sqlite3` (optionnel) n'est alors plus nécessaire, le bot utilise `node:sqlite` intégré.

Toute machine avec Node.js ≥ 18 convient (VPS, Raspberry Pi, Railway, Fly.io…). Conserve le dossier `data/` (la base SQLite) entre les redémarrages. Avec `pm2` : `pm2 start src/index.js --name bot`.

## Licence

MIT

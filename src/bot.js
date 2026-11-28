require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');

const { fatal } = require('./crashlog');

if (!process.env.DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN manquant : ajoute la variable DISCORD_TOKEN sur ton hébergeur (ou dans un fichier .env).');
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,     // à activer dans le portail développeur
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,   // à activer dans le portail développeur
  ],
  partials: [Partials.Message, Partials.Channel],
});

client.commands = new Collection();
client.aliases = new Collection();
client.cooldowns = new Collection();

// Chargement des commandes : src/commands/<catégorie>/<commande>.js
const commandsDir = path.join(__dirname, 'commands');
for (const category of fs.readdirSync(commandsDir)) {
  const dir = path.join(commandsDir, category);
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const command = require(path.join(dir, file));
    command.category = category;
    client.commands.set(command.name, command);
    for (const alias of command.aliases ?? []) client.aliases.set(alias, command.name);
  }
}

// Chargement des événements
const eventsDir = path.join(__dirname, 'events');
for (const file of fs.readdirSync(eventsDir).filter((f) => f.endsWith('.js'))) {
  const event = require(path.join(eventsDir, file));
  const run = (...args) =>
    Promise.resolve(event.execute(client, ...args)).catch((e) => console.error(`[${event.name}]`, e));
  event.once ? client.once(event.name, run) : client.on(event.name, run);
}

client.login(process.env.DISCORD_TOKEN).catch((e) => {
  const hint = /disallowed intents/i.test(e.message)
    ? ' → Active "Server Members Intent" et "Message Content Intent" dans le portail développeur Discord (onglet Bot).'
    : /invalid token|TokenInvalid/i.test(e.message + e.code)
      ? ' → Le token est invalide : régénère-le dans le portail développeur.'
      : '';
  fatal(`Connexion à Discord impossible${hint}`, e);
});

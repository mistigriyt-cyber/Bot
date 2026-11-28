require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');

if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN manquant : copie .env.example en .env et remplis-le.');
  process.exit(1);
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

process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e));

client.login(process.env.DISCORD_TOKEN);

import {
  Client,
  GatewayIntentBits,
  Collection,
  Events,
  REST,
  Routes,
  type ChatInputCommandInteraction,
  type SlashCommandOptionsOnlyBuilder,
  type SlashCommandBuilder,
} from "discord.js";
import { handleVoiceJoin } from "./voice";
import { logger } from "../lib/logger";

import * as ping from "./commands/ping";
import * as hello from "./commands/hello";
import * as say from "./commands/say";
import * as roll from "./commands/roll";
import * as userinfo from "./commands/userinfo";
import * as serverinfo from "./commands/serverinfo";
import * as help from "./commands/help";
import * as announce from "./commands/announce";

type Command = {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
};

const commandModules: Command[] = [ping, hello, say, roll, userinfo, serverinfo, help, announce];

const commands = new Collection<string, Command>();
for (const mod of commandModules) {
  commands.set(mod.data.name, mod);
}

async function registerCommands(token: string, clientId: string) {
  const rest = new REST().setToken(token);
  const body = commandModules.map((m) => m.data.toJSON());
  logger.info({ count: body.length }, "Registering slash commands globally");
  await rest.put(Routes.applicationCommands(clientId), { body });
  logger.info("Slash commands registered successfully");
}

export async function startBot() {
  const token = process.env["DISCORD_BOT_TOKEN"];
  if (!token) {
    throw new Error("DISCORD_BOT_TOKEN environment variable is required");
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildVoiceStates,
    ],
  });

  client.once(Events.ClientReady, async (readyClient) => {
    logger.info({ tag: readyClient.user.tag }, "mybot is online");
    try {
      await registerCommands(token, readyClient.user.id);
    } catch (err) {
      logger.error({ err }, "Failed to register commands");
    }
  });

  client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
    await handleVoiceJoin(oldState, newState).catch((err) => {
      logger.error({ err }, "Voice state handler error");
    });
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = commands.get(interaction.commandName);
    if (!command) {
      logger.warn({ name: interaction.commandName }, "Unknown command");
      await interaction.reply({ content: "Unknown command.", ephemeral: true });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (err) {
      logger.error({ err, command: interaction.commandName }, "Command execution failed");
      const msg = { content: "Something went wrong running that command.", ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(msg);
      } else {
        await interaction.reply(msg);
      }
    }
  });

  await client.login(token);
}

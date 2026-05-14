import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("List all available commands");

export async function execute(interaction: ChatInputCommandInteraction) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("mybot — Commands")
    .setDescription("Here are all the available slash commands:")
    .addFields(
      { name: "/ping", value: "Check if the bot is alive and see latency" },
      { name: "/hello", value: "Get a greeting from mybot" },
      { name: "/say <message>", value: "Make the bot repeat a message" },
      { name: "/roll [sides]", value: "Roll a die (default: d6, max: d1000)" },
      { name: "/userinfo [user]", value: "Get info about a user" },
      { name: "/serverinfo", value: "Get info about this server" },
      { name: "/help", value: "Show this help message" },
      { name: "/announce <message> [channel] [language]", value: "Make the bot speak a message in a voice channel (Admins only)" },
    )
    .setFooter({ text: "mybot" })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}

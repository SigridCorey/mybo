import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("hello")
  .setDescription("Get a greeting from mybot");

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.reply(`Hello, ${interaction.user.displayName}! 👋 I'm mybot.`);
}

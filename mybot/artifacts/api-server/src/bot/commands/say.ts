import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("say")
  .setDescription("Make the bot say something")
  .addStringOption((option) =>
    option
      .setName("message")
      .setDescription("The message to say")
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const message = interaction.options.getString("message", true);
  await interaction.reply(message);
}

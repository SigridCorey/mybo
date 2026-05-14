import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("userinfo")
  .setDescription("Get info about a user")
  .addUserOption((option) =>
    option
      .setName("user")
      .setDescription("The user to look up (defaults to yourself)")
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getUser("user") ?? interaction.user;
  const member = interaction.guild?.members.cache.get(target.id);

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(target.displayName)
    .setThumbnail(target.displayAvatarURL())
    .addFields(
      { name: "Username", value: target.username, inline: true },
      { name: "ID", value: target.id, inline: true },
      {
        name: "Account Created",
        value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`,
        inline: true,
      },
      ...(member?.joinedTimestamp
        ? [
            {
              name: "Joined Server",
              value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`,
              inline: true,
            },
          ]
        : [])
    )
    .setFooter({ text: "mybot" })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}

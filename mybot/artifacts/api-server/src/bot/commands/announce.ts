import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  ChannelType,
} from "discord.js";
import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  entersState,
  VoiceConnectionStatus,
} from "@discordjs/voice";
import { unlink } from "node:fs/promises";
import { logger } from "../../lib/logger";
import { generateTTS } from "../tts";

export const data = new SlashCommandBuilder()
  .setName("announce")
  .setDescription("Make the bot speak a message in a voice channel")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option
      .setName("message")
      .setDescription("The message to announce")
      .setRequired(true)
      .setMaxLength(300)
  )
  .addChannelOption((option) =>
    option
      .setName("channel")
      .setDescription("Voice channel to announce in (defaults to your current channel)")
      .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
  )
  .addStringOption((option) =>
    option
      .setName("language")
      .setDescription("Language for the announcement (default: Spanish)")
      .addChoices(
        { name: "Spanish (es)", value: "es" },
        { name: "English (en)", value: "en" },
        { name: "French (fr)", value: "fr" },
        { name: "Portuguese (pt)", value: "pt" },
        { name: "German (de)", value: "de" },
      )
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: 64 });

  const message = interaction.options.getString("message", true);
  const lang = interaction.options.getString("language") ?? "es";

  const targetChannel =
    interaction.options.getChannel("channel") ??
    interaction.guild?.members.cache.get(interaction.user.id)?.voice.channel;

  if (!targetChannel || !("id" in targetChannel)) {
    await interaction.editReply(
      "You need to be in a voice channel, or specify one with the `channel` option."
    );
    return;
  }

  let filePath: string | null = null;

  try {
    filePath = await generateTTS(message, lang);

    const connection = joinVoiceChannel({
      channelId: targetChannel.id,
      guildId: interaction.guildId!,
      adapterCreator: interaction.guild!.voiceAdapterCreator,
    });

    connection.on("error", (err) => {
      logger.error({ err }, "Voice connection error in announce");
      connection.destroy();
    });

    await entersState(connection, VoiceConnectionStatus.Ready, 8_000);

    const player = createAudioPlayer();
    const resource = createAudioResource(filePath);
    player.play(resource);
    connection.subscribe(player);

    logger.info(
      { channel: targetChannel.id, lang, user: interaction.user.username },
      "Announce command used"
    );

    await new Promise<void>((resolve, reject) => {
      player.on(AudioPlayerStatus.Idle, () => resolve());
      player.on("error", reject);
      setTimeout(() => resolve(), 30_000);
    });

    connection.destroy();

    await interaction.editReply(`✅ Announced in <#${targetChannel.id}>`);
  } catch (err) {
    logger.error({ err }, "Announce command failed");
    await interaction.editReply("Something went wrong while announcing. Please try again.");
  } finally {
    if (filePath) await unlink(filePath).catch(() => {});
  }
}

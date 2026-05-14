import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  entersState,
  VoiceConnectionStatus,
} from "@discordjs/voice";
import { VoiceState } from "discord.js";
import { unlink } from "node:fs/promises";
import { logger } from "../lib/logger";
import { generateTTS } from "./tts";

export async function handleVoiceJoin(oldState: VoiceState, newState: VoiceState) {
  const joinedChannel = !oldState.channel && newState.channel;
  if (!joinedChannel) return;

  const member = newState.member;
  if (!member || member.user.bot) return;

  const channel = newState.channel!;
  const memberName = member.displayName;
  const text = `Atención, ${memberName} ha entrado a la llamada.`;

  let filePath: string | null = null;

  try {
    filePath = await generateTTS(text, "es");

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
    });

    connection.on("error", (err) => {
      logger.error({ err }, "Voice connection error");
      connection.destroy();
    });

    await entersState(connection, VoiceConnectionStatus.Ready, 8_000);

    const player = createAudioPlayer();
    const resource = createAudioResource(filePath);

    player.play(resource);
    connection.subscribe(player);

    logger.info({ member: memberName, channel: channel.name }, "Announcing voice join");

    await new Promise<void>((resolve, reject) => {
      player.on(AudioPlayerStatus.Idle, () => resolve());
      player.on("error", reject);
      setTimeout(() => resolve(), 15_000);
    });

    connection.destroy();
  } catch (err) {
    logger.error({ err, member: memberName }, "Failed to announce voice join");
  } finally {
    if (filePath) {
      await unlink(filePath).catch(() => {});
    }
  }
}

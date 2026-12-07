require('dotenv').config();
const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType,
} = require('discord.js');
const {
  joinVoiceChannel,
  getVoiceConnection,
  VoiceConnectionStatus,
  entersState,
} = require('@discordjs/voice');

const PREFIX = '+';
const DATA_FILE = path.join(__dirname, 'data.json');
const HEALTH_CHECK_MS = 20 * 1000; // check every 20 seconds

// ---------- Saved channels (para mag rejoin after restart) ----------
let saved = {}; // { guildId: voiceChannelId }
try {
  saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch {
  saved = {};
}
const save = () => fs.writeFileSync(DATA_FILE, JSON.stringify(saved, null, 2));

// ---------- Client ----------
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, // i-enable sa Developer Portal
  ],
});

// ---------- Voice logic ----------
const busy = new Set(); // iwas double-join

async function connectToVoice(guildId, channelId) {
  if (busy.has(guildId)) return;
  busy.add(guildId);

  try {
    const guild = client.guilds.cache.get(guildId);
    if (!guild) return;

    const old = getVoiceConnection(guildId);
    if (old) old.destroy();

    const connection = joinVoiceChannel({
      channelId,
      guildId,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true,
    });

    connection.on('error', (err) => console.error(`[${guildId}] Voice error:`, err.message));

    // Kapag nadisconnect: subukan muna mag-recover, kung hindi, i-destroy
    // (yung health check na ang bahala mag rejoin)
    connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
          entersState(connection, VoiceConnectionStatus.Connecting, 5_000),
        ]);
      } catch {
        if (connection.state.status !== VoiceConnectionStatus.Destroyed) {
          connection.destroy();
        }
      }
    });

    try {
      await entersState(connection, VoiceConnectionStatus.Ready, 30_000);
      console.log(`[${guildId}] ✅ Connected sa voice channel ${channelId}`);
    } catch {
      console.warn(`[${guildId}] ⚠️ Hindi naka-ready sa 30s, ire-retry ng health check`);
      if (connection.state.status !== VoiceConnectionStatus.Destroyed) connection.destroy();
    }
  } catch (err) {
    console.error(`[${guildId}] connect error:`, err);
  } finally {
    busy.delete(guildId);
  }
}

// Health check: tinitiyak na laging naka-connect
setInterval(() => {
  for (const [guildId, channelId] of Object.entries(saved)) {
    const guild = client.guilds.cache.get(guildId);
    if (!guild) continue;

    const conn = getVoiceConnection(guildId);
    const botChannel = guild.members.me?.voice?.channelId;

    const dead =
      !conn ||
      conn.state.status === VoiceConnectionStatus.Destroyed ||
      botChannel !== channelId;

    if (dead) {
      console.log(`[${guildId}] 🔄 Rejoining...`);
      connectToVoice(guildId, channelId);
    }
  }
}, HEALTH_CHECK_MS);

// ---------- Events ----------
client.once('clientReady', () => {
  console.log(`🤖 Online bilang ${client.user.tag}`);
  client.user.setActivity(`${PREFIX}help | 24/7 VC`);
  for (const [guildId, channelId] of Object.entries(saved)) {
    connectToVoice(guildId, channelId);
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const cmd = args.shift().toLowerCase();

  const canManage = message.member.permissions.has(PermissionsBitField.Flags.ManageChannels);

  if (cmd === 'join') {
    if (!canManage) return message.reply('❌ Kailangan mo ng **Manage Channels** permission.');

    let channel = message.member.voice.channel;
    if (args[0]) channel = message.guild.channels.cache.get(args[0]) ?? channel;

    if (!channel || ![ChannelType.GuildVoice, ChannelType.GuildStageVoice].includes(channel.type)) {
      return message.reply('❌ Sumali ka muna sa voice channel, o ilagay ang ID: `' + PREFIX + 'join <channelId>`');
    }

    saved[message.guild.id] = channel.id;
    save();
    await connectToVoice(message.guild.id, channel.id);
    return message.reply(`✅ Naka-24/7 na ako sa **${channel.name}**`);
  }

  if (cmd === 'leave') {
    if (!canManage) return message.reply('❌ Kailangan mo ng **Manage Channels** permission.');
    delete saved[message.guild.id];
    save();
    getVoiceConnection(message.guild.id)?.destroy();
    return message.reply('👋 Umalis na ako sa voice channel.');
  }

  if (cmd === 'ping') {
    return message.reply(`🏓 ${client.ws.ping}ms`);
  }

  if (cmd === 'help') {
    return message.reply(
      [
        `**Commands** (prefix: \`${PREFIX}\`)`,
        `\`${PREFIX}join\` – pumasok sa VC mo at mag-stay 24/7`,
        `\`${PREFIX}join <channelId>\` – pumasok sa specific VC`,
        `\`${PREFIX}leave\` – umalis at itigil ang 24/7`,
        `\`${PREFIX}ping\` – check latency`,
      ].join('\n')
    );
  }
});

// ---------- Para hindi mag-crash ----------
process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e));
process.on('uncaughtException', (e) => console.error('uncaughtException:', e));

client.login(process.env.TOKEN);

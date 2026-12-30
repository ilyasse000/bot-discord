import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import { executeCommand } from './commands.js';

const token = process.env.DISCORD_TOKEN;
if (!token) {
  throw new Error('DISCORD_TOKEN is required. Copy .env.example to .env and add your bot token.');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) {
    return;
  }

  try {
    await executeCommand(interaction);
  } catch (error) {
    console.error(`Command ${interaction.commandName} failed:`, error);
    const response = {
      content: 'حدث خطأ أثناء تنفيذ الأمر.',
      ephemeral: true,
      allowedMentions: { parse: [] }
    };

    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(response);
      } else {
        await interaction.reply(response);
      }
    } catch (replyError) {
      console.error('Failed to send the error response:', replyError);
    }
  }
});

client.login(token);

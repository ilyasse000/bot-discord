import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';

export const commands = [
  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption(option => option
      .setName('user')
      .setDescription('Member to ban')
      .setRequired(true))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the ban'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption(option => option
      .setName('user')
      .setDescription('Member to kick')
      .setRequired(true))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member for a number of minutes')
    .addUserOption(option => option
      .setName('user')
      .setDescription('Member to timeout')
      .setRequired(true))
    .addIntegerOption(option => option
      .setName('duration')
      .setDescription('Duration in minutes')
      .setMinValue(1)
      .setMaxValue(10080)
      .setRequired(true))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the timeout'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete recent messages from this channel')
    .addIntegerOption(option => option
      .setName('amount')
      .setDescription('Number of messages to delete')
      .setMinValue(2)
      .setMaxValue(100)
      .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
];

function send(interaction, content, ephemeral = false) {
  return interaction.reply({
    content,
    ephemeral,
    allowedMentions: { parse: [] }
  });
}

function replyError(interaction, content) {
  return send(interaction, content, true);
}

async function getTarget(interaction) {
  const user = interaction.options.getUser('user', true);

  if (user.id === interaction.user.id || user.id === interaction.client.user.id) {
    return { user, error: 'لا يمكن تنفيذ الإجراء على هذا الحساب.' };
  }

  let member = null;
  try {
    member = await interaction.guild.members.fetch(user.id);
  } catch {
    member = null;
  }

  if (!member) {
    return { user, error: 'العضو غير موجود في هذا السيرفر.' };
  }

  return { user, member };
}

async function ban(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers)) {
    return replyError(interaction, 'لا تملك صلاحية حظر الأعضاء.');
  }

  const { user, member, error } = await getTarget(interaction);
  if (error) {
    return replyError(interaction, error);
  }

  const botMember = await interaction.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.BanMembers)) {
    return replyError(interaction, 'البوت لا يملك صلاحية حظر الأعضاء.');
  }
  if (!member.bannable) {
    return replyError(interaction, 'لا يمكن حظر هذا العضو بسبب دور البوت أو صلاحياته.');
  }

  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  await interaction.guild.members.ban(user.id, { reason });
  return send(interaction, `تم حظر **${user.username}**. السبب: ${reason}`);
}

async function kick(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)) {
    return replyError(interaction, 'لا تملك صلاحية طرد الأعضاء.');
  }

  const { user, member, error } = await getTarget(interaction);
  if (error) {
    return replyError(interaction, error);
  }

  const botMember = await interaction.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.KickMembers)) {
    return replyError(interaction, 'البوت لا يملك صلاحية طرد الأعضاء.');
  }
  if (!member.kickable) {
    return replyError(interaction, 'لا يمكن طرد هذا العضو بسبب دور البوت أو صلاحياته.');
  }

  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  await member.kick(reason);
  return send(interaction, `تم طرد **${user.username}**. السبب: ${reason}`);
}

async function timeout(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
    return replyError(interaction, 'لا تملك صلاحية إيقاف أعضاء مؤقتًا.');
  }

  const { user, member, error } = await getTarget(interaction);
  if (error) {
    return replyError(interaction, error);
  }

  const botMember = await interaction.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.ModerateMembers)) {
    return replyError(interaction, 'البوت لا يملك صلاحية إيقاف الأعضاء مؤقتًا.');
  }
  if (!member.moderatable) {
    return replyError(interaction, 'لا يمكن إيقاف هذا العضو مؤقتًا بسبب دور البوت أو صلاحياته.');
  }

  const minutes = interaction.options.getInteger('duration', true);
  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  await member.timeout(minutes * 60 * 1000, reason);
  return send(interaction, `تم إيقاف **${user.username}** لمدة ${minutes} دقيقة. السبب: ${reason}`);
}

async function purge(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return replyError(interaction, 'لا تملك صلاحية إدارة الرسائل.');
  }
  if (typeof interaction.channel?.bulkDelete !== 'function') {
    return replyError(interaction, 'لا يمكن حذف الرسائل في هذا القناة.');
  }

  const botMember = await interaction.guild.members.fetchMe();
  const channelPermissions = interaction.channel.permissionsFor(botMember);
  if (!channelPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return replyError(interaction, 'البوت لا يملك صلاحية حذف الرسائل في هذه القناة.');
  }

  const amount = interaction.options.getInteger('amount', true);
  const deleted = await interaction.channel.bulkDelete(amount, true);
  return send(interaction, `تم حذف ${deleted.size} رسالة.`, true);
}

export async function executeCommand(interaction) {
  switch (interaction.commandName) {
    case 'ban':
      return ban(interaction);
    case 'kick':
      return kick(interaction);
    case 'timeout':
      return timeout(interaction);
    case 'purge':
      return purge(interaction);
    default:
      return replyError(interaction, 'أمر غير معروف.');
  }
}

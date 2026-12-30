import { ChannelType, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';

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
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Show information about a user')
    .addUserOption(option => option
      .setName('user')
      .setDescription('User to inspect')),
  new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Show a user's avatar")
    .addUserOption(option => option
      .setName('user')
      .setDescription('User whose avatar to show')),
  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Show information about this server'),
  new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set the slowmode delay for this channel')
    .addIntegerOption(option => option
      .setName('seconds')
      .setDescription('Delay in seconds, or 0 to disable')
      .setMinValue(0)
      .setMaxValue(21600)
      .setRequired(true))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the change'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Change or reset a member nickname')
    .addUserOption(option => option
      .setName('user')
      .setDescription('Member whose nickname to change')
      .setRequired(true))
    .addStringOption(option => option
      .setName('nickname')
      .setDescription('New nickname; omit to reset')
      .setMaxLength(32))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the change'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),
  new SlashCommandBuilder()
    .setName('role')
    .setDescription('Add or remove a role for a member')
    .addUserOption(option => option
      .setName('user')
      .setDescription('Member whose roles to change')
      .setRequired(true))
    .addRoleOption(option => option
      .setName('role')
      .setDescription('Role to add or remove')
      .setRequired(true))
    .addStringOption(option => option
      .setName('action')
      .setDescription('Whether to add or remove the role')
      .setRequired(true)
      .addChoices(
        { name: 'Add', value: 'add' },
        { name: 'Remove', value: 'remove' }
      ))
    .addStringOption(option => option
      .setName('reason')
      .setDescription('Reason for the change'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Create a private support ticket'),
  new SlashCommandBuilder()
    .setName('close')
    .setDescription('Close this support ticket')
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

async function userinfo(interaction) {
  const user = interaction.options.getUser('user') ?? interaction.user;
  let member = null;

  if (interaction.inGuild()) {
    try {
      member = await interaction.guild.members.fetch(user.id);
    } catch {
      member = null;
    }
  }

  const roles = member
    ? member.roles.cache
      .filter(role => role.id !== interaction.guild.id)
      .map(role => role.name)
      .join(', ') || 'لا أدوار'
    : 'غير معروف';
  const rolesText = roles.length > 500 ? `${roles.slice(0, 497)}...` : roles;
  const joined = member?.joinedTimestamp
    ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`
    : 'غير معروف';
  const content = [
    `**${user.username}**`,
    `ID: ${user.id}`,
    `أُنشئ الحساب: <t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
    `انضم للسيرفر: ${joined}`,
    `الأدوار: ${rolesText}`
  ].join('\n');

  return send(interaction, content);
}

async function avatar(interaction) {
  const user = interaction.options.getUser('user') ?? interaction.user;
  const embed = new EmbedBuilder()
    .setTitle(`${user.username}'s avatar`)
    .setImage(user.displayAvatarURL({ size: 1024 }));

  return interaction.reply({
    embeds: [embed],
    allowedMentions: { parse: [] }
  });
}

async function serverinfo(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }

  const guild = interaction.guild;
  const content = [
    `**${guild.name}**`,
    `أُنشئ: <t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,
    `الأعضاء: ${guild.memberCount}`,
    `الأدوار: ${guild.roles.cache.size}`,
    `القنوات: ${guild.channels.cache.size}`
  ].join('\n');

  return send(interaction, content);
}

async function slowmode(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
    return replyError(interaction, 'لا تملك صلاحية إدارة القنوات.');
  }
  if (typeof interaction.channel?.setRateLimitPerUser !== 'function') {
    return replyError(interaction, 'لا يمكن تعيين Slowmode في هذه القناة.');
  }

  const botMember = await interaction.guild.members.fetchMe();
  const channelPermissions = interaction.channel.permissionsFor(botMember);
  if (!channelPermissions?.has(PermissionFlagsBits.ManageChannels)) {
    return replyError(interaction, 'البوت لا يملك صلاحية إدارة هذه القناة.');
  }

  const seconds = interaction.options.getInteger('seconds', true);
  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  await interaction.channel.setRateLimitPerUser(seconds, reason);
  return send(
    interaction,
    seconds === 0
      ? 'تم إيقاف Slowmode في هذه القناة.'
      : `تم تعيين Slowmode إلى ${seconds} ثانية. السبب: ${reason}`
  );
}

async function nickname(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageNicknames)) {
    return replyError(interaction, 'لا تملك صلاحية إدارة ألقاب الأعضاء.');
  }

  const { user, member, error } = await getTarget(interaction);
  if (error) {
    return replyError(interaction, error);
  }

  const botMember = await interaction.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.ManageNicknames)) {
    return replyError(interaction, 'البوت لا يملك صلاحية إدارة ألقاب الأعضاء.');
  }
  if (!member.manageable) {
    return replyError(interaction, 'لا يمكن تغيير لقب هذا العضو بسبب دور البوت أو صلاحياته.');
  }

  const newNickname = interaction.options.getString('nickname') || null;
  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  await member.setNickname(newNickname, reason);
  return send(
    interaction,
    newNickname
      ? `تم تغيير لقب **${user.username}** إلى **${newNickname}**.`
      : `تمت إزالة لقب **${user.username}**.`
  );
}

async function role(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageRoles)) {
    return replyError(interaction, 'لا تملك صلاحية إدارة الأدوار.');
  }

  const { user, member, error } = await getTarget(interaction);
  if (error) {
    return replyError(interaction, error);
  }

  const botMember = await interaction.guild.members.fetchMe();
  if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return replyError(interaction, 'البوت لا يملك صلاحية إدارة الأدوار.');
  }
  if (!member.manageable) {
    return replyError(interaction, 'لا يمكن تغيير أدوار هذا العضو بسبب دور البوت أو صلاحياته.');
  }

  const targetRole = interaction.options.getRole('role', true);
  if (!targetRole || targetRole.id === interaction.guild.id || !targetRole.editable) {
    return replyError(interaction, 'لا يمكن إدارة هذا الدور بسبب دور البوت أو صلاحياته.');
  }

  const action = interaction.options.getString('action', true);
  if (action !== 'add' && action !== 'remove') {
    return replyError(interaction, 'إجراء الدور غير صحيح.');
  }

  const reason = interaction.options.getString('reason') ?? 'لا يوجد سبب';
  if (action === 'add') {
    await member.roles.add(targetRole, reason);
  } else {
    await member.roles.remove(targetRole, reason);
  }

  return send(
    interaction,
    action === 'add'
      ? `تمت إضافة دور **${targetRole.name}** إلى **${user.username}**.`
      : `تمت إزالة دور **${targetRole.name}** من **${user.username}**.`
  );
}

function ticketChannelName(user) {
  const username = user.username
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `ticket-${username || user.id}`.slice(0, 100);
}

async function ticket(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }

  const categoryId = process.env.TICKET_CATEGORY_ID;
  if (!categoryId) {
    return replyError(interaction, 'نظام التكت غير مفعّل: أضف TICKET_CATEGORY_ID إلى ملف .env.');
  }

  const category = await interaction.guild.channels.fetch(categoryId).catch(() => null);
  if (!category || category.type !== ChannelType.GuildCategory) {
    return replyError(interaction, 'فئة التكت غير موجودة أو غير صحيحة.');
  }

  const existing = interaction.guild.channels.cache.find(channel =>
    channel.parentId === categoryId &&
    channel.topic?.includes(`Ticket owner: ${interaction.user.id}`)
  );
  if (existing) {
    return send(interaction, `لديك تكت مفتوح بالفعل: #${existing.name}`, true);
  }

  const botMember = await interaction.guild.members.fetchMe();
  const categoryPermissions = category.permissionsFor(botMember);
  if (
    !categoryPermissions?.has(PermissionFlagsBits.ManageChannels) ||
    !categoryPermissions?.has(PermissionFlagsBits.ManageRoles)
  ) {
    return replyError(interaction, 'البوت لا يملك صلاحيات كافية لإنشاء قنوات التكت.');
  }

  const overwrites = [
    {
      id: interaction.guild.id,
      deny: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: interaction.user.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory
      ]
    },
    {
      id: interaction.client.user.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageChannels
      ]
    }
  ];
  const adminRoleId = process.env.TICKET_ADMIN_ROLE_ID;
  if (adminRoleId) {
    overwrites.push({
      id: adminRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageChannels
      ]
    });
  }

  const channel = await interaction.guild.channels.create({
    name: ticketChannelName(interaction.user),
    type: ChannelType.GuildText,
    parent: categoryId,
    topic: `Ticket owner: ${interaction.user.id}`,
    permissionOverwrites: overwrites,
    reason: `Ticket created by ${interaction.user.id}`
  });
  const adminMention = adminRoleId ? ` <@&${adminRoleId}>` : '';
  await channel.send({
    content: `مرحبًا <@${interaction.user.id}>.${adminMention} كيف يمكننا مساعدتك؟`,
    allowedMentions: { parse: ['users', 'roles'] }
  });

  return send(interaction, `تم إنشاء تكتك: #${channel.name}`, true);
}

async function closeTicket(interaction) {
  if (!interaction.inGuild()) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل السيرفر فقط.');
  }

  const channel = interaction.channel;
  const categoryId = process.env.TICKET_CATEGORY_ID;
  if (
    !categoryId ||
    !channel ||
    !channel.name.startsWith('ticket-') ||
    channel.parentId !== categoryId
  ) {
    return replyError(interaction, 'يمكن استخدام هذا الأمر داخل قناة تكت فقط.');
  }

  const isOwner = channel.topic?.includes(`Ticket owner: ${interaction.user.id}`) === true;
  const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels) === true;
  if (!isOwner && !isAdmin) {
    return replyError(interaction, 'يمكن لصاحب التكت أو إدارة السيرفر فقط إغلاقه.');
  }

  await interaction.reply({
    content: 'جارٍ إغلاق التكت...',
    ephemeral: true,
    allowedMentions: { parse: [] }
  });
  await channel.delete(`Ticket closed by ${interaction.user.id}`);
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
    case 'userinfo':
      return userinfo(interaction);
    case 'avatar':
      return avatar(interaction);
    case 'serverinfo':
      return serverinfo(interaction);
    case 'slowmode':
      return slowmode(interaction);
    case 'nickname':
      return nickname(interaction);
    case 'role':
      return role(interaction);
    case 'ticket':
      return ticket(interaction);
    case 'close':
      return closeTicket(interaction);
    default:
      return replyError(interaction, 'أمر غير معروف.');
  }
}

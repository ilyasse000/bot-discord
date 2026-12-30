import test from 'node:test';
import assert from 'node:assert/strict';
import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { executeCommand } from '../src/commands.js';

function useTicketEnv(t) {
  const categoryId = process.env.TICKET_CATEGORY_ID;
  const adminRoleId = process.env.TICKET_ADMIN_ROLE_ID;
  process.env.TICKET_CATEGORY_ID = 'category-id';
  process.env.TICKET_ADMIN_ROLE_ID = 'admin-role-id';
  t.after(() => {
    if (categoryId === undefined) {
      delete process.env.TICKET_CATEGORY_ID;
    } else {
      process.env.TICKET_CATEGORY_ID = categoryId;
    }
    if (adminRoleId === undefined) {
      delete process.env.TICKET_ADMIN_ROLE_ID;
    } else {
      process.env.TICKET_ADMIN_ROLE_ID = adminRoleId;
    }
  });
}

test('ticket creates a private channel in the configured category', async t => {
  useTicketEnv(t);
  let createOptions;
  let welcome;
  let response;
  const category = {
    id: 'category-id',
    type: ChannelType.GuildCategory,
    permissionsFor: () => ({
      has: permission =>
        permission === PermissionFlagsBits.ManageChannels ||
        permission === PermissionFlagsBits.ManageRoles
    })
  };
  const channel = {
    name: 'ticket-member-user',
    send: async message => {
      welcome = message;
    }
  };
  const interaction = {
    commandName: 'ticket',
    inGuild: () => true,
    user: { id: 'member-id', username: 'Member User' },
    client: { user: { id: 'bot-id' } },
    guild: {
      id: 'guild-id',
      channels: {
        cache: { find: () => undefined },
        fetch: async id => id === 'category-id' ? category : null,
        create: async options => {
          createOptions = options;
          return channel;
        }
      },
      members: {
        fetchMe: async () => ({ id: 'bot-id' })
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.equal(createOptions.parent, 'category-id');
  assert.equal(createOptions.type, ChannelType.GuildText);
  assert.equal(createOptions.topic, 'Ticket owner: member-id');
  assert.ok(createOptions.permissionOverwrites.some(overwrite =>
    overwrite.id === 'guild-id' &&
    overwrite.deny.includes(PermissionFlagsBits.ViewChannel)
  ));
  assert.ok(createOptions.permissionOverwrites.some(overwrite => overwrite.id === 'admin-role-id'));
  assert.match(welcome.content, /<@&admin-role-id>/);
  assert.match(response.content, /ticket-member-user/);
});

test('ticket owner can close their ticket', async t => {
  useTicketEnv(t);
  let deleted = false;
  let response;
  const interaction = {
    commandName: 'close',
    inGuild: () => true,
    user: { id: 'member-id' },
    memberPermissions: { has: () => false },
    channel: {
      name: 'ticket-member-user',
      parentId: 'category-id',
      topic: 'Ticket owner: member-id',
      delete: async () => {
        deleted = true;
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.equal(response.ephemeral, true);
  assert.equal(deleted, true);
});

test('close rejects users who do not own the ticket', async t => {
  useTicketEnv(t);
  let deleted = false;
  let response;
  const interaction = {
    commandName: 'close',
    inGuild: () => true,
    user: { id: 'other-user' },
    memberPermissions: { has: () => false },
    channel: {
      name: 'ticket-member-user',
      parentId: 'category-id',
      topic: 'Ticket owner: member-id',
      delete: async () => {
        deleted = true;
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.equal(response.ephemeral, true);
  assert.match(response.content, /صاحب التكت/);
  assert.equal(deleted, false);
});

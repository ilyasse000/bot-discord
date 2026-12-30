import test from 'node:test';
import assert from 'node:assert/strict';
import { PermissionFlagsBits } from 'discord.js';
import { executeCommand } from '../src/commands.js';

test('ban rejects a member without permission', async () => {
  let response;
  const interaction = {
    commandName: 'ban',
    inGuild: () => true,
    memberPermissions: { has: () => false },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.equal(response.ephemeral, true);
  assert.match(response.content, /صلاحية/);
});

test('timeout applies the requested duration and reason', async () => {
  let timeoutCall;
  let response;
  const target = {
    id: 'target-user',
    moderatable: true,
    timeout: async (duration, reason) => {
      timeoutCall = { duration, reason };
    }
  };
  const interaction = {
    commandName: 'timeout',
    inGuild: () => true,
    memberPermissions: {
      has: permission => permission === PermissionFlagsBits.ModerateMembers
    },
    options: {
      getUser: () => ({ id: 'target-user', username: 'target' }),
      getInteger: () => 5,
      getString: () => 'spam'
    },
    user: { id: 'moderator' },
    client: { user: { id: 'bot' } },
    guild: {
      members: {
        fetch: async () => target,
        fetchMe: async () => ({
          permissions: {
            has: permission => permission === PermissionFlagsBits.ModerateMembers
          }
        })
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.deepEqual(timeoutCall, { duration: 300000, reason: 'spam' });
  assert.match(response.content, /5 دقيقة/);
  assert.deepEqual(response.allowedMentions, { parse: [] });
});

test('purge deletes messages and sends an ephemeral result', async () => {
  let deleteCall;
  let response;
  const interaction = {
    commandName: 'purge',
    inGuild: () => true,
    memberPermissions: {
      has: permission => permission === PermissionFlagsBits.ManageMessages
    },
    options: {
      getInteger: () => 10
    },
    guild: {
      members: {
        fetchMe: async () => ({ id: 'bot' })
      }
    },
    channel: {
      bulkDelete: async (amount, filterOld) => {
        deleteCall = { amount, filterOld };
        return new Map([['1', {}], ['2', {}]]);
      },
      permissionsFor: () => ({
        has: permission => permission === PermissionFlagsBits.ManageMessages
      })
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.deepEqual(deleteCall, { amount: 10, filterOld: true });
  assert.equal(response.ephemeral, true);
  assert.match(response.content, /2 رسالة/);
});

test('unknown commands receive an ephemeral error', async () => {
  let response;
  const interaction = {
    commandName: 'unknown',
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.equal(response.ephemeral, true);
  assert.match(response.content, /غير معروف/);
});

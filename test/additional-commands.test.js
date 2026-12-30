import test from 'node:test';
import assert from 'node:assert/strict';
import { PermissionFlagsBits } from 'discord.js';
import { executeCommand } from '../src/commands.js';

test('userinfo shows the current user when no user is supplied', async () => {
  let response;
  const interaction = {
    commandName: 'userinfo',
    inGuild: () => false,
    options: {
      getUser: () => null
    },
    user: {
      id: 'member-id',
      username: 'member',
      createdTimestamp: 0
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.match(response.content, /member/);
  assert.match(response.content, /member-id/);
  assert.deepEqual(response.allowedMentions, { parse: [] });
});

test('slowmode updates the channel delay', async () => {
  let slowmodeCall;
  let response;
  const interaction = {
    commandName: 'slowmode',
    inGuild: () => true,
    memberPermissions: {
      has: permission => permission === PermissionFlagsBits.ManageChannels
    },
    options: {
      getInteger: () => 30,
      getString: () => 'cooldown'
    },
    guild: {
      members: {
        fetchMe: async () => ({ id: 'bot' })
      }
    },
    channel: {
      setRateLimitPerUser: async (seconds, reason) => {
        slowmodeCall = { seconds, reason };
      },
      permissionsFor: () => ({
        has: permission => permission === PermissionFlagsBits.ManageChannels
      })
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.deepEqual(slowmodeCall, { seconds: 30, reason: 'cooldown' });
  assert.match(response.content, /30 ثانية/);
});

test('nickname changes the target member nickname', async () => {
  let nicknameCall;
  let response;
  const target = {
    id: 'target-user',
    manageable: true,
    setNickname: async (nickname, reason) => {
      nicknameCall = { nickname, reason };
    }
  };
  const interaction = {
    commandName: 'nickname',
    inGuild: () => true,
    memberPermissions: {
      has: permission => permission === PermissionFlagsBits.ManageNicknames
    },
    options: {
      getUser: () => ({ id: 'target-user', username: 'target' }),
      getString: name => name === 'nickname' ? 'NewNick' : 'reason'
    },
    user: { id: 'moderator' },
    client: { user: { id: 'bot' } },
    guild: {
      members: {
        fetch: async () => target,
        fetchMe: async () => ({
          permissions: {
            has: permission => permission === PermissionFlagsBits.ManageNicknames
          }
        })
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.deepEqual(nicknameCall, { nickname: 'NewNick', reason: 'reason' });
  assert.match(response.content, /NewNick/);
});

test('role adds the requested role to the target member', async () => {
  let roleCall;
  let response;
  const targetRole = { id: 'role-id', name: 'Moderator', editable: true };
  const target = {
    id: 'target-user',
    manageable: true,
    roles: {
      add: async (role, reason) => {
        roleCall = { role, reason };
      }
    }
  };
  const interaction = {
    commandName: 'role',
    inGuild: () => true,
    memberPermissions: {
      has: permission => permission === PermissionFlagsBits.ManageRoles
    },
    options: {
      getUser: () => ({ id: 'target-user', username: 'target' }),
      getRole: () => targetRole,
      getString: name => name === 'action' ? 'add' : 'reason'
    },
    user: { id: 'moderator' },
    client: { user: { id: 'bot' } },
    guild: {
      id: 'guild-id',
      members: {
        fetch: async () => target,
        fetchMe: async () => ({
          permissions: {
            has: permission => permission === PermissionFlagsBits.ManageRoles
          }
        })
      }
    },
    reply: async value => {
      response = value;
    }
  };

  await executeCommand(interaction);

  assert.deepEqual(roleCall, { role: targetRole, reason: 'reason' });
  assert.match(response.content, /Moderator/);
});

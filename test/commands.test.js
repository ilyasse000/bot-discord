import test from 'node:test';
import assert from 'node:assert/strict';
import { commands } from '../src/commands.js';

const commandJson = commands.map(command => command.toJSON());

test('registers all member and admin commands', () => {
  assert.deepEqual(
    commandJson.map(command => command.name),
    ['ban', 'kick', 'timeout', 'purge', 'userinfo', 'avatar', 'serverinfo', 'slowmode', 'nickname', 'role', 'ticket', 'close']
  );
});

test('timeout duration is limited to 28 days', () => {
  const timeout = commandJson.find(command => command.name === 'timeout');
  const duration = timeout.options.find(option => option.name === 'duration');
  assert.equal(duration.min_value, 1);
  assert.equal(duration.max_value, 10080);
});

test('purge amount is limited to 2-100 messages', () => {
  const purge = commandJson.find(command => command.name === 'purge');
  const amount = purge.options.find(option => option.name === 'amount');
  assert.equal(amount.min_value, 2);
  assert.equal(amount.max_value, 100);
});

test('slowmode seconds are limited to Discord limits', () => {
  const slowmode = commandJson.find(command => command.name === 'slowmode');
  const seconds = slowmode.options.find(option => option.name === 'seconds');
  assert.equal(seconds.min_value, 0);
  assert.equal(seconds.max_value, 21600);
});

test('role action choices are add and remove', () => {
  const role = commandJson.find(command => command.name === 'role');
  const action = role.options.find(option => option.name === 'action');
  assert.deepEqual(action.choices.map(choice => choice.value), ['add', 'remove']);
});

test('admin commands define default member permissions', () => {
  const adminCommands = ['ban', 'kick', 'timeout', 'purge', 'slowmode', 'nickname', 'role'];
  for (const name of adminCommands) {
    const command = commandJson.find(item => item.name === name);
    assert.ok(command.default_member_permissions, name);
  }
});

test('member commands are available without default permissions', () => {
  for (const name of ['userinfo', 'avatar', 'serverinfo', 'ticket', 'close']) {
    const command = commandJson.find(item => item.name === name);
    assert.ok(!command.default_member_permissions, name);
  }
});

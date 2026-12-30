import test from 'node:test';
import assert from 'node:assert/strict';
import { commands } from '../src/commands.js';

const commandJson = commands.map(command => command.toJSON());

test('registers all moderation commands', () => {
  assert.deepEqual(
    commandJson.map(command => command.name),
    ['ban', 'kick', 'timeout', 'purge']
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

test('moderation commands define default member permissions', () => {
  for (const command of commandJson) {
    assert.ok(command.default_member_permissions);
  }
});

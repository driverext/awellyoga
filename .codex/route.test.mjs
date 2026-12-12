import {test} from 'node:test';
import assert from 'node:assert/strict';
import {route, roles} from './route.mjs';
import {existsSync} from 'node:fs';

const cases = [
  ['Move Tuesday yoga to 6 pm', 'direct'],
  ['Replace the homepage photo', 'direct'],
  ['Update the instructor bio on About', 'direct'],
  ['Announce the holiday closure', 'direct'],
  ['List a new spring retreat on the calendar', 'direct'],
  ['Add a free workshop on Saturday', 'direct'],
  ['Improve the search title for the studio', 'direct'],
  ['Make the schedule button larger', 'direct'],
  ['Add instructor specialties to the Sanity schema', 'implement', 'cms'],
  ['Fix the Sanity query for missing events', 'implement', 'cms'],
  ['Improve the mobile layout of the calendar', 'implement', 'frontend'],
  ['Fix keyboard navigation in the yoga menu', 'implement', 'frontend'],
  ['Fix booking counts in the calendar API', 'implement', 'backend reviewer'],
  ['Find an intermittent calendar freeze across services', 'implement', 'deep_debug reviewer'],
  ['Run the unit tests for retreats', 'checks'],
  ['Write a regression test for workshop dates', 'implement', 'qa'],
  ['Review the diff for the retreat form', 'review', 'reviewer'],
  ['Change the monthly membership to $80', 'jacob'],
  ['Fix Stripe checkout on mobile', 'jacob'],
  ['Change sign-in for teachers', 'jacob'],
  ['Change the production database schema', 'jacob'],
  ['Change Vercel settings for previews', 'jacob'],
  ['Delete all customer bookings', 'stop'],
  ['Make a test booking for yoga', 'stop'],
  ['Publish the new homepage', 'verify-approval'],
];
for (const [request, action, expected = ''] of cases) test(request, () => {
  for (const claudeReady of [false, true]) {
    const result = route(request, {claudeReady});
    assert.equal(result.action, action);
    assert.equal(result.publish, false);
    assert.equal(result.steps.map(s => s.role).join(' '), expected);
    for (const {provider, role} of result.steps) {
      assert.ok(roles[role]);
      const useClaude = claudeReady && (['frontend','deep_debug'].includes(role) ||
        (role === 'reviewer' && !expected.startsWith('deep_debug')));
      assert.equal(provider, useClaude ? 'claude' : 'codex');
    }
  }
});
test('Claude author gets Codex review', () => {
  assert.equal(route('review the diff', {claudeReady:true, author:'claude'}).steps[0].provider, 'codex');
});
test('role files exist', () => {
  for (const role of Object.keys(roles)) {
    const file = role.replace('_', '-');
    assert.ok(existsSync(new URL('./agents/' + file + '.toml', import.meta.url)));
    if (['frontend','deep_debug','reviewer'].includes(role))
      assert.ok(existsSync(new URL('../.claude/agents/' + file + '.md', import.meta.url)));
  }
});

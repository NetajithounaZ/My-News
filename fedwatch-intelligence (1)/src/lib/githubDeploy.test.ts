import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GITHUB_ACTIONS_WORKFLOW_YML,
  buildGitHubPagesUrl,
  buildGitPushCommands,
  generateGitHubStaticIndexHtml,
  normalizeGitHubSlug,
} from './githubDeploy';

test('normalizeGitHubSlug sanitizes spaces and invalid chars', () => {
  assert.equal(normalizeGitHubSlug('  My Macro Site! ', 'fallback'), 'my-macro-site');
  assert.equal(normalizeGitHubSlug('', 'fallback'), 'fallback');
});

test('buildGitHubPagesUrl handles project repo vs user root repo', () => {
  assert.equal(
    buildGitHubPagesUrl('alice', 'fedwatch-intelligence'),
    'https://alice.github.io/fedwatch-intelligence/'
  );
  assert.equal(
    buildGitHubPagesUrl('alice', 'alice.github.io'),
    'https://alice.github.io/'
  );
});

test('buildGitPushCommands outputs valid git remote and main branch push commands', () => {
  const cmds = buildGitPushCommands('alice', 'macro-hub');
  assert.ok(cmds.includes('git remote add origin https://github.com/alice/macro-hub.git'));
  assert.ok(cmds.includes('git push -u origin main'));
});

test('generateGitHubStaticIndexHtml produces complete HTML5 document without Blogger slot tags', () => {
  const html = generateGitHubStaticIndexHtml();
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(!html.includes('<slot-blogger-main/>'));
  assert.ok(html.includes('FedWatch Intelligence'));
  assert.ok(GITHUB_ACTIONS_WORKFLOW_YML.includes('actions/deploy-pages@v4'));
  assert.ok(!GITHUB_ACTIONS_WORKFLOW_YML.includes("cache: 'npm'"));
  assert.ok(GITHUB_ACTIONS_WORKFLOW_YML.includes('if [ -f package-lock.json ]'));
});

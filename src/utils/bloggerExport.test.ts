import test from 'node:test';
import assert from 'node:assert/strict';
import { generateBloggerHtmlWidget, generateGitHubReadme } from './bloggerExport';

test('generateBloggerHtmlWidget escapes HTML in title and includes browser fallback sources', () => {
  const html = generateBloggerHtmlWidget({
    title: 'Macro <Script> Desk & News',
    apiBaseUrl: 'https://netajithounaz.github.io/My-News/',
    theme: 'dark',
    showQuotes: true,
    showCalendar: true,
    showNews: true,
    maxItems: 5,
  });

  assert.ok(html.includes('Macro &lt;Script&gt; Desk &amp; News'));
  assert.ok(!html.includes('Macro <Script>'));
  assert.ok(html.includes('loadFallbackQuotes'));
  assert.ok(html.includes('loadFallbackNews'));
  assert.ok(html.includes('https://netajithounaz.github.io/My-News'));
});

test('generateGitHubReadme points to NetajithounaZ/My-News repository and live Pages URL', () => {
  const readme = generateGitHubReadme('Bullion & Block Macro Desk');
  assert.ok(readme.includes('https://github.com/NetajithounaZ/My-News'));
  assert.ok(readme.includes('https://netajithounaz.github.io/My-News/'));
});

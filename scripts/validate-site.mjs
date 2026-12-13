import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('styles.css', 'utf8');
const js = readFileSync('script.js', 'utf8');
const history = JSON.parse(readFileSync('leetcode-calendar.json', 'utf8'));
const refreshWorkflow = readFileSync('.github/workflows/refresh-leetcode.yml', 'utf8');

for (const file of ['index.html', 'styles.css', 'script.js', 'favicon.svg', 'assets/hello-world-workspace.svg', 'assets/second-brain-ui.webp', 'assets/media-metrics-ui.webp', 'leetcode-calendar.json', '.github/workflows/refresh-leetcode.yml']) {
  assert.ok(existsSync(file), 'Missing required site asset: ' + file);
}

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
const fragmentLinks = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
const missingTargets = fragmentLinks.filter((target) => !ids.has(target));
assert.deepEqual(missingTargets, [], 'Every in-page navigation link must target an existing element.');

const projects = html.match(/class="project-card(?: project-card-featured)?"/g) ?? [];
assert.equal(projects.length, 3, 'The portfolio should show exactly three featured project cards.');

const skillsSection = html.match(/<section[^>]*id="skills"[\s\S]*?<\/section>/)?.[0];
assert.ok(skillsSection, 'Skills section must exist.');
const skillGroups = [...skillsSection.matchAll(/<div class="toolkit-items">([\s\S]*?)<\/div>/g)];
const actualSkills = skillGroups.flatMap((group) =>
  [...group[1].matchAll(/<span>([^<]+)<\/span>/g)].map((match) => match[1]),
);
const expectedSkills = [
  'Java', 'SQL',
  'Spring Boot', 'Spring MVC', 'Spring Data JPA', 'Hibernate', 'Node.js', 'Express.js', 'REST APIs',
  'React', 'HTML', 'CSS',
  'MySQL', 'SQLite', 'MongoDB',
  'Git', 'GitHub', 'Linux', 'VS Code', 'IntelliJ IDEA',
  'DSA', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks',
];
assert.equal(skillGroups.length, 6, 'Keep the original six skill categories.');
assert.deepEqual(actualSkills, expectedSkills, 'Do not add, remove, or rename any skill.');

assert.ok(html.includes('id="leetcode-grid"'), 'LeetCode history graph must exist.');
assert.ok(html.includes('id="leetcode-months"'), 'LeetCode month labels must exist.');
assert.ok(html.includes('src="assets/hello-world-workspace.svg"'), 'Hello World hero image must be included.');
assert.ok(html.includes('src="assets/second-brain-ui.webp"'), 'Second Brain application screenshot must be included.');
assert.ok(html.includes('src="assets/media-metrics-ui.webp"'), 'Media Metrics application screenshot must be included.');
assert.ok(js.includes('renderLeetCodeHeatmap'), 'LeetCode heatmap renderer must be present.');
assert.ok(js.includes('tabindex="0"'), 'LeetCode heatmap days must be keyboard accessible.');
assert.ok(js.includes("fetch('leetcode-calendar.json'"), 'LeetCode profile snapshot must be loaded.');
assert.ok(css.includes('.heatmap-day[data-level="4"]'), 'Heatmap intensity styles must exist.');
assert.ok(history.username === 'jugrajsingh08', 'LeetCode snapshot must belong to the expected public username.');
assert.ok(Object.keys(history.submissionCalendar ?? {}).length >= 200, 'LeetCode snapshot should contain a full-year activity history.');
assert.ok(history.stats?.solved > 0 && history.stats?.totalActiveDays > 0, 'LeetCode snapshot statistics must be populated.');
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(history.asOfDate ?? ''), 'LeetCode snapshot must declare its chart end date.');
assert.ok(refreshWorkflow.includes('schedule:') && refreshWorkflow.includes('leetcode.com/graphql'), 'LeetCode calendar must refresh on a schedule from the public profile query.');

console.log('Portfolio validation passed: assets, in-page links, three projects, LeetCode history, and all 25 existing skills.');

import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('styles.css', 'utf8');
const js = readFileSync('script.js', 'utf8');

for (const file of ['index.html', 'styles.css', 'script.js', 'favicon.svg']) {
  assert.ok(existsSync(file), `Missing required site asset: ${file}`);
}

const ids = new Set([...html.matchAll(/\\bid="([^"]+)"/g)].map((match) => match[1]));
const fragmentLinks = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
const missingTargets = fragmentLinks.filter((target) => !ids.has(target));
assert.deepEqual(missingTargets, [], 'Every in-page navigation link must target an existing element.');

const projects = html.match(/class="project-entry(?: project-entry-featured)?"/g) ?? [];
assert.equal(projects.length, 3, 'The portfolio should show exactly three featured project entries.');

const skillsSection = html.match(/<section[^>]*id="skills"[\\s\\S]*?<\\/section>/)?.[0];
assert.ok(skillsSection, 'Skills section must exist.');
const skillGroups = [...skillsSection.matchAll(/<div class="toolkit-items">([\\s\\S]*?)<\\/div>/g)];
const actualSkills = skillGroups.flatMap((group) =>
  [...group[1].matchAll(/<span>([^<]+)<\\/span>/g)].map((match) => match[1]),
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

assert.ok(html.includes('class="sketch-toggle"'), 'Sketch mode control must be present.');
assert.ok(js.includes("classList.toggle('sketch-mode')"), 'Sketch mode control must be functional.');
assert.ok(html.includes('href="styles.css"') && html.includes('src="script.js"'), 'CSS and JavaScript must be linked.');
assert.ok(css.includes('.sketch-mode'), 'Sketch-mode styling must exist.');

console.log('Portfolio validation passed: assets, anchors, projects, six skill groups, and skill entries are correct.');

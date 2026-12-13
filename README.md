# Jugraj Singh — Portfolio

**Live website:** https://jugrajsingh08.github.io/Portfolio/

A responsive personal portfolio featuring my selected software projects, verified LeetCode activity history, technical toolkit, and engineering milestones.

## Design

- Clean off-white surfaces, charcoal typography, and a restrained green accent.
- Responsive layout with clear typography and project-focused sections.
- Custom **Hello, World!** workspace illustration in the hero.
- LeetCode submission heatmap rendered from a saved public profile calendar.
- Responsive project previews, accessible navigation, and reduced-motion support.

## LeetCode activity

The site reads `leetcode-calendar.json`, a daily snapshot of the public LeetCode calendar for `jugrajsingh08`. The heatmap is based on actual daily submission counts, not generated sample values. GitHub Actions refreshes the snapshot once per day from LeetCode's public GraphQL profile query. If LeetCode is temporarily unavailable or changes that undocumented query, the last successful snapshot remains available.

## Preview locally

1. Clone this repository.
2. Open `index.html` in a local static server (for example, VS Code Live Server).

## Validation and deployment

GitHub Actions validates:
- JavaScript syntax.
- Required assets and in-page navigation targets.
- Three featured project cards.
- LeetCode history snapshot and heatmap hooks.
- The six existing Skills categories and their exact 25 entries.

The same workflow publishes the static site to GitHub Pages whenever `main` is updated.

## Featured work

- [Second Brain](https://github.com/jugrajsingh08/second-brain) — Java, Spring Boot, React, JPA/Hibernate, MySQL-compatible TiDB.
- [Media Metrics](https://github.com/jugrajsingh08/media-metrics) — React, Node.js, SQLite, CSV validation and analytics.
- [Job Portal & ATS](https://github.com/AdityaSohal/job-portal-ats) — team project; my merged contributions cover query sanitisation, input handling, CSV safety, regression tests, and CI.
- [LeetCode profile](https://leetcode.com/u/jugrajsingh08/) — public problem-solving activity.

## Contact

- GitHub: https://github.com/jugrajsingh08
- LinkedIn: https://www.linkedin.com/in/jugrajsingh08/
- Email: jugraj24by7@gmail.com

The Second Brain live demo is a shared workspace; authentication and per-user data isolation are not implemented.

# Nonthawat Thamwiset: portfolio

PHP / SQL Server programmer. I work on student information systems, e-learning and
ERP-connected tooling. This repository is my portfolio site, in Thai and English.

![Little Himmapan, one of my browser games](img/little-himmapan.jpg)

## What is in it

- **A small working system.** Enrolment, an online course and graduation share one student record. A second system publishes exam results for a faculty of medicine. Each action shows the checks and the SQL behind it.
- **Case studies.** Student information systems, e-learning, company ERP integration, and a PHP 5.6 to 8.5 migration.
- **A Thai encoding demo.** Type Thai text and see how TIS-620 and UTF-8 break when mixed up.
- **Personal games.** Island of a Million Years runs inside the page. [Ghost Night](https://ghost-night.pages.dev) is playable online.

Everything here was written for this site. It contains no client code, screens or data, and the demos use made-up records.

## Run it

Plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```
npx serve .
```

Add `?lang=en` or `?lang=th` to the address to link to one language.

## Files

| Path | Contents |
|---|---|
| `index.html` | All page content, both languages |
| `css/style.css` | Styles |
| `js/app.js` | Language switch, tabs, game loader, encoding demo |
| `js/system.js` | The small working system |
| `games/island/` | Built copy of Island of a Million Years, made by `games/build-island.sh` |
| `img/` | Screenshots of my own games |

## Copyright

© 2026 Nonthawat Thamwiset. All rights reserved. You are welcome to read the code and play the demos,
but not to reuse them without permission. See [LICENSE](LICENSE). Phaser is used under the MIT License.

## Contact

nonthawat.nn62@gmail.com

# Krishna Gelra · Personal portfolio

**Forward Deployed Data & AI Engineer · Community Leader · Mentor**

[Visit the portfolio](https://www.krishnagelra.cv/) · [Explore projects](https://www.krishnagelra.cv/#projects) · [Open Workbench](https://www.krishnagelra.cv/#workbench) · [LinkedIn](https://www.linkedin.com/in/krishna-gelra/)

[![Krishna Gelra’s portfolio home with a smiling green ASCII computer](assets/screenshots/home.jpg)](https://www.krishnagelra.cv/)

I build voice interfaces and real-time data tools, and I mentor students through GRID Community. This is where I share my projects, open-source contributions, notebooks, and a few experiments in drawing with code.

**Try this first.** Click the smiling computer or press <kbd>/</kbd>. Type `theme blue`, press Enter, then run `scene`. Move your pointer across the scenery or touch it to uncover a hidden drawing and a line from *The Matrix*.

## Four palettes, eight scenes

Each palette has two animated scenes. The first is chosen at random. **Switch scene** brings up its partner. With a keyboard, focus the scene, press Enter, then move the reveal with the left and right arrow keys.

| Green · Misty Forest / Green Storm | Blue · Snow Train / Saturn Rise |
| --- | --- |
| ![Fog drifting through Misty Forest](assets/screenshots/misty-forest.jpg) | ![A lit train crossing a snowy viaduct](assets/screenshots/snow-train.jpg) |
| **Red · Desert Night / Earthrise** | **Monochrome · Black Prism / Planet Scale** |
| ![The night sky over desert dunes](assets/screenshots/desert-night.jpg) | ![A beam splitting into a spectrum in Black Prism](assets/screenshots/black-prism.jpg) |

## Inside the portfolio

- **[Selected projects](https://www.krishnagelra.cv/#projects)** pairs eight repositories with animated pixel illustrations. Select a project to see its stack and source. PayGuard also includes a sample risk review.
- **[Experience](https://www.krishnagelra.cv/#experience)** traces my work at IIT Ropar and ANNAM AI. Scroll in either direction to scan between my sketch and photograph.
- **[Credentials](https://www.krishnagelra.cv/#credentials)** groups certificates by program and opens them in an image viewer.
- **[Workbench](https://www.krishnagelra.cv/#workbench)** brings together my GitHub calendar, merged pull requests, [tech stack](https://www.krishnagelra.cv/#stack), and [notebooks](https://www.krishnagelra.cv/#notebooks). Select a square to inspect a day's contributions.
- **[After hours](https://www.krishnagelra.cv/#about)** includes a sketch you can turn into ASCII. At the bottom, hold your pointer or finger over my name to light up individual characters.

![Workbench showing GitHub activity by day, active days, and longest streak](assets/screenshots/grid.jpg)

## Terminal guide

The terminal is a command palette that runs entirely in the browser. Use <kbd>↑</kbd> and <kbd>↓</kbd> for command history and <kbd>Esc</kbd> to close it.

| Command | Result |
| --- | --- |
| `help` · `whoami` | Show the command guide or a short introduction |
| `home` · `projects` · `experience` · `credentials` · `about` | Jump to a section |
| `workbench` · `activity` · `stack` · `notebooks` | Open Workbench or a specific tab |
| `theme green` · `theme blue` · `theme red` · `theme mono` | Change the palette |
| `scene` · `rain` | Visit the scenery or enter full-screen digital rain |
| `clear` · `exit` | Reset the output to the guide or close the terminal |

<details>
<summary>See the terminal on desktop</summary>

![The terminal showing the command guide and whoami output](assets/screenshots/terminal.jpg)

</details>

## On mobile

Tap **Terminal** for shortcuts or use the sliders icon beside the menu to change the theme, pause motion, or enter full-screen rain. The site also respects the system’s reduced-motion preference.

| Home | Project browser | Terminal |
| --- | --- | --- |
| ![Mobile home](assets/screenshots/phone-home.jpg) | ![Mobile PR-Whisperer project preview](assets/screenshots/phone-projects.jpg) | ![Mobile command shortcuts](assets/screenshots/phone-terminal.jpg) |

## Run locally

The portfolio uses HTML, CSS, and vanilla JavaScript. There is no package installation, build step, or API key. Serve the repository over HTTP so the browser can load ES modules and workers.

```sh
git clone https://github.com/KrishnaG-101/Personal-Portfolio.git
cd Personal-Portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/). On Windows, use `py` if `python` is unavailable.

## How it works

| Files | Responsibility |
| --- | --- |
| [index.html](index.html) · [style.css](style.css) | Content, layout, palettes, and responsive controls |
| [portfolio.js](portfolio.js) · [computer.js](computer.js) | Terminal, preferences, portraits, digital rain, and the ASCII computer |
| [art.js](art.js) · [assets/street.js](assets/street.js) · [scenes](assets/scenes/) | Scene selection, hidden messages, rendering, and interactive signature |
| [assets/scroll.js](assets/scroll.js) · [assets/showreel.js](assets/showreel.js) | GSAP scroll timelines and Canvas project illustrations |
| [assets/calendar.js](assets/calendar.js) · [assets/activity.js](assets/activity.js) | Contribution calendar, saved data, and technology icons |

The scene renderer uses a Web Worker with OffscreenCanvas where supported, with a main-thread fallback. The calendar requests public contribution data and falls back to a labeled snapshot if the request fails.

## Deployment

GitHub Pages serves the static files from the repository root. [CNAME](CNAME) sets the custom domain to `www.krishnagelra.cv`. The [.nojekyll](.nojekyll) file bypasses Jekyll processing. If you fork this project, remove or replace the custom domain and personal content before publishing.

## Credits

- [ascii.rest](https://ascii.rest/) by bas3line for the animated scenes. See the [scene license](assets/scenes/LICENSE.txt).
- [GSAP and ScrollTrigger](https://gsap.com/) for scroll animation.
- [GitHub Contributions API](https://github.com/grubersjoe/github-contributions-api) for public calendar data.
- [Simple Icons](https://simpleicons.org/) for technology marks.
- Jersey 10, Geist, and IBM Plex Mono for typography.

[Back to the live site ↗](https://www.krishnagelra.cv/)

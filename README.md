# Logeshwaran G — Cinematic AI & Software Engineering Portfolio

A native JavaScript, HTML5, CSS3, and WebGL/GLSL cinematic portfolio built on the [`gireeshkumarreddy/cinematic-portofilo`](https://github.com/gireeshkumarreddy/cinematic-portofilo.git) foundation and personalized for **Logeshwaran G** (AI & Data Science Student | AI Developer | Backend Developer | Founder of LB Digital Creations & AL Technologies).

---

<p align="center"><strong>BUILDING INTELLIGENCE · ENGINEERING SOLUTIONS · FOUNDING DIGITAL VENTURES</strong></p>

<p align="center">
  <a href="https://logeshwaran-g.vercel.app/">Live Portfolio</a>
  · <a href="https://lbdigitalcreations.in/">LB Digital Creations</a>
  · <a href="https://al-technologies.corkyalder66.chatgpt.site">AL Technologies — Website Preview</a>
</p>

## Founder & Ventures

<p align="center">
  <img src="public/assets/brands/lb-digital-creations.jpg" alt="LB Digital Creations official logo" height="100"> &nbsp;
  <img src="public/assets/brands/al-technologies.webp" alt="AL Technologies official logo" height="100">
</p>

**Official websites:** lbdigitalcreations.in · altechnologies.online (HTTPS activation pending; preview link above remains available).

| Venture | Focus |
| --- | --- |
| **LB Digital Creations** | Event websites, animated invitations, and personalized digital experiences |
| **AL Technologies** | Software development, AI and automation, and education & career-focused learning |

<p align="center">
  <img src="public/assets/projects/al-technologies-venture.webp" alt="AL Technologies illustrative blue and silver technology brand artwork" width="700">
</p>

## Project Overview

- **Scene 01 — Cinematic Introduction**: WebGL compositor with mottled `#050505` plate, `#FF3030` crimson ember lighting, distressed `LOGESHWARAN` wordmark behind Logeshwaran's transparent portrait, animated role rotator, and quick action CTAs.
- **About Me (`Beyond the Code`)**: Personal story, portrait, and animated counters (`100+` LeetCode Problems, `8` Project Exhibits, `17` Core Technologies, `2` Entrepreneurial Ventures).
- **Scene 02 — Technology Universe**: Procedural WebGL crimson particle canvas + Logeshwaran's portrait surrounded by 17 interactive 3D technology cards (Python, C, Java, SQL, FastAPI, Flask, React.js, Tailwind CSS, RAG, NLP, LLM Applications, Multi-Agent AI, PostgreSQL, Redis, Git/GitHub, Docker, Vercel).
- **Scene 03 — Time Machine (`My Journey`)**: WebGL clock & illuminated timeline mapped to 6 academic and engineering milestones (`2025` to `2029 Goal`) with mouse, touch, and keyboard (`ArrowLeft`/`ArrowRight`) navigation.
- **Education**: B.Tech in Artificial Intelligence & Data Science (`2025–2029`, V.S.B. Engineering College, Karur — Anna University, Chennai) with an animated academic timeline.
- **Scene 04 — Floating Project Gallery & Ideas Into Reality**: WebGL amphitheatre + interactive project showcase with category filters (`All Projects`, `Artificial Intelligence`, `Web Development`, `Digital Twin`, `Education`), illustrative interface previews, and accessible detail modals for *QuantumMentor*, *Online Examination System*, *CX Intelligence & Autonomous Dispute Resolution*, and *AI Robo Twin*.
- **Hackathons, Entrepreneurship & Problem Solving**: Experience cards (*AI Thinkers*, *Collaborative Development*, *Git/GitHub*, *AI-Assisted Development*), **LB Digital Creations** and **AL Technologies** venture exhibits, `100+` LeetCode counter, and verified social profiles.
- **Contact & Resume**: Validated contact form with explicit `mailto:` composition fallback (no fake submission), configurable public phone number (`showPhone`), and working **View Resume** / **Download Resume** for `Logeshwaran_G_Premium_Resume.pdf`.
- **Scene 06 — Closing Finale**: WebGL crimson closing stage (`LET'S BUILD SOMETHING INTELLIGENT.`) with action links and Back to Top.

---

## Local Setup

No build step or framework installation is required.

```bash
python tools/serve.py 5173
```

Then open [http://localhost:5173](http://localhost:5173).

---

## Asset Requirements

Processed local assets live in `public/`:
- `public/media/Logeshwaran_G_Photo.webp` — Transparent cutout of `Logeshwaran_G_Photo.jpg`
- `public/media/portrait_cutout.png` — PNG cutout
- `public/media/portrait_packed.png` — Double-width premultiplied RGB + Alpha matte for WebGL shaders
- `public/resume/Logeshwaran_G_Premium_Resume.pdf` — Resume PDF for View & Download
- `public/favicon.svg` — `LG` monogram favicon

To re-run the local background-removal & asset pipeline:

```bash
python tools/process_assets.py
```

---

## Customization Instructions

All personal info, roles, about paragraphs, 17 technologies, 6 journey milestones, education, 4 projects, experience cards, LB Digital Creations and AL Technologies details, and social links are centralized in:

- `src/data/portfolioConfig.js`

To hide the public phone number before deployment, set `showPhone: false` inside `PORTFOLIO_CONFIG.personal` in `src/data/portfolioConfig.js`.

---

## Deployment Instructions (Vercel)

This project is pure static HTML/CSS/ES modules with `vercel.json` included:

1. Push the repository to GitHub (excluding or checking license permissions for third-party reference textures).
2. Import the repository in **Vercel** with Framework Preset: **Other** (no build command needed, output directory `.`).
3. Deploy — `vercel.json` handles clean URLs automatically.

---

## Testing Results

- Verified `tools/process_assets.py` generated clean transparent portrait cutouts (`public/media/Logeshwaran_G_Photo.webp`, `portrait_cutout.png`, `portrait_packed.png`) with the white shirt collar preserved.
- Verified JavaScript syntax across `src/data/portfolioConfig.js`, `src/main.js`, `src/sections.js`, `src/scene/type.js`, `src/scene/layout.js`, `src/scene2/boot2.js`, `src/scene3/boot3.js`, `src/scene3/layout3.js`, `src/scene4/layout4.js`, and `src/scene6/boot6.js`.
- Served locally via `python tools/serve.py 5173` and verified HTTP `200` responses for `index.html`, `src/main.js`, `src/sections.js`, `src/data/portfolioConfig.js`, `public/media/Logeshwaran_G_Photo.webp`, `public/media/portrait_packed.png`, `public/resume/Logeshwaran_G_Premium_Resume.pdf`, and `public/favicon.svg`.

---

## Known Limitations & License Notice

- **Reference Repository License**: The upstream repository (`gireeshkumarreddy/cinematic-portofilo`) does not include a `LICENSE` file. Original reference assets (`public/tex/*`, `public/projects/p*.png`, `public/years/202*.jpg`) belong to the original author; before public commercial redistribution, replace any remaining reference textures/plate images with original assets.
- **Static Contact Form**: Since there is no backend mail server, submitting the contact form opens the visitor's email client via `mailto:logeshwaran2097@gmail.com`.
- **Browser Automation**: Headless Chrome DevTools verification could not attach in this environment because Chrome remote debugging (`DevToolsActivePort`) was not enabled; HTTP serving and JS syntax were verified directly.

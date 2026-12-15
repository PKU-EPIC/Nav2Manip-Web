# Nav2Manip

**Bridging Long-Horizon Navigation and Physical Manipulation with a Unified Model**

A single vision-language-action policy guides a robot across rooms and through the final grasp. The project page presents the method, Nav2Manip-Bench results, a video with English subtitles, and 28 real-world demonstrations.

[Project page](https://pku-epic.github.io/Nav2Manip-Web/) · [arXiv:2612.20732](https://arxiv.org/abs/2612.20732) · [Video](https://pku-epic.github.io/Nav2Manip-Web/#video) · [Results](https://pku-epic.github.io/Nav2Manip-Web/#results)

## Local preview

For chapter seeking, use a server that supports HTTP byte ranges. With Ruby and WEBrick available, run this from the repository root.

```sh
ruby -run -e httpd -- --bind-address=127.0.0.1 --port=8000 .
```

Open [localhost:8000](http://localhost:8000/). Serving over HTTP lets the browser load the English subtitle track. The site needs no build step.

## Maintaining the page

- Edit the paper details, resource links and citation in `index.html`.
- Update the charts, chapters and case descriptions in `assets/js/data.js`. Keep each case ID consistent with the corresponding MP4 and JPEG in `assets/videos/cases/`.
- Update `.gitignore` when adding new asset names outside the existing patterns. Check the staged file list before publishing.

GitHub Pages serves the root of the `main` branch at `/Nav2Manip-Web/`. Keep page assets relative to the project directory.

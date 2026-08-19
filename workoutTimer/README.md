# Interval Timer

A workout interval timer that runs entirely in the browser. Build a routine of
exercises — each with its own work time, rest time and repeat count — then run it
with a large colour-coded countdown and audio cues.

No build step, no dependencies, no tracking. Three files and a folder of sounds.

## Features

- **Any number of exercises**, each with independent work / rest / repeats
- **Warm-up marking** — flag any exercise as a warm-up and it runs in amber instead of green
- **Get-ready countdown** before the first interval
- **Audio cues** — a beep for each of the last three seconds, a distinct tone at every phase change, and a finish chime
- **Colour-coded screen** — grey (get ready), amber (warm-up), green (work), blue (rest), purple (complete)
- **Progress bar** across the whole session, plus pause, skip and finish controls
- **Screen wake lock** where the browser supports it, so the display stays on mid-workout

## Running it

Open `index.html` in any modern browser. That's it — it works from the local
file system, no server required.

## Publishing to GitHub Pages

1. Create a repository and push these files to it, keeping the folder structure intact.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick your
   branch (usually `main`) and the `/ (root)` folder, then **Save**.
4. Wait a minute or two — the site appears at `https://<your-username>.github.io/<repo-name>/`.

Everything uses relative paths, so it works at any URL depth without changes.

## File layout

```
index.html      markup only
css/styles.css  all styling, themed with CSS variables
app.js          all behaviour: routine builder, phase sequencing, timer, audio
sounds/         mp3 cues — tick, work, rest, warmup, done
LICENSE         MIT
```

## Notes

- **Sounds are files, not generated tones**, so they behave consistently across
  browsers. They are unlocked on the first tap of *Start workout*, which is what
  mobile browsers require before any audio can play. If a sound file is missing the
  timer runs silently rather than failing.
- **Rest follows every round**, including the last round of an exercise, so there is
  a break before the next exercise. The one exception is the end of the workout — it
  never finishes on a rest.
- **A rest of 0** removes rest entirely for that exercise, so a single 60-second plank
  is just one 60-second block.
- **Nothing is saved.** Reloading the page returns the default routine.

## Credits and licence

Copyright © 2026 Oliver Marshall. Released under the [MIT Licence](LICENSE).

This project was generated with **Claude** (Anthropic) in Claude Desktop, at the
direction of the copyright holder. The sound files were synthesised for this project
and carry no third-party rights.

"Claude" and "Anthropic" are trademarks of Anthropic PBC. This project is not
affiliated with, sponsored by, or endorsed by Anthropic.

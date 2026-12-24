# Kahani reels: how one film is made

One story reel goes out every day at 12:30 IST (YouTube, Facebook, Instagram), by itself
(`.github/workflows/kahani.yml`). This file is for whoever makes the next films. The owner does
not want to be asked about content: improvise, check, push.

## The owner's rule
**Story, genre, design and animation are different in every film.** Font and music too. Never reuse
another film's characters, drawing code, colours, layout, ending or joke structure. Only `kahani/kit/`
(voice, rendering, checks) is shared. Do not copy an old scene.js as a start; look at two of them for
the level of finish, then draw something that could not be mistaken for them.

The viewer is a farmer on a phone, often without sound: a hook in the first 2 seconds, one idea, one useful
fact, big text (54 px or more; small print 34), something moving all the time, an ending that sends them to the film's own page.

## The ending: get them to the website

**The kind of video changes too, not only the drawing** (owner, 24 Dec 2026: "ek jaisa content roz nahi jayega"): story, song, 12-second joke,
rumour check, puzzle, phone demo, quick crop fix, radio play, silent film, government scheme, today's real prices. `kahani/order.json` is the
posting order; an animated story (films 1 to 30) goes out at most every second day.
Whatever the queue says, from 31 January 2027 only stories are left: **before 25 January make 10 or more films of kinds not used yet** and put one between every two stories in `kahani/order.json`. `"ending"` in film.json: `question` (the rules below), `tool` (say what the tool
does for them, show the address, no riddle) or `fun` (a complete video, only a small `taazabhav.com` at the end, no request to visit).
Most new films should be `tool` or `fun`. web.json is needed for all of them.
Only for a film with `"strip": true` (a few of them) the kit adds a strip at the top (y 28 to 92) from second 3: first "a question is coming", then the film's address,
until the ending shows it. Keep that area free of words, never give the answer in the film, and never in the caption or comment.
YouTube Shorts and Instagram captions have no clickable links, so every film has a short address people can read, say and type:
**taazabhav.com/<film number>** (film 007 = `taazabhav.com/7`). It opens "part two" of the story: one question to tap, the answer, then the tool.
- The film gives one complete useful fact, and opens ONE more question it does not answer (the viewer's own number, a guess, "who was right?").
  That question is the first thing on the page. Never fake or hide something needed to stay safe.
- The last spoken line asks it and says the address in words, e.g. "जवाब देखो: ताज़ा भाव डॉट कॉम, स्लैश सात।" Word it differently in every film.
- `taazabhav.com/7` stands on screen for the last 3 seconds or more, as big as fits (60 px or more), in a font whose Latin letters read clearly
  (Arial/sans-serif if the film's font does not), y between 150 and 1500. Do not write the tool's long address in the film.
- `web.json` in the film folder is that page:
  `{"title": "<60 letters", "teaser": "1-2 short sentences continuing the story", "question": "...", "options": [{"t": "...", "ok": true, "say": "why, 1-2 sentences"}, ...2 to 4],
  "fact": "the useful point in 1-2 sentences", "tool": "/pala-alert", "tool_label": "what the tool gives them", "share": "one WhatsApp sentence that dares a friend"}`
  Exactly one option is ok, unless it asks for the viewer's own situation: then every option is ok and `say` gives advice for it. Every claim is in film.json `facts`.
  Then run `python3 -m kahani.web`, which writes `kahani/web.json`; the website reads that file once a day by itself.

## Steps
1. `python3 -m kahani.queue` (what is waiting). Take the lowest number in `kahani/blueprint.json` that has no
   folder in `kahani/films/`. A film with `"on"` must be ready before that day; make it early.
2. **Facts first.** Open an official source (PIB, ministry, RBI, ICAR, state government) for `gyaan`, and the tool's page on
   taazabhav.com. If they disagree or no official source can be read, leave that number out or tell the story without it.
   Never invent prices, dates, names of real people or companies. Characters are fictional.
   No party politics, religion or caste jokes, no guaranteed prices or profit, no pesticide or medicine doses.
3. `bash kahani/kit/font.sh <font> "<CSS name>" kahani/films/<NNN-name> 400 700` (fontsource name from the blueprint; use weights it has).
4. `script.json`, then `python3 -m kahani.kit.voice kahani/films/<NNN-name>` (free voices; docs at the top of voice.py).
   28 to 45 seconds. Write what is spoken in Devanagari, numbers as words ("ढाई सौ"). Voices: hi-IN-MadhurNeural (man), hi-IN-SwaraNeural (woman);
   change `rate`, `pitch` and `fx` so each character sounds different.
5. `scene.js`: `function frame(t)` returns SVG markup for the moment t, 1080x1920, no randomness, no network. `LINES` and `VOICE` (voice.js)
   time the text and mouths to the speech. Keep important things between y 150 and y 1560 (app buttons cover the rest) and x 60 to 960.
6. `sound.py`: its own music and effects in numpy, ends with `from kahani.kit.voice import finish; finish(<film dir>, music)`. No downloaded music.
   Run from the repo root with `PYTHONPATH=.`.
7. `film.json`: same keys as film 001. `title` is a curiosity hook, `caption` retells it with the useful points, `link` is the tool's address,
   `comment` holds https://taazabhav.com/<film number> plus a question,
   `facts` lists every claim with its source.
8. Look at it: `python3 -m kahani.kit.render check <film dir>` and open the sheet. Look at 6 or more moments at full size as well. Fix cut or
   overlapping text, empty frames, dull stretches, faces that look wrong. Repeat until it is good. Then `render video <film dir> engine-out/x.mp4`.
9. `python3 -m unittest tests.test_kahani`, commit only `kahani/`, `git pull --rebase origin main`, `git push origin HEAD:main`.
   "Kahani film check" then renders it again on GitHub.

Keep 5 or more films waiting. When fewer than 7 blueprint ideas are unmade, add 30 new ones, looking first at which films people watched.

## Do not touch
`data/kahani/published.json` (stops repeats), other workflows, repo settings. A manual "publish" run is never needed.
Old daily content is paused by `content_pause.py`; only the owner turns it back on.

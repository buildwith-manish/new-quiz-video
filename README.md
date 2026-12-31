# Don't Say the Same as Me (Quiz Matrix)

45 original rounds + 5 bonus rounds, Remotion, 2560x1440 at 60 fps (preset `final-4k` renders 3840x2160).

- Preview: `npm ci && npm run studio` (compositions `DontSay` and `DontSayThumb`).
- Questions, answers, timers, ranks: `episodes/dontsay.json`.
- Voiceover: add `public/voiceover-dontsay/<id>.mp3` and its length in `episodes/dontsay.voice.json`. Until then timing is estimated and there is no voice.
- Music: the two tracks in `public/music/` come from the Christmas video. Replace them (same file names, update the lengths in `src/dontsay/Music.tsx`).
- Render and upload: GitHub Actions. Upload needs the YouTube secrets added to the new repo.

## Don’t Get Tricked! (branch dont-get-tricked)

- One hidden answer per round; the viewer scores by not saying it.
- Compositions `Tricked` and `TrickedThumb`; data in `episodes/tricked.json`.
- Final 4K: Actions render workflow with composition `Tricked`, preset `final-4k`, or `npm run render:tricked-4k`.
- Music placeholder: add a new track under `public/tricked/` and set `MUSIC` in `src/tricked/Episode.tsx`. Voice: `public/voiceover/<id>.mp3` (re-import with `scripts/voiceover-import.py`); scene lengths follow the clips.

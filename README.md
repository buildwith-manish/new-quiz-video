# Don't Say the Same as Me (Quiz Matrix)

45 original rounds + 5 bonus rounds, Remotion, 2560x1440 at 60 fps (preset `final-4k` renders 3840x2160).

- Preview: `npm ci && npm run studio` (compositions `DontSay` and `DontSayThumb`).
- Questions, answers, timers, ranks: `episodes/dontsay.json`.
- Voiceover: add `public/voiceover-dontsay/<id>.mp3` and its length in `episodes/dontsay.voice.json`. Until then timing is estimated and there is no voice.
- Music: the two tracks in `public/music/` come from the Christmas video. Replace them (same file names, update the lengths in `src/dontsay/Music.tsx`).
- Render and upload: GitHub Actions. Upload needs the YouTube secrets added to the new repo.

# Don't Say the Same as Me (Quiz Matrix)

45 original rounds + 5 bonus rounds, Remotion, 2560x1440 at 60 fps (preset `final-4k` renders 3840x2160).

- Preview: `npm ci && npm run studio` (compositions `DontSay` and `DontSayThumb`).
- Questions, answers, timers, ranks: `episodes/dontsay.json`.
- Voiceover: add `public/voiceover-dontsay/<id>.mp3` and its length in `episodes/dontsay.voice.json`. Until then timing is estimated and there is no voice.
- Music: the two tracks in `public/music/` come from the Christmas video. Replace them (same file names, update the lengths in `src/dontsay/Music.tsx`).
- Render and upload: GitHub Actions. Upload needs the YouTube secrets added to the new repo.

## Spot the Odd One Out (branch `spot-the-odd-one-out`)

45 puzzles (9 per level) + 5 bonus rounds, one after each level. 2560x1440 at 60 fps, preset `final-4k` renders 3840x2160.

- Compositions: `OddOneOut` (the video, about 9:15) and `OddOneOutThumb` (the thumbnail, same look as `DontSayThumb`).
- Music: `public/music/odd-main.mp3` (Levels 1-3) and `odd-final.mp3` (Level 4 to the end), wired in `src/odd/Music.tsx`.
- Grids 3x3, 4x3, 4x4, 5x4, 6x4 with timers 6, 6, 7, 8, 10 s. Odd tile positions are fixed numbers in `src/odd/data.ts`.
- Bonus rounds (`BONUS` in `src/odd/data.ts`, games in `src/odd/Bonus.tsx`): what vanished, follow the cup, count the bees, find the only pair, scrambled picture.
- Art: `python3 scripts/odd_art.py` draws every a/b pair (needs `cairosvg`), `python3 scripts/odd_prepare.py [n ...]` cuts the white backgrounds
  and checks each change is big enough for a phone, `python3 scripts/odd_contact.py [n ...]` writes contact sheets to `tmp/`.

## Spot the Odd One Out: voiceover
Lines live in `scripts/odd_voice_script.py`; `npm run voice:script` writes `public/voiceover-odd/lines.csv` (`id,text`) and `docs/odd-voiceover.txt` (with emotion tags).
Put `clips.7z` (one file per id) in the repo root, then run `npm run voice` and commit `public/voiceover-odd/` and `src/odd/voice.json`.
Without `--unpack` it only re-measures the mp3s. The video times itself from the clip lengths; a missing clip is skipped. Render without voice with `--props='{"voice":false}'`.

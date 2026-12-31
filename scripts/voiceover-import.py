#!/usr/bin/env python3
"""Extracted clips (WAV, named by id) -> public/voiceover/<id>.mp3 and src/tricked/voiceClips.json (seconds).
Usage: npm run voice                (extracts clips.7z from the repo root; needs ffmpeg and 7z or py7zr)
       python3 scripts/voiceover-import.py <folder of WAVs>
Trims edge silence and matches loudness (mean -19 dB, peaks limited)."""
import csv, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / 'public/voiceover'


def unpack():
    tmp = tempfile.mkdtemp()
    archive = str(root / 'clips.7z')
    tool = shutil.which('7z') or shutil.which('7zz') or shutil.which('7za')
    subprocess.run([tool, 'x', '-y', f'-o{tmp}', archive] if tool else [sys.executable, '-m', 'py7zr', 'x', archive, tmp], check=True, stdout=subprocess.DEVNULL)
    return Path(tmp)


base = Path(sys.argv[1]) if len(sys.argv) > 1 else unpack()
found = {p.stem: p for p in base.rglob('*.wav')}
trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04'
secs = {}
for row in csv.DictReader(open(out / 'lines.csv')):
    wav = found.get(row['id'])
    if not wav:
        print('missing:', row['id'])
        (out / f"{row['id']}.mp3").unlink(missing_ok=True)
        continue
    log = subprocess.run(['ffmpeg', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gain = -19 - float(re.search(r'mean_volume: (-?[\d.]+)', log).group(1))
    mp3 = out / f"{row['id']}.mp3"
    chain = f'{trim},areverse,{trim},areverse,volume={gain:.2f}dB,alimiter=limit=0.89:level=false'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', chain, '-b:a', '192k', mp3], check=True)
    secs[row['id']] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])), 3)
(root / 'src/tricked/voiceClips.json').write_text(json.dumps(secs, indent=1) + '\n')
print(len(secs), 'clips')

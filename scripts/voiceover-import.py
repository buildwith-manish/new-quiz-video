#!/usr/bin/env python3
"""Extracted clips (WAV, named by id) -> public/voiceover/<id>.mp3 and src/tricked/voiceClips.json (seconds).
Usage: 7z x clips.7z -o/tmp/clips && python3 scripts/voiceover-import.py /tmp/clips/clips
Trims edge silence and matches loudness (mean -19 dB, peaks limited)."""
import csv, json, re, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src, out = Path(sys.argv[1]), root / 'public/voiceover'
trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04'
secs = {}
for row in csv.DictReader(open(out / 'lines.csv')):
    wav = src / f"{row['id']}.wav"
    log = subprocess.run(['ffmpeg', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gain = -19 - float(re.search(r'mean_volume: (-?[\d.]+)', log).group(1))
    mp3 = out / f"{row['id']}.mp3"
    chain = f'{trim},areverse,{trim},areverse,volume={gain:.2f}dB,alimiter=limit=0.89:level=false'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', chain, '-b:a', '192k', mp3], check=True)
    secs[row['id']] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])), 3)
(root / 'src/tricked/voiceClips.json').write_text(json.dumps(secs, indent=1) + '\n')
print(len(secs), 'clips')

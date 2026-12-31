#!/usr/bin/env node
/** Voice clips -> timing. If clips.7z exists and --unpack is given, its clips are converted to public/voiceover-odd/<id>.mp3 first.
 *  Then every mp3 is measured into src/odd/voice.json, which the video times itself from. Needs ffmpeg + ffprobe (and 7z to unpack). */
import fs from 'fs';
import os from 'os';
import path from 'path';
import {execFileSync} from 'child_process';

const root = new URL('..', import.meta.url).pathname;
const dir = path.join(root, 'public/voiceover-odd');
const ids = fs.readFileSync(path.join(dir, 'lines.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[0]);

if (process.argv.includes('--unpack')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clips-'));
  execFileSync('7z', ['x', `-o${tmp}`, path.join(root, 'clips.7z')], {stdio: 'ignore'});
  for (const f of fs.readdirSync(tmp, {recursive: true})) {
    const m = String(f).match(/([^/\\]+)\.(wav|mp3)$/i);
    if (m && ids.includes(m[1])) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(tmp, String(f)), '-ar', '48000', '-ac', '1', '-b:a', '128k', path.join(dir, `${m[1]}.mp3`)]);
  }
  fs.rmSync(tmp, {recursive: true, force: true});
}

const out = {}, missing = [];
for (const id of ids) {
  const f = path.join(dir, `${id}.mp3`);
  if (!fs.existsSync(f)) { missing.push(id); continue; }
  out[id] = Math.round(parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'})) * 1000) / 1000;
}
fs.writeFileSync(path.join(root, 'src/odd/voice.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} clips measured, ${missing.length} missing${missing.length ? `: ${missing.join(' ')}` : ''}`);

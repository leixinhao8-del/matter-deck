"""Keyframe or decoded playback sheets. Requires Pillow and, for --playback, ffmpeg."""
from pathlib import Path
import json
import math
import subprocess
import sys
from PIL import Image, ImageDraw


def board(paths, columns, w, h, out):
    board = Image.new("RGB", ((w+6)*columns+6, (h+6)*math.ceil(len(paths)/columns)+6), "#93958F")
    for i, file in enumerate(paths):
        with Image.open(file) as im:
            board.paste(im.resize((w, h), Image.Resampling.LANCZOS),
                        (i % columns*(w+6)+6, i//columns*(h+6)+6))
    board.save(out)


def playback(home, stem, columns, w, h):
    meta = json.loads((home/(stem+'.json')).read_text())
    cuts = {s[field] for s in meta['shots'] for field in ('first', 'last')}
    picks = sorted(cuts | set(range(0, meta['frames'], max(1, round(meta['fps']/3)))))
    step = max(1, round(meta['fps']/3))
    select = f'not(mod(n\\,{step}))' + ''.join(f'+eq(n\\,{n})' for n in sorted(cuts))
    output = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-xerror', '-i', str(home/(stem+'.mp4')), '-an', '-sn',
        '-vf', f'select={select},scale={w}:{h}:flags=area', '-fps_mode', 'passthrough',
        '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'])
    size = w*h*3
    assert len(output) == len(picks)*size
    sheet = Image.new('RGB', ((w+4)*columns+4, (h+20)*math.ceil(len(picks)/columns)+4), '#343434')
    labels = ImageDraw.Draw(sheet)
    for i, frame in enumerate(picks):
        x, y = (i % columns)*(w+4)+4, (i//columns)*(h+20)+4
        sheet.paste(Image.frombytes('RGB', (w, h), output[i*size:(i+1)*size]), (x, y))
        labels.text((x+2, y+h+2), f'{frame:04d}  {frame/meta["fps"]:.2f} s',
                    fill='#F9FF54' if frame in cuts else '#F5F4ED')
    sheet.save(home/(stem+'-playback.jpg'), quality=91, subsampling=0)


if __name__ == '__main__':
    home = Path(sys.argv[1])
    for fmt, columns, w, h in [('landscape', 3, 464, 261), ('portrait', 4, 270, 480)]:
        p = fmt+('-draft' if '--draft' in sys.argv else '')
        report = home/(p+('-preview' if '--preview' in sys.argv else '')+'.json')
        paths = [home/s['file'] for s in json.loads(report.read_text())['shots']]
        if paths:
            board(paths, min(columns, len(paths)), w, h, home/(p+'-preview.png'))
        if '--playback' in sys.argv:
            playback(home, p, *([6, 256, 144] if fmt == 'landscape' else [9, 144, 256]))

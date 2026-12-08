"""Re-time words when phrases map cleanly onto voiced segments.

Usage: python align3.py <data.json> <audio> '<json map: [[[phrase idx...],[segment idx...]], ...]>'
Words of each phrase group are spread over the voiced time of its segments by
syllable weight, then snapped to dips in the level curve (same as align2).
"""
import json
import sys
from pathlib import Path

import numpy as np

from align import HOP, level_db, load_audio, syllables

data_path, audio, mp = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
d = json.loads(Path(data_path).read_text())
db = level_db(load_audio(audio))
segs = [(a['s'], a['e']) for a in d['asr']]
words = d['words']
for phr, segi in mp:
    idx = [k for k, w in enumerate(words) if w['p'] in phr]
    parts = [segs[i] for i in segi]
    wts = np.array([0.4 + syllables(words[k]['w']) + 0.03 * len(words[k]['w']) for k in idx])
    # A short gap at each sentence end that is followed by another word.
    wts += np.array([0.5 if words[k]['w'][-1] in '.?!…:' and k != idx[-1] else 0 for k in idx])
    voiced = sum(e - s for s, e in parts)
    cum = np.concatenate([[0], np.cumsum(wts)]) / wts.sum() * voiced

    def at(t):
        for s, e in parts:
            if t <= e - s + 1e-9:
                return s + t
            t -= e - s
        return parts[-1][1]

    b = [at(t) for t in cum]
    for j in range(1, len(b) - 1):
        c = int(round(b[j] / HOP))
        lo, hi = max(c - 7, int(b[j - 1] / HOP) + 3), min(c + 7, len(db) - 1)
        if hi > lo:
            b[j] = (lo + int(np.argmin(db[lo:hi + 1]))) * HOP
    for j, k in enumerate(idx):
        words[k]['s'], words[k]['e'] = round(b[j], 3), round(b[j + 1], 3)
for pi, p in enumerate(d['phrases']):
    ws = [w for w in words if w['p'] == pi]
    p['s'], p['e'] = ws[0]['s'], ws[-1]['e']
Path(data_path).write_text(json.dumps(d, ensure_ascii=False, indent=1))
for p in d['phrases']:
    print(f"{p['s']:6.2f}-{p['e']:6.2f} {p['text']}")

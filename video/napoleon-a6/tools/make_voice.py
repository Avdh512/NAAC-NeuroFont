#!/usr/bin/env python3
"""Brian voice track for the Napoleon cut.

Reads voice/script.json, synthesises one MP3 per line with edge-tts
(en-US-BrianNeural), captures WordBoundary offsets, trims only the tail
silence, and assembles a 48 kHz mono voice.wav on the 60 s timeline.
Writes voice.json with display-word timings for the canvas captions.

The spoken rate is increased until the last line lands before 59.2 s, so
the fixed 30-shot / 60-second edit keeps its runtime.
"""
import asyncio, json, math, os, subprocess, sys, wave
from pathlib import Path
import numpy as np
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "voice"
SR = 48000
DURATION = 60.0
END_LIMIT = 59.15
VOICE = "en-US-BrianNeural"
RATES = ["+10%", "+16%", "+22%", "+28%"]


def decode(mp3: Path) -> np.ndarray:
    af = (
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.01,"
        "areverse"
    )
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp3), "-af", af,
         "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True,
    )
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode("utf-8", "replace"))
    return np.frombuffer(p.stdout, dtype="<i2").copy()


async def synth_line(line: dict, rate: str):
    text = line["text"]
    com = edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary")
    audio = bytearray()
    bounds = []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            bounds.append({
                "text": chunk.get("text", ""),
                "offset": int(chunk.get("offset", 0)),
                "duration": int(chunk.get("duration", 0)),
            })
    mp3 = VOICE_DIR / f"{line['id']}.mp3"
    mp3.write_bytes(bytes(audio))
    pcm = decode(mp3)
    dur = len(pcm) / SR
    start = int(line["target"] * SR)
    return pcm, dur, bounds, start


def fade(pcm: np.ndarray, ms=6) -> np.ndarray:
    n = min(int(SR * ms / 1000), len(pcm) // 2)
    if n <= 0:
        return pcm
    w = np.linspace(0.0, 1.0, n, dtype=np.float32)
    pcm = pcm.astype(np.float32)
    pcm[:n] *= w
    pcm[-n:] *= w[::-1]
    return pcm.astype(np.int16)


def place(lines, takes):
    t = 0.0
    placed = []
    for L, (_, dur, _, _) in zip(lines, takes):
        start = max(float(L["target"]), t + (0.06 if placed else 0.0))
        end = start + dur
        placed.append({**L, "start": start, "end": end, "dur": dur})
        t = end
    return placed


def word_times(text: str, bounds, start: float, dur: float):
    tokens = text.split()
    n = len(tokens)
    m = len(bounds)
    out = []
    if m == 0:
        # fall back to a letter-weighted spread
        lens = [len(t) + 1 for t in tokens]
        s = sum(lens)
        acc = start
        for tok, k in zip(tokens, lens):
            d = dur * k / s
            out.append({"w": tok, "t0": round(acc, 3), "t1": round(acc + d, 3)})
            acc += d
        return out
    for j, tok in enumerate(tokens):
        a = round(j * m / n)
        b = max(a + 1, round((j + 1) * m / n))
        seg = bounds[a:b]
        t0 = start + seg[0]["offset"] / 1e7
        t1 = start + (seg[-1]["offset"] + seg[-1]["duration"]) / 1e7
        t0 = max(start, min(t0, start + dur))
        t1 = max(t0 + 0.04, min(t1, start + dur))
        out.append({"w": tok, "t0": round(t0, 3), "t1": round(t1, 3)})
    return out


async def attempt(lines, rate):
    takes = []
    for L in lines:
        takes.append(await synth_line(L, rate))
    placed = place(lines, takes)
    last = placed[-1]["end"]
    return takes, placed, last


def main():
    script = json.loads((VOICE_DIR / "script.json").read_text(encoding="utf-8"))
    lines = script["lines"]
    chosen = None
    for rate in RATES:
        print(f"trying Brian at {rate} ...", flush=True)
        takes, placed, last = asyncio.run(attempt(lines, rate))
        print(f"  last line ends {last:.2f}s", flush=True)
        if last <= END_LIMIT:
            chosen = (rate, takes, placed, last)
            break
        if rate == RATES[-1]:
            chosen = (rate, takes, placed, last)
    rate, takes, placed, last = chosen

    # assemble
    buf = np.zeros(int(round(DURATION * SR)), dtype=np.int16)
    for P, (pcm, dur, bounds, _) in zip(placed, takes):
        s = int(round(P["start"] * SR))
        e = min(len(buf), s + len(pcm))
        if e > s:
            buf[s:e] = fade(pcm[: e - s])
    wav_path = VOICE_DIR / "voice.wav"
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(buf.tobytes())

    # voice.json for the build (display tokens + timings)
    out = {"duration": DURATION, "lead": float(script.get("lead", 0.35)), "tail": float(script.get("tail", 1.2)), "lines": []}
    timing = []
    for P, (pcm, dur, bounds, _) in zip(placed, takes):
        words = word_times(P["text"], bounds, P["start"], dur)
        out["lines"].append({
            "id": P["id"],
            "text": P["text"],
            "t0": round(P["start"], 3),
            "t1": round(P["end"], 3),
            "words": words,
        })
        timing.append({
            "id": P["id"], "target": P["target"], "start": round(P["start"], 3),
            "end": round(P["end"], 3), "dur": round(dur, 3),
        })
    (ROOT / "voice.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
    (VOICE_DIR / "timing.json").write_text(json.dumps({"rate": rate, "last_end": round(last, 3), "lines": timing}, indent=1), encoding="utf-8")
    print(f"voice: Brian {rate}, {len(placed)} lines, last end {last:.2f}s, wrote {wav_path.name}")


if __name__ == "__main__":
    main()

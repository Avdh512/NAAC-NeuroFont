#!/usr/bin/env python3
"""Procedural Amber Noir score for NAPOLEON 1812.

60 s, 48 kHz stereo. Low D-minor strings, a slow taiko pulse on the cuts,
wind, a clock, fire, cannon, ice and a final low chord. No library samples.
"""
import math
from pathlib import Path
import numpy as np
import wave

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
DUR = 60.0
N = int(SR * DUR)
RNG = np.random.default_rng(1812)
TAU = 2 * math.pi

L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)


def place(sig, t0, gain=1.0, pan=0.0):
    s = int(max(0, min(N, round(t0 * SR))))
    e = min(N, s + len(sig))
    if e <= s:
        return
    x = sig[: e - s] * gain
    a = (pan + 1) * 0.5
    L[s:e] += x * (1 - a * 0.35)
    R[s:e] += x * (0.65 + a * 0.35)


def fft_filter(x, lo=None, hi=None, slope=4):
    if len(x) < 8:
        return x
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1.0 / (1.0 + (lo / np.maximum(f, 1e-6)) ** slope)
    if hi:
        m *= 1.0 / (1.0 + (f / hi) ** slope)
    return np.fft.irfft(X * m, len(x))


def noise(n):
    return RNG.standard_normal(n)


def tone(freq, dur, amp=1.0, attack=0.02, decay=1.0, harm=5, detune=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = RNG.uniform(0, TAU)
    s = np.zeros(n)
    for k in range(1, harm + 1):
        f = freq * k * (1 + detune * (k / harm - 0.5))
        s += np.sin(TAU * f * t + ph * k) / (k ** 1.35)
    env = np.minimum(1, t / max(1e-3, attack)) * np.exp(-t / max(1e-3, decay))
    return s * env * amp


def pad(freqs, t0, dur, amp=0.1, attack=1.5, release=2.2, hi=1800):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for i, f in enumerate(freqs):
        for d in (-0.0018, 0, 0.0018):
            s += np.sin(TAU * f * (1 + d) * t + RNG.uniform(0, TAU)) / len(freqs)
    env = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / release)
    env = np.clip(env, 0, 1)
    s = fft_filter(s * env, lo=40, hi=hi)
    place(s, t0, amp, RNG.uniform(-0.25, 0.25))


def pluck(freq, t0, amp=0.2, decay=1.8, pan=0.0):
    s = tone(freq, decay * 2.2, amp, attack=0.005, decay=decay, harm=6)
    s = fft_filter(s, lo=120, hi=5200)
    place(s, t0, 1.0, pan)


def taiko(t0, amp=0.7, pitch=1.0):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 92 * pitch * np.exp(-t * 3.4) + 44 * pitch
    ph = TAU * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 4.8)
    skin = fft_filter(noise(n), hi=900) * np.exp(-t * 22) * 0.55
    place(body + skin, t0, amp, RNG.uniform(-0.2, 0.2))


def boom(t0, amp=0.9):
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 1.8) + 30
    ph = TAU * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 2.2)
    s += fft_filter(noise(n), lo=30, hi=500) * np.exp(-t * 5) * 0.8
    place(s, t0, amp, 0)


def tick(t0, amp=0.16, f=2400):
    n = int(0.04 * SR)
    t = np.arange(n) / SR
    s = np.sin(TAU * f * t) * np.exp(-t * 90)
    place(s, t0, amp, RNG.uniform(-0.4, 0.4))


def fire_bed(t0, dur, amp=0.18):
    n = int(dur * SR)
    base = fft_filter(noise(n), lo=300, hi=4200) * 0.12
    # crackles
    crack = np.zeros(n)
    count = int(dur * 18)
    for _ in range(count):
        i = int(RNG.uniform(0, n - 600))
        ln = int(RNG.uniform(80, 500))
        crack[i:i + ln] += noise(ln) * np.exp(-np.arange(ln) / (ln * 0.25)) * RNG.uniform(0.2, 1.0)
    crack = fft_filter(crack, lo=700, hi=7000)
    env = np.minimum(1, np.arange(n) / (0.3 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.5 * SR))
    place((base + crack) * env, t0, amp, 0.1)


def wind_bed():
    x = noise(N)
    x = fft_filter(x, lo=120, hi=1100)
    t = np.arange(N) / SR
    env = 0.45 + 0.22 * np.sin(TAU * 0.045 * t) + 0.12 * np.sin(TAU * 0.11 * t + 1.3)
    env *= 0.55 + 0.45 * np.minimum(1, t / 3) * np.minimum(1, (DUR - t) / 2)
    return x * env


def delay(x, d=0.31, fb=0.34, mix=0.22, taps=5):
    out = x.copy()
    k = int(d * SR)
    for i in range(1, taps + 1):
        out[k * i:] += x[:-k * i] * (fb ** i) * mix
    return out


# ---- harmonic bed -------------------------------------------------------
chords = [
    ([73.42, 87.31, 110.0, 146.83], 0.0, 9.0),      # Dm
    ([73.42, 87.31, 110.0, 146.83], 8.0, 9.0),
    ([58.27, 73.42, 87.31, 116.54], 16.0, 9.0),     # Bb
    ([49.00, 58.27, 73.42, 98.00], 24.0, 9.0),      # Gm
    ([73.42, 87.31, 110.0, 146.83], 32.0, 9.0),
    ([58.27, 73.42, 87.31, 116.54], 40.0, 9.0),
    ([55.00, 69.30, 82.41, 110.0], 48.0, 8.0),      # A
    ([73.42, 87.31, 110.0, 146.83], 55.5, 4.5),
]
for f, t0, d in chords:
    pad(f, t0, d, amp=0.13, attack=1.2, release=2.4, hi=1200)
    pad([x * 2 for x in f], t0, d, amp=0.035, attack=2.0, release=2.8, hi=3000)

# low drone, continuous
drone = tone(36.71, DUR, 0.10, attack=2.0, decay=90, harm=3) + tone(55.0, DUR, 0.05, attack=3.0, decay=90, harm=2)
place(drone, 0, 1.0, 0)

# sparse minor motif: D F A C D
motif = [293.66, 349.23, 440.0, 523.25, 587.33]
times = [0.9, 3.2, 6.0, 9.1, 12.6, 15.2, 18.6, 22.3, 26.1, 30.2, 34.4, 38.0, 41.7, 45.2, 48.9, 52.4, 55.0]
for i, t0 in enumerate(times):
    f = motif[(i * 2) % len(motif)]
    pluck(f, t0, 0.16 + 0.03 * (i % 3), 2.2, RNG.uniform(-0.35, 0.35))

# ---- pulse --------------------------------------------------------------
for i in range(30):
    t0 = i * 2.0
    amp = 0.26 if i % 5 else 0.34
    taiko(t0, amp, 1.0 if i % 5 else 0.85)
for t0, amp in [(16.0, 0.8), (20.0, 0.7), (28.0, 0.85), (32.0, 0.9), (42.0, 0.9), (44.0, 0.7), (58.0, 0.85)]:
    taiko(t0, amp, 0.8)
for t0 in [12.0, 42.0]:
    boom(t0, 0.55)

# clock in the five-week wait
for i in range(10):
    tick(18.0 + i * 0.5, 0.10 if i % 2 else 0.15, 2100)

# fire, ice, paper, riser
fire_bed(16.0, 4.0, 0.20)
fire_bed(30.0, 3.0, 0.10)
# ice crack
n = int(0.5 * SR)
t = np.arange(n) / SR
ice = fft_filter(noise(n), lo=900, hi=8000) * np.exp(-t * 14)
place(ice, 28.2, 0.35, 0.3)
# paper flips
for t0 in [50.1, 50.7, 51.2, 51.8]:
    n = int(0.26 * SR)
    env = np.exp(-np.arange(n) / (0.05 * SR))
    place(fft_filter(noise(n), lo=1200, hi=7500) * env, t0, 0.25, -0.2)
# riser into the final card
n = int(2.2 * SR)
t = np.arange(n) / SR
rise = fft_filter(noise(n), lo=300, hi=5000) * (t / t[-1]) ** 2
place(rise, 55.8, 0.28, 0)
# final low chord bloom
pad([36.71, 73.42, 87.31, 110.0], 58.0, 2.0, amp=0.22, attack=0.15, release=0.9, hi=1800)
taiko(58.0, 1.0, 0.72)

# ---- mix ----------------------------------------------------------------
w = wind_bed()
L += w * 0.20
R += w * 0.20
# a little stereo movement
L = delay(L, 0.27, 0.28, 0.16, 4)
R = delay(R, 0.33, 0.28, 0.16, 4)
# gentle low cut and top air
L = fft_filter(L, lo=26, hi=15000)
R = fft_filter(R, lo=26, hi=15000)
# soft clip and normalise
mix = np.stack([L, R], axis=1)
mix = np.tanh(mix * 0.85) / np.tanh(0.85)
peak = np.max(np.abs(mix))
mix = mix / max(1e-9, peak) * 0.86
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")

out = ROOT / "audio" / "score.wav"
with wave.open(str(out), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())
print(f"score: {out} {DUR:.1f}s stereo {SR} Hz, peak {20*math.log10(peak):.2f} dBFS")

"""Reads [{"text", "wav", "pace"}] as JSON from stdin and speaks every text with Piper."""

import json
import sys
import wave

from piper_tts import PiperVoice, SynthesisConfig

# noise_w_scale=0: no random rhythm, so every run gives the same length.
voice = PiperVoice.load(sys.argv[1])
for job in json.loads(sys.stdin.buffer.read().decode("utf-8")):
    with wave.open(job["wav"], "wb") as file:
        voice.synthesize_wav(job["text"], file, SynthesisConfig(length_scale=job["pace"], noise_w_scale=0))

#!/usr/bin/env python3
"""
Gera os arquivos .mp3 faltantes em public/audio/ a partir de src/data/packs.ts
usando edge-tts (vozes neurais alemãs distintas) + ffmpeg/pydub para diálogos.

Uso:
  python3 scripts/generate-audio.py            # gera apenas os .mp3 faltantes
  python3 scripts/generate-audio.py --force    # regera todos os .mp3

Requisitos:
  pip install edge-tts
  ffmpeg no PATH (ou: pip install pydub)
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACKS_TS = ROOT / "src" / "data" / "packs.ts"
PUBLIC_DIR = ROOT / "public"

VOICE_PHRASE = "de-DE-ConradNeural"
VOICE_BY_SPEAKER = {
    "voce": "de-DE-ConradNeural",
    "colega": "de-DE-KatjaNeural",
    "rh": "de-DE-KatjaNeural",
}
PAUSE_MS = 450


def load_packs() -> list[dict]:
    """Carrega src/data/packs.ts via Node (--experimental-strip-types) para usar a fonte única."""
    cmd = [
        "node",
        "--experimental-strip-types",
        "-e",
        (
            f"import {{ activePacks }} from {json.dumps(str(PACKS_TS))};"
            "console.log(JSON.stringify(activePacks));"
        ),
    ]
    proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Falha ao ler packs.ts via Node:\n{proc.stderr}")
    return json.loads(proc.stdout)


def check_dependencies() -> str:
    try:
        import edge_tts  # noqa: F401
    except ImportError:
        sys.exit(
            "ERRO: módulo 'edge-tts' não instalado.\n"
            "Instale com: pip install edge-tts"
        )

    if shutil.which("ffmpeg"):
        return "ffmpeg"

    try:
        import pydub  # noqa: F401

        return "pydub"
    except ImportError:
        sys.exit(
            "ERRO: nem 'ffmpeg' nem 'pydub' estão disponíveis para montar diálogos.\n"
            "Instale ffmpeg (ex.: apt/brew install ffmpeg) ou 'pip install pydub'."
        )


async def synthesize_to_file(text: str, voice: str, out_path: Path) -> None:
    import edge_tts

    out_path.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text=text, voice=voice)
    await communicate.save(str(out_path))


def concat_with_ffmpeg(segment_paths: list[Path], out_path: Path, pause_ms: int) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        silence_path = tmp_dir / "silence.mp3"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=24000:cl=mono",
                "-t",
                f"{pause_ms / 1000:.3f}",
                "-q:a",
                "4",
                str(silence_path),
            ],
            check=True,
            capture_output=True,
        )

        list_file = tmp_dir / "concat.txt"
        lines: list[str] = []
        for idx, seg in enumerate(segment_paths):
            lines.append(f"file '{seg}'")
            if idx < len(segment_paths) - 1:
                lines.append(f"file '{silence_path}'")
        list_file.write_text("\n".join(lines), encoding="utf-8")

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
                "-c:a",
                "libmp3lame",
                "-q:a",
                "4",
                str(out_path),
            ],
            check=True,
            capture_output=True,
        )


def concat_with_pydub(segment_paths: list[Path], out_path: Path, pause_ms: int) -> None:
    from pydub import AudioSegment

    out_path.parent.mkdir(parents=True, exist_ok=True)
    combined = AudioSegment.empty()
    pause = AudioSegment.silent(duration=pause_ms)
    for idx, seg in enumerate(segment_paths):
        combined += AudioSegment.from_file(seg, format="mp3")
        if idx < len(segment_paths) - 1:
            combined += pause
    combined.export(out_path, format="mp3")


async def generate_dialogue(
    dialogue: dict, out_path: Path, joiner: str
) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        segments: list[Path] = []
        for i, line in enumerate(dialogue.get("lines", [])):
            speaker = line.get("speaker", "voce")
            voice = VOICE_BY_SPEAKER.get(speaker, VOICE_PHRASE)
            seg_path = tmp_dir / f"line-{i:02d}.mp3"
            await synthesize_to_file(line["de"], voice, seg_path)
            segments.append(seg_path)

        if not segments:
            return

        if joiner == "ffmpeg":
            concat_with_ffmpeg(segments, out_path, PAUSE_MS)
        else:
            concat_with_pydub(segments, out_path, PAUSE_MS)


async def main() -> None:
    parser = argparse.ArgumentParser(description="Gera áudios MP3 a partir de src/data/packs.ts")
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regera mesmo os arquivos .mp3 que já existem em public/audio/",
    )
    args = parser.parse_args()

    joiner = check_dependencies()
    packs = load_packs()

    generated = 0
    skipped = 0

    for pack in packs:
        for phrase in pack.get("phrases", []):
            rel_audio = phrase["audio"].lstrip("/")
            out_path = PUBLIC_DIR / rel_audio
            if out_path.exists() and not args.force:
                skipped += 1
                continue
            print(f"[frase] {phrase['id']} -> public/{rel_audio}")
            await synthesize_to_file(phrase["de"], VOICE_PHRASE, out_path)
            generated += 1

        for dialogue in pack.get("dialogues", []):
            rel_audio = dialogue["audio"].lstrip("/")
            out_path = PUBLIC_DIR / rel_audio
            if out_path.exists() and not args.force:
                skipped += 1
                continue
            print(f"[diálogo] {dialogue['id']} -> public/{rel_audio}")
            await generate_dialogue(dialogue, out_path, joiner)
            generated += 1

    print(f"\nConcluído. Gerados: {generated} | Ignorados (já existiam): {skipped}")


if __name__ == "__main__":
    asyncio.run(main())

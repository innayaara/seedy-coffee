"""Menguji pipeline training end-to-end dengan data sintetis di folder sementara."""

import subprocess
import sys
from pathlib import Path

import joblib

from app.services.intent_service import IntentService

SERVICE_DIR = Path(__file__).resolve().parents[1]

ROWS = [
    ("halo", "sapaan"),
    ("hai selamat pagi", "sapaan"),
    ("selamat siang", "sapaan"),
    ("jam berapa buka", "tanya_jam_operasional"),
    ("buka sampai jam berapa", "tanya_jam_operasional"),
    ("jam operasional hari ini", "tanya_jam_operasional"),
    ("alamat dimana", "tanya_lokasi"),
    ("lokasi kedai dimana", "tanya_lokasi"),
    ("dimana letaknya", "tanya_lokasi"),
]


def _write_csv(path: Path, rows) -> None:
    path.write_text(
        "text,intent\n" + "\n".join(f"{t},{i}" for t, i in rows) + "\n", encoding="utf-8"
    )


def test_train_menghasilkan_model_yang_bisa_dimuat_dan_dipakai(tmp_path):
    train, test, out = tmp_path / "train.csv", tmp_path / "test.csv", tmp_path / "model.joblib"
    _write_csv(train, ROWS)
    _write_csv(test, ROWS[:3])

    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "app.ml.train",
            "--train",
            str(train),
            "--test",
            str(test),
            "--out",
            str(out),
        ],
        cwd=SERVICE_DIR,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    assert out.exists() and out.with_suffix(".metrics.json").exists()
    assert "pipeline" in joblib.load(out)

    service = IntentService()
    service.load(out)
    assert service.is_loaded
    prediction = service.predict("jam berapa kedai buka")
    assert prediction.intent == "tanya_jam_operasional"
    assert 0.0 < prediction.confidence <= 1.0


def test_train_menolak_intent_di_luar_taksonomi(tmp_path):
    train = tmp_path / "train.csv"
    _write_csv(train, [("halo", "intent_ngawur"), ("hai", "sapaan")])
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "app.ml.train",
            "--train",
            str(train),
            "--out",
            str(tmp_path / "m.joblib"),
        ],
        cwd=SERVICE_DIR,
        capture_output=True,
        text=True,
    )
    assert result.returncode != 0
    assert "taksonomi" in (result.stderr + result.stdout)


def test_train_dengan_dataset_kosong_memberi_pesan_jelas(tmp_path):
    train = tmp_path / "train.csv"
    _write_csv(train, [])
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "app.ml.train",
            "--train",
            str(train),
            "--out",
            str(tmp_path / "m.joblib"),
        ],
        cwd=SERVICE_DIR,
        capture_output=True,
        text=True,
    )
    assert result.returncode != 0
    assert "belum cukup" in (result.stderr + result.stdout)

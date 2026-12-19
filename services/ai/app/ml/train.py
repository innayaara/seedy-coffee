"""Melatih model klasifikasi intent (TF-IDF kata + karakter, Logistic Regression).

Pemakaian (dari folder services/ai, venv aktif):
    python -m app.ml.train
    python -m app.ml.train --train ../../data/processed/intents_train.csv --out models/intent_model_v1.joblib

Dataset: CSV dengan kolom text,intent (lihat docs/data/data-dictionary.md).
"""

import argparse
import csv
import json
import sys
from datetime import UTC, datetime
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.pipeline import FeatureUnion, Pipeline

from app.core.config import REPO_ROOT, SERVICE_DIR
from app.ml.intents import ALL_INTENTS
from app.ml.preprocessing import normalize_text

DEFAULT_TRAIN = REPO_ROOT / "data" / "processed" / "intents_train.csv"
DEFAULT_TEST = REPO_ROOT / "data" / "processed" / "intents_test.csv"
DEFAULT_OUT = SERVICE_DIR / "models" / "intent_model_v1.joblib"
MODEL_VERSION = "v1"

def read_dataset(path: Path) -> tuple[list[str], list[str]]:
    if not path.exists():
        raise SystemExit(f"File dataset tidak ditemukan: {path}")

    texts: list[str] = []
    labels: list[str] = []
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames or not {"text", "intent"} <= set(reader.fieldnames):
            raise SystemExit(f"{path.name} wajib memiliki kolom: text,intent")
        for line_no, row in enumerate(reader, start=2):
            text, intent = (row["text"] or "").strip(), (row["intent"] or "").strip()
            if not text or not intent:
                continue
            if intent not in ALL_INTENTS:
                raise SystemExit(
                    f"{path.name} baris {line_no}: intent '{intent}' tidak ada di taksonomi "
                    f"(lihat docs/contracts/intent-taxonomy.md)"
                )
            texts.append(normalize_text(text))
            labels.append(intent)
    return texts, labels

def build_features() -> FeatureUnion:
    """TF-IDF kata (unigram+bigram) digabung TF-IDF karakter 2-5. Fitur karakter membuat model
    tahan terhadap singkatan dan salah ketik ("kfe", "fench fries") yang umum di chat pelanggan."""
    return FeatureUnion(
        [
            ("kata", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)),
            ("karakter", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True)),
        ]
    )

def build_pipeline() -> Pipeline:
    return Pipeline(
        [
            ("tfidf", build_features()),
            # LogisticRegression dipilih karena menyediakan predict_proba untuk confidence.
            # C=10: dengan C=1 (default) confidence terlalu rendah dan pertanyaan sah ikut ditolak.
            ("clf", LogisticRegression(C=10, max_iter=3000, class_weight="balanced")),
        ]
    )

def main() -> None:
    parser = argparse.ArgumentParser(description="Latih model intent Asisten Seedy")
    parser.add_argument("--train", type=Path, default=DEFAULT_TRAIN)
    parser.add_argument("--test", type=Path, default=DEFAULT_TEST)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()

    x_train, y_train = read_dataset(args.train)
    if len(set(y_train)) < 2:
        raise SystemExit(
            f"Data latih belum cukup ({len(y_train)} baris, {len(set(y_train))} intent). "
            "Isi data/processed/intents_train.csv minimal 2 intent berbeda."
        )

    pipeline = build_pipeline()
    pipeline.fit(x_train, y_train)

    metrics: dict = {"train_samples": len(y_train), "classes": sorted(set(y_train))}
    if args.test.exists():
        x_test, y_test = read_dataset(args.test)
        if y_test:
            predicted = pipeline.predict(x_test)
            report = classification_report(y_test, predicted, output_dict=True, zero_division=0)
            metrics["test_samples"] = len(y_test)
            metrics["accuracy"] = report["accuracy"]
            metrics["macro_f1"] = report["macro avg"]["f1-score"]
            print(classification_report(y_test, predicted, zero_division=0))

    args.out.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "pipeline": pipeline,
            "version": MODEL_VERSION,
            "trained_at": datetime.now(UTC).isoformat(),
            "labels": list(pipeline.classes_),
        },
        args.out,
    )
    metrics_path = args.out.with_suffix(".metrics.json")
    metrics_path.write_text(json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Model disimpan: {args.out}\nMetrik: {metrics_path}")

if __name__ == "__main__":
    try:
        main()
    except BrokenPipeError:
        sys.exit(1)

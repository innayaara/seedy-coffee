"""Evaluasi model yang sudah dilatih pada data uji.

Pemakaian: python -m app.ml.evaluate [--test ../../data/processed/intents_test.csv]
"""

import argparse
from pathlib import Path

from sklearn.metrics import classification_report, confusion_matrix

from app.core.config import get_settings
from app.ml.train import DEFAULT_TEST, read_dataset
from app.services.intent_service import IntentService


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluasi model intent")
    parser.add_argument("--test", type=Path, default=DEFAULT_TEST)
    args = parser.parse_args()

    service = IntentService()
    service.load(get_settings().resolved_model_path)
    if not service.is_loaded:
        raise SystemExit("Model belum ada. Jalankan dulu: python -m app.ml.train")

    texts, labels = read_dataset(args.test)
    if not labels:
        raise SystemExit("Data uji kosong.")

    predicted = [service.predict_normalized(t).intent for t in texts]
    print(classification_report(labels, predicted, zero_division=0))
    classes = sorted(set(labels) | set(predicted))
    print("Confusion matrix (urutan kelas):", classes)
    print(confusion_matrix(labels, predicted, labels=classes))


if __name__ == "__main__":
    main()

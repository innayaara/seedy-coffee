"""Membandingkan 3 model klasifikasi intent dengan metrik yang sama (macro-F1).

Pemakaian (dari folder services/ai):
    python -m app.ml.compare
Output: docs/ml/model-comparison.md di root repo (tabel + alasan pemilihan model, isi alasan manual).
"""

import argparse
from pathlib import Path

from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

from app.core.config import REPO_ROOT
from app.ml.train import DEFAULT_TEST, DEFAULT_TRAIN, read_dataset

DEFAULT_OUT = REPO_ROOT / "docs" / "ml" / "model-comparison.md"

def candidates() -> dict[str, Pipeline]:
    def tfidf() -> TfidfVectorizer:
        return TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)

    return {
        "Logistic Regression": Pipeline(
            [("tfidf", tfidf()), ("clf", LogisticRegression(C=10, max_iter=2000, class_weight="balanced"))]
        ),
        "Linear SVM (terkalibrasi)": Pipeline(
            [
                ("tfidf", tfidf()),
                ("clf", CalibratedClassifierCV(LinearSVC(class_weight="balanced"), cv=3)),
            ]
        ),
        "Complement Naive Bayes": Pipeline([("tfidf", tfidf()), ("clf", ComplementNB())]),
    }

def main() -> None:
    parser = argparse.ArgumentParser(description="Bandingkan model intent")
    parser.add_argument("--train", type=Path, default=DEFAULT_TRAIN)
    parser.add_argument("--test", type=Path, default=DEFAULT_TEST)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()

    x_train, y_train = read_dataset(args.train)
    x_test, y_test = read_dataset(args.test)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    rows, per_intent = [], {}
    for name, pipe in candidates().items():
        cv_scores = cross_val_score(pipe, x_train, y_train, cv=cv, scoring="f1_macro")
        pipe.fit(x_train, y_train)
        predicted = pipe.predict(x_test)
        rows.append((name, cv_scores.mean(), cv_scores.std(), f1_score(y_test, predicted, average="macro")))
        per_intent[name] = classification_report(y_test, predicted, zero_division=0)

    rows.sort(key=lambda r: r[3], reverse=True)
    lines = [
        "# Perbandingan model klasifikasi intent",
        "",
        f"Data latih: {len(y_train)} kalimat, data uji: {len(y_test)} kalimat. Fitur: TF-IDF unigram+bigram.",
        "Metrik utama: macro-F1 (setiap intent berbobot sama, jadi intent kecil tidak tertutup intent besar).",
        "",
        "| Model | CV macro-F1 (5-fold, rata-rata) | Simpangan | Test macro-F1 |",
        "| --- | --- | --- | --- |",
    ]
    lines += [f"| {n} | {m:.3f} | {s:.3f} | {t:.3f} |" for n, m, s, t in rows]
    lines += ["", "## Laporan per intent (data uji)", ""]
    for name, rep in per_intent.items():
        lines += [f"### {name}", "", "```", rep.rstrip(), "```", ""]
    lines += [
        "## Alasan pemilihan model",
        "",
        "TODO (diisi AI Engineer setelah dataset Data Science dipakai): sebutkan model terpilih,",
        "selisih skor, dan alasan lain (kebutuhan predict_proba untuk confidence, kecepatan, ukuran).",
        "",
    ]
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text("\n".join(lines), encoding="utf-8")
    for n, m, s, t in rows:
        print(f"{n:28s} cv={m:.3f}±{s:.3f} test={t:.3f}")
    print(f"Ditulis: {args.out}")

if __name__ == "__main__":
    main()

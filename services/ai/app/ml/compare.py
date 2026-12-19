"""Membandingkan 3 model klasifikasi intent dengan fitur dan metrik yang sama (macro-F1).

Pemakaian (dari folder services/ai):
    python -m app.ml.compare
Output: docs/ml/model-comparison.md di root repo.

Evaluasi memakai data uji dari Data Science (tulisan tangan, tidak pernah dipakai untuk melatih).
Laporan memuat: (1) perbandingan model, (2) pengaruh augmentasi data, (3) laporan per intent.
CV pada data latih sengaja tidak dilaporkan: data latih DS banyak berisi template yang nyaris kembar,
sehingga skor CV tampak sangat tinggi dan menyesatkan (lihat penjelasan di README).
"""

import argparse
import csv
from pathlib import Path

from sklearn.calibration import CalibratedClassifierCV
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

from app.core.config import REPO_ROOT
from app.ml.preprocessing import normalize_text
from app.ml.train import DEFAULT_TEST, DEFAULT_TRAIN, build_features

DEFAULT_OUT = REPO_ROOT / "docs" / "ml" / "model-comparison.md"

# Pemetaan balik ke 5 intent kasar milik Data Science, untuk membandingkan dengan label asli mereka
COARSE = {
    "tanya_menu": "menu_harga", "tanya_harga": "menu_harga", "tanya_rekomendasi": "menu_harga",
    "tanya_lokasi": "info_usaha", "tanya_jam_operasional": "info_usaha", "tanya_cara_pesan": "info_usaha",
    "tanya_promo": "promo", "keluhan": "keluhan_saran", "sapaan": "lainnya", "di_luar_konteks": "lainnya",
}

def candidates() -> dict[str, Pipeline]:
    return {
        "Logistic Regression": Pipeline(
            [("tfidf", build_features()),
             ("clf", LogisticRegression(C=10, max_iter=3000, class_weight="balanced"))]
        ),
        "Linear SVM (terkalibrasi)": Pipeline(
            [("tfidf", build_features()),
             ("clf", CalibratedClassifierCV(LinearSVC(class_weight="balanced"), cv=3))]
        ),
        "Complement Naive Bayes": Pipeline([("tfidf", build_features()), ("clf", ComplementNB())]),
    }

def read_rows(path: Path) -> list[dict]:
    with path.open(encoding="utf-8", newline="") as f:
        return [r for r in csv.DictReader(f) if (r["text"] or "").strip() and (r["intent"] or "").strip()]

def evaluate(pipe: Pipeline, train: list[dict], test: list[dict]) -> dict:
    pipe.fit([normalize_text(r["text"]) for r in train], [r["intent"] for r in train])
    predicted = pipe.predict([normalize_text(r["text"]) for r in test])
    truth = [r["intent"] for r in test]
    result = {
        "macro_f1": f1_score(truth, predicted, average="macro"),
        "accuracy": accuracy_score(truth, predicted),
        "report": classification_report(truth, predicted, zero_division=0),
    }
    if test and test[0].get("intent_ds"):
        result["macro_f1_ds"] = f1_score(
            [r["intent_ds"] for r in test], [COARSE[p] for p in predicted], average="macro"
        )
    return result

def main() -> None:
    parser = argparse.ArgumentParser(description="Bandingkan model intent")
    parser.add_argument("--train", type=Path, default=DEFAULT_TRAIN)
    parser.add_argument("--test", type=Path, default=DEFAULT_TEST)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()

    train, test = read_rows(args.train), read_rows(args.test)
    ds_only = [r for r in train if (r.get("source") or "").startswith("ds_")]
    has_ds_label = bool(test and test[0].get("intent_ds"))

    full, base = {}, {}
    for name in candidates():
        full[name] = evaluate(candidates()[name], train, test)
        if ds_only and len(ds_only) < len(train):
            base[name] = evaluate(candidates()[name], ds_only, test)

    lines = [
        "# Perbandingan model klasifikasi intent", "",
        f"Data latih: {len(train)} kalimat. Data uji: {len(test)} kalimat (dipisahkan, tidak dipakai melatih).",
        "Fitur: TF-IDF kata (unigram+bigram) digabung TF-IDF karakter 2-5. Fitur dan preprocessing sama untuk semua model.",
        "Metrik utama: macro-F1 (setiap intent berbobot sama, jadi intent kecil tidak tertutup intent besar).", "",
        "## 1. Perbandingan model (data uji)", "",
    ]
    head = "| Model | Test macro-F1 (10 intent) | Accuracy |"
    sep = "| --- | --- | --- |"
    if has_ds_label:
        head += " Test macro-F1 (5 intent label DS) |"
        sep += " --- |"
    lines += [head, sep]
    for name, r in sorted(full.items(), key=lambda kv: kv[1]["macro_f1"], reverse=True):
        row = f"| {name} | {r['macro_f1']:.3f} | {r['accuracy']:.3f} |"
        if has_ds_label:
            row += f" {r['macro_f1_ds']:.3f} |"
        lines.append(row)

    if base:
        lines += ["", "## 2. Pengaruh augmentasi data", "",
                  f"Data DS saja: {len(ds_only)} kalimat. Data DS + augmentasi AI Engineer: {len(train)} kalimat.",
                  "Data uji sama (tulisan tangan DS).", "",
                  "| Model | Hanya data DS | DS + augmentasi | Selisih |", "| --- | --- | --- | --- |"]
        for name in full:
            a, b = base[name]["macro_f1"], full[name]["macro_f1"]
            lines.append(f"| {name} | {a:.3f} | {b:.3f} | {b - a:+.3f} |")

    lines += ["", "## 3. Laporan per intent (data uji)", ""]
    for name, r in full.items():
        lines += [f"### {name}", "", "```", r["report"].rstrip(), "```", ""]
    lines += ["Alasan pemilihan model dan penjelasannya ada di README utama, bagian 5.", ""]

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text("\n".join(lines), encoding="utf-8")
    for name, r in full.items():
        extra = f" label-DS={r['macro_f1_ds']:.3f}" if has_ds_label else ""
        aug = f" (DS saja {base[name]['macro_f1']:.3f})" if base else ""
        print(f"{name:28s} macroF1={r['macro_f1']:.3f} acc={r['accuracy']:.3f}{extra}{aug}")
    print(f"Ditulis: {args.out}")

if __name__ == "__main__":
    main()

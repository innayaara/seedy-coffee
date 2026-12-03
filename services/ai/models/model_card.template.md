# Model card: intent classifier

| Item | Isi |
|---|---|
| Versi | v1 |
| Tanggal latih | YYYY-MM-DD |
| Dilatih oleh | (nama) |
| Algoritma | TF-IDF (1-2 gram) + Logistic Regression |
| Dataset latih | `data/processed/intents_train.csv` (versi/commit: ...) |
| Dataset uji | `data/processed/intents_test.csv` |
| Jumlah data latih / uji | ... / ... |
| Versi scikit-learn | ... |
| Kamus slang | `data/dictionary/slang_normalization.csv` (commit: ...) |
| Ambang confidence | `INTENT_CONFIDENCE_THRESHOLD` = ... (alasan: ...) |

## Metrik pada data uji

| Intent | Precision | Recall | F1 | Jumlah |
|---|---|---|---|---|
| ... | | | | |

Accuracy: ... · Macro F1: ...

## Keterbatasan yang diketahui

- ...

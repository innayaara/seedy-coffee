# Model intent

Model hasil `python -m app.ml.train` disimpan di sini (default: `intent_model_v1.joblib`
beserta `intent_model_v1.metrics.json`).

- File `.joblib` adalah pickle. **Hanya muat model dari sumber tepercaya** (repo ini).
- Versi scikit-learn saat melatih dan saat menjalankan service harus sama (dikunci di `requirements.txt`).
- Model kecil boleh di-commit. Jika lebih dari ~10 MB, simpan sebagai GitHub Release asset dan
  tulis tautannya di `model_card.md`.
- Untuk setiap model baru, salin `model_card.template.md` menjadi `model_card.md` dan isi.

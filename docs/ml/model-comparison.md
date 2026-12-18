# Perbandingan model klasifikasi intent

Data latih: 559 kalimat, data uji: 111 kalimat. Fitur: TF-IDF unigram+bigram.
Metrik utama: macro-F1 (setiap intent berbobot sama, jadi intent kecil tidak tertutup intent besar).

| Model | CV macro-F1 (5-fold, rata-rata) | Simpangan | Test macro-F1 |
| --- | --- | --- | --- |
| Logistic Regression | 0.818 | 0.026 | 0.796 |
| Linear SVM (terkalibrasi) | 0.813 | 0.028 | 0.784 |
| Complement Naive Bayes | 0.799 | 0.059 | 0.741 |

## Laporan per intent (data uji)

### Logistic Regression

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.43      0.55      0.48        11
              keluhan       0.85      0.79      0.81        14
               sapaan       1.00      0.71      0.83         7
     tanya_cara_pesan       0.67      0.89      0.76         9
          tanya_harga       0.75      0.67      0.71         9
tanya_jam_operasional       1.00      1.00      1.00         8
         tanya_lokasi       0.75      0.82      0.78        11
           tanya_menu       0.86      0.78      0.82        23
          tanya_promo       1.00      1.00      1.00         8
    tanya_rekomendasi       0.80      0.73      0.76        11

             accuracy                           0.78       111
            macro avg       0.81      0.79      0.80       111
         weighted avg       0.80      0.78      0.79       111
```

### Linear SVM (terkalibrasi)

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.43      0.55      0.48        11
              keluhan       0.85      0.79      0.81        14
               sapaan       1.00      0.71      0.83         7
     tanya_cara_pesan       0.73      0.89      0.80         9
          tanya_harga       0.71      0.56      0.62         9
tanya_jam_operasional       1.00      1.00      1.00         8
         tanya_lokasi       0.75      0.82      0.78        11
           tanya_menu       0.82      0.78      0.80        23
          tanya_promo       0.89      1.00      0.94         8
    tanya_rekomendasi       0.80      0.73      0.76        11

             accuracy                           0.77       111
            macro avg       0.80      0.78      0.78       111
         weighted avg       0.79      0.77      0.78       111
```

### Complement Naive Bayes

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.42      0.45      0.43        11
              keluhan       0.91      0.71      0.80        14
               sapaan       1.00      0.57      0.73         7
     tanya_cara_pesan       0.70      0.78      0.74         9
          tanya_harga       0.70      0.78      0.74         9
tanya_jam_operasional       0.89      1.00      0.94         8
         tanya_lokasi       0.75      0.82      0.78        11
           tanya_menu       0.70      0.70      0.70        23
          tanya_promo       0.80      1.00      0.89         8
    tanya_rekomendasi       0.70      0.64      0.67        11

             accuracy                           0.73       111
            macro avg       0.76      0.74      0.74       111
         weighted avg       0.74      0.73      0.73       111
```

## Alasan pemilihan model

TODO (diisi AI Engineer setelah dataset Data Science dipakai): sebutkan model terpilih,
selisih skor, dan alasan lain (kebutuhan predict_proba untuk confidence, kecepatan, ukuran).

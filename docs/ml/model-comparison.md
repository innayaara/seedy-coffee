# Perbandingan model klasifikasi intent

Data latih: 1133 kalimat. Data uji: 120 kalimat (dipisahkan, tidak dipakai melatih).
Fitur: TF-IDF kata (unigram+bigram) digabung TF-IDF karakter 2-5. Fitur dan preprocessing sama untuk semua model.
Metrik utama: macro-F1 (setiap intent berbobot sama, jadi intent kecil tidak tertutup intent besar).

## 1. Perbandingan model (data uji)

| Model | Test macro-F1 (10 intent) | Accuracy | Test macro-F1 (5 intent label DS) |
| --- | --- | --- | --- |
| Complement Naive Bayes | 0.802 | 0.808 | 0.831 |
| Logistic Regression | 0.792 | 0.825 | 0.850 |
| Linear SVM (terkalibrasi) | 0.771 | 0.783 | 0.819 |

## 2. Pengaruh augmentasi data

Data DS saja: 480 kalimat. Data DS + augmentasi AI Engineer: 1133 kalimat.
Data uji sama (tulisan tangan DS).

| Model | Hanya data DS | DS + augmentasi | Selisih |
| --- | --- | --- | --- |
| Logistic Regression | 0.639 | 0.792 | +0.153 |
| Linear SVM (terkalibrasi) | 0.626 | 0.771 | +0.145 |
| Complement Naive Bayes | 0.575 | 0.802 | +0.227 |

## 3. Laporan per intent (data uji)

### Logistic Regression

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.76      0.76      0.76        21
              keluhan       0.90      0.75      0.82        24
               sapaan       1.00      0.33      0.50         3
     tanya_cara_pesan       0.90      0.90      0.90        10
          tanya_harga       0.70      1.00      0.82         7
tanya_jam_operasional       1.00      1.00      1.00         5
         tanya_lokasi       0.60      0.67      0.63         9
           tanya_menu       0.83      0.77      0.80        13
          tanya_promo       0.96      0.96      0.96        24
    tanya_rekomendasi       0.57      1.00      0.73         4

             accuracy                           0.82       120
            macro avg       0.82      0.81      0.79       120
         weighted avg       0.84      0.82      0.82       120
```

### Linear SVM (terkalibrasi)

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.83      0.71      0.77        21
              keluhan       0.89      0.67      0.76        24
               sapaan       1.00      0.67      0.80         3
     tanya_cara_pesan       0.88      0.70      0.78        10
          tanya_harga       0.64      1.00      0.78         7
tanya_jam_operasional       1.00      1.00      1.00         5
         tanya_lokasi       0.55      0.67      0.60         9
           tanya_menu       0.69      0.69      0.69        13
          tanya_promo       0.96      0.96      0.96        24
    tanya_rekomendasi       0.40      1.00      0.57         4

             accuracy                           0.78       120
            macro avg       0.78      0.81      0.77       120
         weighted avg       0.82      0.78      0.79       120
```

### Complement Naive Bayes

```
                       precision    recall  f1-score   support

      di_luar_konteks       0.93      0.62      0.74        21
              keluhan       0.83      0.79      0.81        24
               sapaan       1.00      1.00      1.00         3
     tanya_cara_pesan       0.82      0.90      0.86        10
          tanya_harga       0.78      1.00      0.88         7
tanya_jam_operasional       1.00      1.00      1.00         5
         tanya_lokasi       0.57      0.44      0.50         9
           tanya_menu       0.77      0.77      0.77        13
          tanya_promo       0.86      1.00      0.92        24
    tanya_rekomendasi       0.43      0.75      0.55         4

             accuracy                           0.81       120
            macro avg       0.80      0.83      0.80       120
         weighted avg       0.82      0.81      0.80       120
```

Alasan pemilihan model dan penjelasannya ada di README utama, bagian 5.

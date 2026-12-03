from app.ml.preprocessing import normalize_text


def test_lowercase_hapus_url_dan_tanda_baca():
    assert normalize_text("Ada PROMO apa?! cek https://contoh.id/x ya") == "ada promo apa cek ya"


def test_normalisasi_slang_dengan_kamus():
    assert normalize_text("gk ada es?", slang={"gk": "tidak"}) == "tidak ada es"


def test_teks_kosong_tetap_aman():
    assert normalize_text("   ?!  ", slang={}) == ""

"""Koltukta deneyin: renklendirilebilen (gri tonlu) kumaş dokuları üretir.

PUFY buklet ve BAKLAVA kapitone kadife için:
  <ad>.webp    gri tonlu renk dokusu (ortalama ~0.88; sitede kumaşın rengiyle çarpılır)
  <ad>-n.webp  normal haritası (kabartma)
  <ad>-k.webp  panel düğmesi için küçük önizleme
Dokular kenarlardan dikişsiz tekrar eder. Ölçüler kartela fotoğraflarından ve
kartela videolarından tahmin edildi (buklet ilmeği 2-4 mm, baklava 7 cm).
Kullanım: python3 scripts/koltuk-dokular.py <çıkış klasörü>
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/koltuk/doku'
os.makedirs(OUT, exist_ok=True)


def normal_from_height(h, guc):
    # dikişsiz türev (np.roll ile kenarlar sarılır)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    nx, ny, nz = -gx * guc, gy * guc, np.ones_like(h)
    l = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    n = np.dstack([nx / l, ny / l, nz / l]) * 0.5 + 0.5
    return Image.fromarray((n * 255 + 0.5).astype(np.uint8), 'RGB')


def blur_wrap(a, r):
    """Kenarları sararak bulanıklaştır (dikiş oluşmasın)."""
    S = a.shape[0]
    f = np.fft.fftfreq(S)
    g = np.exp(-2 * (np.pi * r) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * g))


def kaydet(ad, renk, h, guc, q=88):
    renk = np.clip(renk, 0, 1)
    Image.fromarray((renk * 255 + 0.5).astype(np.uint8), 'L').convert('RGB').save(f'{OUT}/{ad}.webp', quality=q, method=6)
    normal_from_height(h, guc).save(f'{OUT}/{ad}-n.webp', quality=q - 8, method=6)
    k = Image.fromarray((renk * 255 + 0.5).astype(np.uint8), 'L').convert('RGB')
    k.resize((256, 256), Image.LANCZOS).crop((40, 40, 152, 152)).save(f'{OUT}/{ad}-k.webp', quality=85)
    print(ad, 'ortalama', round(float(renk.mean()), 3))


# ---------------- PUFY buklet: iç içe geçmiş ilmekler ----------------
def buklet(S=1024, seed=7, katman=7, adet=2600):
    rng = np.random.default_rng(seed)
    h = np.zeros((S, S), np.float32)
    for _ in range(katman):  # üst üste binen ilmek katmanları: derinlik hissi
        kat = Image.new('L', (S, S), 0)
        dk = ImageDraw.Draw(kat)
        for _ in range(adet):
            x, y = rng.uniform(0, S, 2)
            r = rng.uniform(5, 11)
            e = rng.uniform(0.5, 1.0)
            aci = rng.uniform(0, np.pi)
            w = int(rng.integers(4, 7))
            t0 = rng.uniform(0, 2 * np.pi)
            t = np.linspace(t0, t0 + rng.uniform(1.4, 2.0) * np.pi, 18)  # yarım/tam ilmek
            for ox in (-S, 0, S):
                for oy in (-S, 0, S):
                    cx, cy = x + ox, y + oy
                    if cx + r < 0 or cx - r > S or cy + r < 0 or cy - r > S:
                        continue
                    px = cx + r * np.cos(t) * np.cos(aci) - r * e * np.sin(t) * np.sin(aci)
                    py = cy + r * np.cos(t) * np.sin(aci) + r * e * np.sin(t) * np.cos(aci)
                    dk.line(list(zip(px, py)), fill=255, width=w, joint='curve')
        h += blur_wrap(np.asarray(kat, np.float32) / 255.0, 1.3)
    h = h / h.max()
    oyuk = h - blur_wrap(h, 7)                 # ilmekler arasındaki gölge
    dal = blur_wrap(rng.normal(0, 1, (S, S)), 30)
    dal = dal / (np.abs(dal).max() + 1e-6)
    tel = blur_wrap(rng.normal(0, 1, (S, S)), 0.7)
    tel = tel / (np.abs(tel).max() + 1e-6)
    renk = 0.6 + 0.4 * h + oyuk * 0.7 + dal * 0.04 + tel * 0.03
    renk = (renk - renk.mean()) / (np.percentile(renk, 99.5) - renk.mean()) * 0.17 + 0.8
    kaydet('buklet', renk, h * 0.8 + oyuk * 0.6, 9.0, q=82)


# ---------------- BAKLAVA: kabartma baklava desenli kadife ----------------
def baklava(S=1024):
    P = S // 2  # bir baklavanın köşegeni = P piksel (2 x 2 baklava = 14 cm)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    u, v = (xx + yy) % P, (xx - yy) % P
    du = np.minimum(u, P - u)
    dv = np.minimum(v, P - v)
    d = np.minimum(du, dv) / np.sqrt(2)  # en yakın çizgiye uzaklık (piksel)
    # baklavalar hafif kabarık, çizgiler bastırılmış
    # yumuşak yastık: kırışıksız kubbe (sin x sin)
    kabar = np.sqrt(np.clip(np.sin(np.pi * u / P) * np.sin(np.pi * v / P), 0, 1))
    oluk = np.exp(-(d / 5.5) ** 2)
    h = kabar * 0.9 - oluk * 0.35
    # köşelerdeki düğme halkaları
    kx = np.round(xx / P) * P
    ky = np.round(yy / P) * P
    rk = np.hypot(xx - kx, yy - ky)
    rk2 = np.hypot(xx - (np.floor(xx / P) * P + P / 2), yy - (np.floor(yy / P) * P + P / 2))
    rk = np.minimum(rk, rk2)
    halka = np.exp(-((rk - 26) / 4.0) ** 2)
    ic = np.exp(-(rk / 14) ** 2)
    h = h - halka * 0.4 + ic * 0.08 - np.exp(-(rk / 40) ** 2) * 0.25
    rng = np.random.default_rng(3)
    tuy = blur_wrap(rng.normal(0, 1, (S, S)), 1.2)
    tuy = tuy / np.abs(tuy).max()
    renk = 0.92 + tuy * 0.03 - oluk * 0.22 - halka * 0.2 + (kabar - 0.6) * 0.05
    renk = renk / renk.mean() * 0.88
    kaydet('baklava', renk, h + tuy * 0.01, 20.0)


buklet()
baklava()

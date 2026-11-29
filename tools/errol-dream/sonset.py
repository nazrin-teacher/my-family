import numpy as np, tts, tts2
from scipy.signal import butter, sosfilt
def bands(a, sr):
    hi = sosfilt(butter(4, 4000, 'hp', fs=sr, output='sos'), a); lo = sosfilt(butter(4, 1000, 'lp', fs=sr, output='sos'), a)
    f = int(.01*sr); n = len(a)//f
    return np.sqrt((hi[:n*f].reshape(n, f)**2).mean(1)), np.sqrt((lo[:n*f].reshape(n, f)**2).mean(1)), f
def clean_s(a, sr, hiss_ms=110):
    """Remove a voiced blip before an initial /s/ and make the hiss a natural length."""
    H, L, f = bands(a, sr)
    hiss = (H > 0.35*H.max()) & (L < 0.15*L.max())
    idx = np.where(hiss)[0]
    if not len(idx): return a, None
    s0 = idx[0]; s1 = s0
    while s1+1 < len(hiss) and (hiss[s1+1] or H[s1+1] > 0.3*H.max()) and L[s1+1] < 0.2*L.max(): s1 += 1
    seg = a[s0*f:(s1+1)*f].copy()
    need = int(hiss_ms/1000*sr)
    if len(seg) < need:                          # lengthen the hiss by overlap-adding copies of itself
        out = np.zeros(need, np.float32); cf = min(len(seg)//3, int(.01*sr)); pos = 0
        win = np.ones(len(seg)); win[:cf] = np.linspace(0, 1, cf); win[-cf:] = np.linspace(1, 0, cf)
        while pos < need:
            k = min(len(seg), need-pos); out[pos:pos+k] += (seg*win)[:k]; pos += len(seg)-cf
        seg = out
    fi = int(.012*sr); seg[:fi] *= np.linspace(0, 1, fi)
    return np.concatenate([np.zeros(int(.05*sr), np.float32), seg, a[(s1+1)*f:]]), (s0*10, (s1+1)*10)

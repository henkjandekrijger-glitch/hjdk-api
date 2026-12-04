#!/usr/bin/env python3
"""Kadoly fotocarrousel (OnO rtmvl7): 1 carrousel per dag voor TikTok (1080x1920) en Instagram (1080x1350).
Gebruik: python3 -I scripts/kadoly-carrousel.py spec.json fotob64.json uitmap
spec.json: {"titel":"5 cadeaus onder €25","sub":"die op tijd komen","peil":"2 dec","levering":"di 8 dec",
  "producten":[{"pid":"oc_..","naam":"..","detail":"..","prijs":"€24,59"}]}   (prijzen incl. verzending, uit op=zoek/pagina)
fotob64.json: antwoord van /api/shop?op=fotob64&t=sq&p=<pid>,<pid> (ruwe JSON of web_fetch-omhulling).
Uit: <uitmap>/<platform>-<n>.jpg. Zwart-wit, geen prijs zonder peildatum, geen belofte van levering."""
import sys, json, base64, io, os
from PIL import Image, ImageDraw, ImageFont
FB = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"]
FR = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"]
def font(c, n):
    for p in c:
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()
def wrap(d, t, f, w):
    r, l = [], ""
    for wd in t.split():
        x = (l + " " + wd).strip()
        if d.textlength(x, font=f) <= w: l = x
        else: r.append(l); l = wd
    if l: r.append(l)
    return r
def lees(p):
    j = json.load(open(p))
    if isinstance(j, dict) and "text" in j: j = json.loads(j["text"])
    return j
def foto(v):
    if "," in v[:40]: v = v.split(",", 1)[1]
    return Image.open(io.BytesIO(base64.b64decode(v))).convert("RGB")
def tekst(d, x, y, t, f, w, fill, gap=1.25):
    for r in wrap(d, t, f, w):
        d.text((x, y), r, font=f, fill=fill); y += int(f.size * gap)
    return y
def omslag(W, H, s, n):
    im = Image.new("RGB", (W, H), "black"); d = ImageDraw.Draw(im); m = 80
    d.text((m, 110), "KADOLY", font=font(FB, 44), fill="white")
    y = H // 3
    y = tekst(d, m, y, str(n), font(FB, 330), W - 2 * m, "white", 1.0)
    y = tekst(d, m, y + 10, s["titel"].split(" ", 1)[1] if s["titel"][0].isdigit() else s["titel"], font(FB, 84), W - 2 * m, "white")
    y = tekst(d, m, y + 20, s["sub"], font(FR, 60), W - 2 * m, "white")
    tekst(d, m, H - 230, "Prijzen inclusief verzending, peildatum %s. Besteld vandaag: in huis rond %s, een schatting en geen garantie." % (s["peil"], s["levering"]), font(FR, 32), W - 2 * m, "white")
    d.text((W - m - 160, 110), "1/%d" % (n + 1), font=font(FR, 36), fill="white")
    return im
def product(W, H, s, p, i, n):
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im); m = 60
    fh = min(W - 2 * m, H - 560)  # 4 dec 2026: op 1080x1350 overlapte de productnaam het prijsblok; foto kleiner zodat naam (2 regels) en prijsblok vrij blijven
    x0 = (W - fh) // 2
    ph = foto(p["_img"]).resize((fh, fh)); im.paste(ph, (x0, m + 70))
    d.rectangle([x0, m + 70, x0 + fh, m + 70 + fh], outline="black", width=4)
    d.text((m, m), "%d  van %d" % (i, n), font=font(FB, 40), fill="black")
    d.text((W - m - 180, m), "KADOLY", font=font(FB, 40), fill="black")
    y = m + 70 + fh + 40
    y = tekst(d, m, y, p["naam"], font(FB, 54), W - 2 * m, "black")
    if H - y > 330: y = tekst(d, m, y + 6, p["detail"], font(FR, 38), W - 2 * m, "black")
    by = H - 190
    d.rectangle([m, by, m + 330, by + 100], fill="black")
    d.text((m + 28, by + 22), p["prijs"], font=font(FB, 56), fill="white")
    d.text((m + 360, by + 14), "incl. verzending", font=font(FR, 34), fill="black")
    d.text((m + 360, by + 56), "vandaag besteld: ± %s" % s["levering"], font=font(FR, 34), fill="black")
    if i == n: d.text((m, H - 70), "Tik op de link in ons profiel.", font=font(FB, 40), fill="black")
    return im
def main():
    sp, fp, out = sys.argv[1:4]; s = lees(sp); f = lees(fp); os.makedirs(out, exist_ok=True)
    ps = s["producten"]
    for p in ps: p["_img"] = f[p["pid"]]
    for pf, (W, H) in {"ig": (1080, 1350), "tt": (1080, 1920)}.items():
        sl = [omslag(W, H, s, len(ps))] + [product(W, H, s, p, i + 1, len(ps)) for i, p in enumerate(ps)]
        for k, im in enumerate(sl, 1): im.save(os.path.join(out, "%s-%d.jpg" % (pf, k)), quality=90)
    print("klaar", out, len(ps) + 1, "slides per platform")
main()

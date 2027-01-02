#!/usr/bin/env python3
"""Mette i video muti nelle pagine interne, come le foto di un giornale.

Si puo' rilanciare quante volte si vuole: python3 scripts/video.py
Per ogni pagina: primo video accanto al titolo, secondo (quadrato) nella prima sezione a due colonne.
"""
import re
from pathlib import Path
RADICE = Path(__file__).resolve().parent.parent
DESCRIZIONE = {
    "filato": "Rocche di filato: un filo verde si srotola e diventa una linea digitale",
    "calzature": "Mani che cuciono una scarpa: il filo verde prosegue come un segnale",
    "maglieria": "Macchina da maglieria al lavoro: un rango verde diventa una fila di pixel",
    "pelletteria": "Mani che cuciono una borsa: il filo verde disegna il cartamodello sul banco",
    "meccanica": "Mani che misurano un pezzo tornito: la misura diventa una linea verde",
    "cartamodelli": "Mani che stendono un cartamodello: il contorno verde diventa un tracciato digitale",
    "controllo": "Mani che controllano un tessuto sul tavolo: una linea verde lo attraversa",
    "spedizioni": "Mani che chiudono una scatola: lo spago verde la collega alle altre spedizioni",
    "ufficio": "Disegni tecnici e tablet: una linea verde porta il modello dalla carta allo schermo",
    "formazione": "Quattro persone attorno a un tavolo di lavoro, unite da un filo verde",
    "visione": "Una mano disegna: una linea verde collega schizzi e campioni come un percorso",
    "comunicazione": "Una videocamera riprende le mani che lavorano la pelle, unite da una linea verde",
}
PAGINE = {
    "affiancamento-misurazione": ("controllo", "formazione"), "ai-nel-lavoro": ("formazione", "ufficio"), "ai-nel-lavoro/casi-e-manifattura": ("maglieria", None),
    "ai-nel-lavoro/fondamenti": ("filato", None), "ai-nel-lavoro/fonti": ("visione", None), "ai-nel-lavoro/reparti-e-strumenti": ("ufficio", None),
    "ai-nel-lavoro/roadmap": ("visione", None), "ai-nel-lavoro/strumenti": ("cartamodelli", None), "ai-readiness-audit": ("visione", "controllo"),
    "casi-studio/index": ("maglieria", "spedizioni"), "casi-studio/maglificio-conto-terzi-pratese": ("filato", "maglieria"), "chi-siamo": ("filato", "cartamodelli"),
    "condizioni-percorso-ai-act": ("controllo", None), "consulenza-ai-emilia-romagna": ("meccanica", "maglieria"), "consulenza-processi": ("ufficio", "spedizioni"),
    "digital-product-passport": ("controllo", "filato"), "domande-frequenti": ("formazione", None), "eventi-live": ("comunicazione", None),
    "formazione-ai": ("formazione", "ufficio"), "governance-ai": ("visione", "controllo"), "grazie-ai-act": ("controllo", None), "integrazione-ai": ("cartamodelli", "ufficio"),
    "scarica-recut": ("cartamodelli", None), "settori/beauty": ("spedizioni", "controllo"), "settori/manifattura": ("meccanica", "spedizioni"), "settori/moda": ("calzature", "pelletteria"),
}
BLOG = {
    "adozione-ai-non-governata-rischi": "controllo", "ai-act-pmi-cosa-cambia": "visione", "ai-azienda-cosmetica-pmi": "spedizioni", "ai-azienda-tessile-pmi": "maglieria",
    "ai-customer-care-pmi": "spedizioni", "ai-generativa-come-cambia-mercato-lavoro": "formazione", "ai-produzione-pmi-casi-reali": "meccanica",
    "ai-ufficio-stile-moda-campionario": "ufficio", "condividere-conoscenza-settore-tessile": "formazione", "consulente-ai-software-house-o-centro-di-competenza": "ufficio",
    "consulenza-ai-pmi-manifatturiere-come-scegliere": "visione", "cosa-imparare-dalla-francia-tessile-sostenibilita": "filato", "digital-product-passport-manifattura": "meccanica",
    "digital-product-passport-moda-guida": "controllo", "espr-ecodesign-tessile-nuove-regole-ue": "cartamodelli", "filati-rigenerati-economia-circolare-materia-prima": "filato",
    "formazione-ai-team-aziendale": "formazione", "futuro-tessile-sostenibilita-nuove-leggi": "maglieria", "il-valore-ce-il-lavoro-e-farlo-crescere": "comunicazione",
    "introdurre-ai-in-azienda-metodo-non-tool": "cartamodelli", "introdurre-ai-pmi-manifatturiera-da-dove-partire": "meccanica",
    "missoni-cosa-significa-quando-un-brand-italiano-perde-la-famiglia": "maglieria", "moda-italiana-crisi-di-sistema-i-numeri": "calzature",
    "moda-italiana-il-problema-non-e-la-crisi-e-il-silenzio": "comunicazione", "policy-ai-aziendale-come-scriverla": "visione", "prima-vengono-i-processi-poi-arriva-lai": "ufficio",
    "rischi-intelligenza-artificiale-azienda": "controllo", "roi-intelligenza-artificiale-azienda": "meccanica", "stai-usando-ai-fuori-legge-ai-act-pmi": "controllo",
    "test-cinque-anni-durabilita-sostenibilita": "pelletteria", "tracciabilita-prodotto-ai-dpp": "spedizioni",
}
DIDASCALIA = '<figcaption class="didascalia">Video illustrativo, elaborato con AI a partire da una foto vera.</figcaption>'
TESTA = '<link rel="stylesheet" href="/video.css"><script defer src="/video.js"></script>'


def figura(nome: str, quadrato: bool = False, classe: str = "", didascalia: bool = False) -> str:
    f = nome + ("-q" if quadrato else "")
    cl = " ".join(x for x in ("vid", "q" if quadrato else "", classe) if x)
    lati = 'width="800" height="800"' if quadrato else 'width="1280" height="720"'
    fig = f'<figure class="{cl}"><video src="/video/{f}.mp4" poster="/video/{f}.webp" {lati} muted loop playsinline preload="none" aria-label="{DESCRIZIONE[nome]}"></video></figure>'
    return f'<div class="{classe}">{fig.replace(" " + classe, "")}{DIDASCALIA.replace("figcaption", "p")}</div>' if didascalia else fig


def pulisci(s: str) -> str:
    s = re.sub(r'<!--v-->.*?<!--/v-->\n?', '', s, flags=re.S).replace(TESTA + "\n", "").replace(TESTA, "")
    return s.replace('class="page-hero con-video"', 'class="page-hero"')


def segna(x: str) -> str:
    return f"<!--v-->{x}<!--/v-->\n"


def monta(s: str, primo: str, secondo: str | None) -> str:
    s = pulisci(s)
    m = re.search(r'<(section|header) class="page-hero">.*?</\1>', s, re.S)
    blocco = m.group(0).replace('class="page-hero"', 'class="page-hero con-video"', 1)
    fine = blocco.rindex("</" + m.group(1) + ">")
    s = s[:m.start()] + blocco[:fine] + segna(figura(primo, classe="apre", didascalia=True)) + blocco[fine:] + s[m.end():]
    if secondo:
        t = re.search(r'<div class="two-col">\s*<div>.*?</h2>', s, re.S)
        if t:
            s = s[:t.end()] + segna(figura(secondo, quadrato=True)) + s[t.end():]
    return s.replace("</head>", TESTA + "\n</head>", 1)


def indice_blog(s: str) -> str:
    s = pulisci(s)
    primo = [True]

    def carta(m):
        nome = BLOG.get(m.group(2))
        if not nome:
            return m.group(0)
        q, primo[0] = not primo[0], False
        return m.group(1).replace('<article class="article-card">', '<article class="article-card">' + segna(figura(nome, quadrato=q)), 1)
    s = re.sub(r'(<article class="article-card">(?:(?!</article>).)*?href="/blog/([^"]+)")', carta, s, flags=re.S)
    return s.replace("</head>", TESTA + "\n</head>", 1)


def tutte() -> int:
    lavori = [(p, lambda s, v=v: monta(s, *v)) for p, v in PAGINE.items()] + [("blog/" + p, lambda s, v=v: monta(s, v, None)) for p, v in BLOG.items()] + [("blog/index", indice_blog)]
    n = 0
    for pagina, fai in lavori:
        f = RADICE / f"{pagina}.html"
        if f.exists():
            f.write_bytes(fai(f.read_bytes().decode("utf-8")).encode("utf-8"))
            n += 1
    return n


if __name__ == "__main__":
    print(tutte(), "pagine")

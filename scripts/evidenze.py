#!/usr/bin/env python3
"""Passa l'evidenziatore lime su una sola parola chiave del titolo di ogni pagina.

Si puo' rilanciare quante volte si vuole: python3 scripts/evidenze.py
Per cambiare una parola si modifica l'elenco qui sotto.
"""
import html, re
from pathlib import Path
RADICE = Path(__file__).resolve().parent.parent
PAROLE = {
    "affiancamento-misurazione": "risultati", "ai-nel-lavoro": "persone", "ai-nel-lavoro/casi-e-manifattura": "manifattura",
    "ai-nel-lavoro/fondamenti": "Capire", "ai-nel-lavoro/fonti": "fonti", "ai-nel-lavoro/reparti-e-strumenti": "prima prova",
    "ai-nel-lavoro/roadmap": "sostenibile", "ai-nel-lavoro/strumenti": "metodo", "ai-readiness-audit": "processi",
    "blog/adozione-ai-non-governata-rischi": "rischio", "blog/ai-act-pmi-cosa-cambia": "cosa cambia", "blog/ai-azienda-cosmetica-pmi": "dove serve",
    "blog/ai-azienda-tessile-pmi": "dove serve", "blog/ai-customer-care-pmi": "customer care", "blog/ai-generativa-come-cambia-mercato-lavoro": "lavoro",
    "blog/ai-produzione-pmi-casi-reali": "produzione", "blog/ai-ufficio-stile-moda-campionario": "campionario",
    "blog/condividere-conoscenza-settore-tessile": "conoscenza", "blog/consulente-ai-software-house-o-centro-di-competenza": "consulente",
    "blog/consulenza-ai-pmi-manifatturiere-come-scegliere": "come scegliere", "blog/cosa-imparare-dalla-francia-tessile-sostenibilita": "imparare",
    "blog/digital-product-passport-manifattura": "prepararsi", "blog/digital-product-passport-moda-guida": "guida operativa",
    "blog/espr-ecodesign-tessile-nuove-regole-ue": "nuove regole", "blog/filati-rigenerati-economia-circolare-materia-prima": "materia prima",
    "blog/formazione-ai-team-aziendale": "senza bloccare", "blog/futuro-tessile-sostenibilita-nuove-leggi": "futuro",
    "blog/il-valore-ce-il-lavoro-e-farlo-crescere": "farlo crescere", "blog/index": "Echo", "blog/introdurre-ai-in-azienda-metodo-non-tool": "metodo",
    "blog/introdurre-ai-pmi-manifatturiera-da-dove-partire": "da dove partire",
    "blog/missoni-cosa-significa-quando-un-brand-italiano-perde-la-famiglia": "famiglia", "blog/moda-italiana-crisi-di-sistema-i-numeri": "apnea",
    "blog/moda-italiana-il-problema-non-e-la-crisi-e-il-silenzio": "silenzio", "blog/policy-ai-aziendale-come-scriverla": "come scriverla",
    "blog/prima-vengono-i-processi-poi-arriva-lai": "processi", "blog/rischi-intelligenza-artificiale-azienda": "non governata",
    "blog/roi-intelligenza-artificiale-azienda": "Misurare", "blog/stai-usando-ai-fuori-legge-ai-act-pmi": "fuori legge",
    "blog/test-cinque-anni-durabilita-sostenibilita": "durabilità", "blog/tracciabilita-prodotto-ai-dpp": "dati prodotto",
    "casi-studio/index": "da vicino", "casi-studio/maglificio-conto-terzi-pratese": "dentro la produzione", "chi-siamo": "reparti",
    "condizioni-percorso-ai-act": "AI Act", "conferma-recut": "ultimo passo", "consulenza-ai-emilia-romagna": "Emilia-Romagna",
    "consulenza-processi": "processi", "digital-product-passport": "Passport", "domande-frequenti": "Domande", "eventi-live": "incontriamo",
    "formazione-ai": "Formazione", "governance-ai": "Governance", "grazie-ai-act": "5 step", "integrazione-ai": "integrazioni",
    "privacy": "Privacy", "scarica-recut": "prossimo progetto", "settori/beauty": "processi", "settori/manifattura": "PMI manifatturiere",
    "settori/moda": "moda",
}


def evidenzia(s: str, parola: str) -> str:
    """Segna la parola nel primo <h1>, togliendo un eventuale segno precedente."""
    def nel_titolo(m):
        t = re.sub(r"</?mark[^>]*>", "", m.group(2))
        for forma in (parola, html.escape(parola), parola.replace("à", "&agrave;")):
            r = re.search(r"(?<![\w&;])" + re.escape(forma) + r"(?!\w)", t)
            if r:
                return m.group(1) + t[:r.start()] + "<mark>" + forma + "</mark>" + t[r.end():] + "</h1>"
        raise ValueError(f"«{parola}» non e' nel titolo: {t}")
    return re.sub(r"(<h1[^>]*>)(.*?)</h1>", nel_titolo, s, count=1, flags=re.S)


def tutte() -> int:
    n = 0
    for pagina, parola in PAROLE.items():
        f = RADICE / f"{pagina}.html"
        if f.exists():
            s = f.read_bytes().decode("utf-8")
            f.write_bytes(evidenzia(s, parola).encode("utf-8"))
            n += 1
    return n


if __name__ == "__main__":
    print(tutte(), "pagine")

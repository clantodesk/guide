"""Crea assets/js/ricerca-<lingua>.js, le frasi in cui cerca il menu della guida.

Uso, dalla cartella della repo e dopo ogni modifica ai testi:
    python strumenti/indice-ricerca.py [lingua]
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

BLOCKS = {"p", "li", "ul", "ol", "h2", "h3", "h4", "pre", "div", "section", "table", "article"}
VOID = {"br", "img", "meta", "link", "input", "hr"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.entries = [], []
        self.text, self.anchor = "", ""
        self.cells, self.header_row = None, False

    def inside(self, test):
        return any(test(tag, attrs) for tag, attrs in self.stack)

    def has_class(self, name):
        return self.inside(lambda _, a: name in (a.get("class") or "").split())

    def flush(self):
        text, self.text = " ".join(self.text.split()), ""
        if len(text) < 3 or not self.inside(lambda t, _: t == "article"):
            return
        if self.inside(lambda t, _: t == "pre"):
            self.add(text)
            return
        for sentence in re.split(r"(?<=[.!?])\s+(?=[A-ZÀÈÉÌÒÙ«{])", text):
            self.add(sentence)

    def add(self, text):
        entry = [self.anchor, text]
        condition = next((a["data-if"] for _, a in self.stack if "data-if" in a), None)
        self.entries.append(entry + [condition] if condition else entry)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in VOID:
            self.text += " " if tag == "br" else ""
            return
        if tag in BLOCKS and self.cells is None:
            self.flush()
        self.stack.append((tag, attrs))
        if tag in ("h2", "h3") and attrs.get("id"):
            self.anchor = attrs["id"]
        elif tag == "tr":
            self.text, self.cells, self.header_row = "", [], False
        elif tag == "th":
            self.header_row = True

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.cells is not None and tag in ("td", "th"):
            self.cells.append(" ".join(self.text.split()))
            self.text = ""
        elif self.cells is not None and tag == "tr":
            # Nell'elenco delle impostazioni l'ultima colonna è il valore predefinito.
            cells = self.cells[:-1] if self.has_class("options") else self.cells
            if not self.header_row and not self.has_class("mock"):
                self.add(" — ".join(c for c in cells if c))
            self.cells = None
        elif tag in BLOCKS and self.cells is None:
            self.flush()
        elif tag == "b" and self.has_class("links"):
            self.text += " — "
        self.stack.pop()

    def handle_data(self, data):
        skip = self.has_class("mock") or self.has_class("breadcrumb") or self.inside(lambda t, _: t == "h1")
        number = self.has_class("pin-legend") and self.stack[-1][0] == "b"
        if not skip and not number:
            self.text += data


def main():
    lang = sys.argv[1] if len(sys.argv) > 1 else "it"
    root = Path(__file__).resolve().parent.parent
    menu = re.findall(r'file: "([a-z0-9-]+\.html)"', (root / lang / "strings.js").read_text("utf-8"))
    index = {}
    for name in menu:
        page = Page()
        page.feed((root / lang / name).read_text("utf-8"))
        index[name] = page.entries
    body = ",\n".join(f"{json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in index.items())
    out = root / "assets" / "js" / f"ricerca-{lang}.js"
    out.write_text("/* Creato da strumenti/indice-ricerca.py: non modificare a mano. */\n"
                   f"window.GUIDE_SEARCH = {{\n{body}\n}};\n", "utf-8", newline="\n")
    print(f"{out.name}: {len(index)} pagine, {sum(map(len, index.values()))} frasi, {out.stat().st_size // 1024} KB")


main()

#!/usr/bin/env python3
"""Rewrite So-restating equality chains and other multi-'=' sentences in built-in JSON."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    ROOT / "src/builtin_lessons.json",
    ROOT / "src/builtin_formulas.json",
    ROOT / "src/data.json",
    ROOT / "src/builtin_dictionary.json",
]


def rewrite_so_restate(s: str) -> tuple[str, int]:
    """$LHS = MID$. So $MID = RHS$ → $LHS = MID$, which is $RHS$ (EN/PT)."""
    n = 0
    patterns = [
        (
            re.compile(
                r"\$([^$]*?)=\s*([^$]+?)\s*\$\.\s*(?:So|Then|Hence|Thus)\s+\$\s*\2\s*=\s*([^$]+?)\$"
            ),
            lambda m: f"${m.group(1).rstrip()}= {m.group(2).strip()}$, which is ${m.group(3).strip()}$",
        ),
        (
            re.compile(
                r"\$([^$]*?)=\s*([^$]+?)\s*\$\.\s*(?:Então|Logo|Portanto)\s+\$\s*\2\s*=\s*([^$]+?)\$"
            ),
            lambda m: f"${m.group(1).rstrip()}= {m.group(2).strip()}$, que é ${m.group(3).strip()}$",
        ),
        (
            re.compile(
                r"(,\s*which is\s+)\$([^$]+?)\$\.\s*(?:So|Then|Hence|Thus)\s+\$\s*\2\s*=\s*([^$]+?)\$"
            ),
            lambda m: f"{m.group(1)}${m.group(2)}$, which is ${m.group(3).strip()}$",
        ),
        (
            re.compile(
                r"(,\s*que é\s+)\$([^$]+?)\$\.\s*(?:Então|Logo|Portanto)\s+\$\s*\2\s*=\s*([^$]+?)\$"
            ),
            lambda m: f"{m.group(1)}${m.group(2)}$, que é ${m.group(3).strip()}$",
        ),
    ]
    changed = True
    while changed:
        changed = False
        for pat, repl in patterns:
            s2, c = pat.subn(repl, s)
            if c:
                s = s2
                n += c
                changed = True
    return s, n


def rewrite_factorial(s: str) -> tuple[str, int]:
    n = 0

    def repl(m):
        nonlocal n
        n += 1
        return f"${m.group(1)}!={m.group(2)}$, which is ${m.group(3)}$"

    s, c = re.subn(r"\$(\d+)!=((?:[^$=]|\\=)+?)=([^$]+?)\$", repl, s)
    return s, n


def rewrite_and_two_eq(s: str) -> tuple[str, int]:
    n = 0

    def repl_en(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}. Also {m.group(2)}"

    def repl_pt(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}. Também {m.group(2)}"

    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s+and\s+(\$[^$]+=\s*[^$]+\$)",
        repl_en,
        s,
        flags=re.I,
    )
    n += c
    # Portuguese "e" between two math equalities (avoid matching English)
    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s+e\s+(\$[^$]+=\s*[^$]+\$)",
        repl_pt,
        s,
    )
    n += c
    return s, n


def rewrite_because(s: str) -> tuple[str, int]:
    n = 0

    def repl(m):
        nonlocal n
        n += 1
        is_w = "é" if m.group(2).lower() == "porque" else "is"
        return f"{m.group(1)}{m.group(2)} ${m.group(3).strip()}$ {is_w} ${m.group(4).strip()}$"

    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$[,;]?)\s+(because|porque)\s+\$([^$]+?)=\s*([^$]+?)\$",
        repl,
        s,
        flags=re.I,
    )
    return s, n + c


def rewrite_means(s: str) -> tuple[str, int]:
    n = 0

    def repl(m):
        nonlocal n
        n += 1
        eqw = "iguala" if "significa" in m.group(2).lower() else "equals"
        return f"{m.group(1)}{m.group(2)} ${m.group(3).strip()}$ {eqw} ${m.group(4).strip()}$"

    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s+(means|significa)\s+\$([^$]+?)=\s*([^$]+?)\$",
        repl,
        s,
        flags=re.I,
    )
    return s, n + c


def rewrite_contrast(s: str) -> tuple[str, int]:
    n = 0

    def repl_en(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}. That is not the same as {m.group(2)}"

    def repl_pt(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}. Isso não é o mesmo que {m.group(2)}"

    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s+is not the same as\s+(\$[^$]+=\s*[^$]+\$)",
        repl_en,
        s,
        flags=re.I,
    )
    n += c
    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s+não é o mesmo que\s+(\$[^$]+=\s*[^$]+\$)",
        repl_pt,
        s,
        flags=re.I,
    )
    n += c
    return s, n


def rewrite_but(s: str) -> tuple[str, int]:
    n = 0

    def repl(m):
        nonlocal n
        n += 1
        sep = "Mas" if m.group(2).lower() == "mas" else "But"
        return f"{m.group(1)}. {sep} {m.group(3)}"

    s, c = re.subn(
        r"(\$[^$]+=\s*[^$]+\$)\s*,?\s+(but|mas)\s+(\$[^$]+=\s*[^$]+\$)",
        repl,
        s,
        flags=re.I,
    )
    return s, n + c


def rewrite_paren_examples(s: str) -> tuple[str, int]:
    n = 0

    def repl_en(m):
        nonlocal n
        n += 1
        return f"({m.group(1)} = {m.group(2)}). Also ({m.group(3)} = {m.group(4)})"

    def repl_pt(m):
        nonlocal n
        n += 1
        return f"({m.group(1)} = {m.group(2)}). Também ({m.group(3)} = {m.group(4)})"

    s, c = re.subn(
        r"\(\s*([^()=]+?)\s*=\s*([^()=]+?)\s*\),\s*and\s*\(\s*([^()=]+?)\s*=\s*([^()=]+?)\s*\)",
        repl_en,
        s,
        flags=re.I,
    )
    n += c
    s, c = re.subn(
        r"\(\s*([^()=]+?)\s*=\s*([^()=]+?)\s*\),\s*e\s*\(\s*([^()=]+?)\s*=\s*([^()=]+?)\s*\)",
        repl_pt,
        s,
        flags=re.I,
    )
    n += c
    return s, n


def rewrite_misc(s: str) -> tuple[str, int]:
    n = 0

    # Try/Teste x = k → x is k (avoids two '=' with Quantity A = ...)
    def try_x(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}x is {m.group(2).strip()}{m.group(3)}"

    s, c = re.subn(
        r"(\*\*(?:Try|Teste)\s+)\$?x\s*=\s*([^$*]+?)\$?\s*(\.\*\*)",
        try_x,
        s,
    )
    n += c

    # m = 3 (odd), n = 4 (even):
    def two_assign(m):
        nonlocal n
        n += 1
        return (
            f"{m.group(1)} is {m.group(2)} ({m.group(3)}), "
            f"{m.group(4)} is {m.group(5)} ({m.group(6)}):"
        )

    s, c = re.subn(
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((odd|even|par|ímpar)\)\s*,\s*"
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((odd|even|par|ímpar)\)\s*:",
        two_assign,
        s,
    )
    n += c

    # c = 0 (even, because 0\div2 = 0) and d = 1 (odd)
    def cd(m):
        nonlocal n
        n += 1
        return (
            f"{m.group(1)} is {m.group(2)} ({m.group(3)}, because {m.group(4)} is {m.group(5)}). "
            f"{m.group(6)} is {m.group(7)} ({m.group(8)})"
        )

    s, c = re.subn(
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((even|odd|par|ímpar),\s*because\s+"
        r"\$?([^$=]+?)\s*=\s*([^$=]+?)\$?\s*\)\s+and\s+"
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((even|odd|par|ímpar)\)",
        cd,
        s,
        flags=re.I,
    )
    n += c
    # PT variant with porque / e
    s, c = re.subn(
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((par|ímpar|even|odd),\s*porque\s+"
        r"\$?([^$=]+?)\s*=\s*([^$=]+?)\$?\s*\)\s+e\s+"
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((par|ímpar|even|odd)\)",
        lambda m: (
            f"{m.group(1)} é {m.group(2)} ({m.group(3)}, porque {m.group(4)} é {m.group(5)}). "
            f"{m.group(6)} é {m.group(7)} ({m.group(8)})"
        ),
        s,
        flags=re.I,
    )
    n += c

    # Check with other values: c = 4 (even) and d = 5 (odd)
    def check_vals(m):
        nonlocal n
        n += 1
        return (
            f"{m.group(1)} is {m.group(2)} ({m.group(3)}). "
            f"{m.group(4)} is {m.group(5)} ({m.group(6)})"
        )

    s, c = re.subn(
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((even|odd|par|ímpar)\)\s+and\s+"
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((even|odd|par|ímpar)\)",
        check_vals,
        s,
        flags=re.I,
    )
    n += c
    s, c = re.subn(
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((par|ímpar|even|odd)\)\s+e\s+"
        r"\$?([a-zA-Z])\s*=\s*(-?\d+)\s*\$?\s*\((par|ímpar|even|odd)\)",
        lambda m: (
            f"{m.group(1)} é {m.group(2)} ({m.group(3)}). "
            f"{m.group(6) and m.group(4)} é {m.group(5)} ({m.group(6)})"
        ),
        s,
        flags=re.I,
    )
    n += c

    # Quantity B = → is / Quantidade B = → é after a finished which-is clause
    s2 = re.sub(
        r"(which is\s+\$[^$]+\$)\.\s*Quantity B\s*=\s*",
        r"\1. Quantity B is ",
        s,
    )
    if s2 != s:
        n += 1
        s = s2
    s2 = re.sub(
        r"(que é\s+\$[^$]+\$)\.\s*Quantidade B\s*=\s*",
        r"\1. Quantidade B é ",
        s,
    )
    if s2 != s:
        n += 1
        s = s2

    # and B = -2
    def and_b(m):
        nonlocal n
        n += 1
        if m.group(1).lower() == "e":
            return f", e B é ${m.group(2)}$" if m.group(2).startswith("") else f", e B é {m.group(2)}"
        return f", and B is {m.group(2)}"

    s, c = re.subn(r"\s+(and|e)\s+B\s*=\s*(-?\d+)", and_b, s)
    n += c

    # Since 1 = 1
    s, c = re.subn(r"Since\s+\$?(\d+)\s*=\s*(\d+)\$?", r"Since \1 equals \2", s)
    n += c
    s, c = re.subn(r"Como\s+\$?(\d+)\s*=\s*(\d+)\$?", r"Como \1 iguala \2", s)
    n += c

    # keyFormula: two sign rules on one line
    def keyf(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}\n{m.group(2)}"

    s, c = re.subn(
        r"(\(-\)\\cdot\(-\)=\(\+\))\s*,\s*(\(-\)\\cdot\(\+\)=\(-\))",
        keyf,
        s,
    )
    n += c

    # Extra check: x = -2 gives A = ...
    def extra(m):
        nonlocal n
        n += 1
        return f"{m.group(1)}x is {m.group(2)}"

    s, c = re.subn(
        r"((?:Extra check|Conferência extra):\s+)\$?x\s*=\s*([^$\s,]+)\s*\$?",
        extra,
        s,
    )
    n += c

    # "and that area is 7" style already good; convert prose "Area of KME = expr. So ..."
    # already handled by so-restate.

    # Bare prose: A = expr and B = expr without $
    def bare_and(m):
        nonlocal n
        n += 1
        return f"{m.group(1)} = {m.group(2)}. Also {m.group(3)} = {m.group(4)}"

    s, c = re.subn(
        r"\b([A-Za-z][A-Za-z0-9]*)\s*=\s*([^.=]+?)\s+and\s+([A-Za-z][A-Za-z0-9]*)\s*=\s*([^.=]+?)(?=[.,;]|$)",
        bare_and,
        s,
    )
    n += c

    return s, n


def rewrite_all(s: str) -> tuple[str, dict]:
    stats = {}
    for name, fn in [
        ("so", rewrite_so_restate),
        ("fact", rewrite_factorial),
        ("and", rewrite_and_two_eq),
        ("because", rewrite_because),
        ("means", rewrite_means),
        ("contrast", rewrite_contrast),
        ("but", rewrite_but),
        ("paren", rewrite_paren_examples),
        ("misc", rewrite_misc),
    ]:
        # iterate a few times for cascading
        total = 0
        for _ in range(6):
            s, c = fn(s)
            total += c
            if c == 0:
                break
        stats[name] = total
    return s, stats


def patch_gre_size(lessons: list) -> None:
    for L in lessons:
        if L.get("id") != "ge-triangle-area":
            continue
        en, pt = L["body"]["en"], L["body"]["pt"]
        en_a, en_b = en.find("### GRE-size example"), en.find("## No fixed position")
        pt_a, pt_b = pt.find("### Exemplo tamanho GRE"), pt.find("## Sem posição definida")
        if en_a < 0 or pt_a < 0:
            raise SystemExit("GRE-size section not found")
        en_new = """### GRE-size example
M cuts segment KN so that $KM = 2$ and $MN$ is 8, and E is a point off the line. If triangle KME has area 7, what is the area of KNE?

:::figs ge-kne
1. **Same height.** Both triangles have vertex E, and their bases KM and KN lie on the same line. The perpendicular distance from E to that line is the same for both, so they have the same height.
2. **Find the bases.** $KM = 2$. KN is KM + MN, which is $2 + 8$, so $KN = 10$.
3. **Compare the bases.** $10 \\div 2$ is 5, so KN is 5 times KM.
4. **Same height, so the areas follow the bases.** Area of KME is $\\frac12 \\times KM \\times h$, and that area is 7. Area of KNE is $\\frac12 \\times KN \\times h$. KN is 5 times KM, so area of KNE is 5 times the area of KME. Area of KNE: $5 \\times 7$, which is 35.
Answer: **35**.

"""
        pt_new = """### Exemplo tamanho GRE
M divide o segmento KN de modo que $KM = 2$ e $MN$ é 8, e E é um ponto fora da reta. Se o triângulo KME tem área 7, qual é a área de KNE?

:::figs ge-kne
1. **Mesma altura.** Os dois triângulos têm vértice E, e suas bases KM e KN estão na mesma reta. A distância perpendicular de E até essa reta é a mesma para os dois, então eles têm a mesma altura.
2. **Ache as bases.** $KM = 2$. KN é KM + MN, que é $2 + 8$, então $KN = 10$.
3. **Compare as bases.** $10 \\div 2$ é 5, então KN é 5 vezes KM.
4. **Mesma altura, então as áreas seguem as bases.** A área de KME é $\\frac12 \\times KM \\times h$, e essa área é 7. A área de KNE é $\\frac12 \\times KN \\times h$. KN é 5 vezes KM, então a área de KNE é 5 vezes a área de KME. Área de KNE: $5 \\times 7$, que é 35.
Resposta: **35**.

"""
        L["body"]["en"] = en[:en_a] + en_new + en[en_b:]
        L["body"]["pt"] = pt[:pt_a] + pt_new + pt[pt_b:]
        return
    raise SystemExit("ge-triangle-area missing")


def main() -> None:
    grand = {k: 0 for k in ("so", "fact", "and", "because", "means", "contrast", "but", "paren", "misc")}
    for path in FILES:
        data = json.loads(path.read_text(encoding="utf-8"))

        def walk(o):
            if isinstance(o, dict):
                return {k: walk(v) for k, v in o.items()}
            if isinstance(o, list):
                return [walk(v) for v in o]
            if isinstance(o, str):
                s, stats = rewrite_all(o)
                for k, v in stats.items():
                    grand[k] += v
                return s
            return o

        data = walk(data)
        if path.name == "builtin_lessons.json":
            patch_gre_size(data)
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(path.name, "done")

    fixed = sum(grand.values())
    print("fixes_by_kind", grand)
    print("total_pattern_fixes", fixed)


if __name__ == "__main__":
    main()

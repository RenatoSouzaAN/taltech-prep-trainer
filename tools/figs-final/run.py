import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_figs as M
from figlib import export
H = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f"{H}/svg", exist_ok=True); os.makedirs(f"{H}/png", exist_ok=True)
ids = sys.argv[1:] or sorted(M.FIGS)
bad = 0
for fid in ids:
    F = M.FIGS[fid]()
    iss = export(F, fid, f"{H}/svg/{fid}.svg", f"{H}/png/{fid}.png")
    print(("FAIL " if iss else "ok   ") + fid + ("  " + " | ".join(iss) if iss else ""))
    bad += bool(iss)
print(f"{len(ids)} figures, {bad} with issues")

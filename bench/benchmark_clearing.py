"""Fixed, versioned speed benchmark for the clearing engine.

GENERATOR_VERSION = 1 is the dense-graph generator first committed in
tests/test_large_scale_fuzz.py (round of 2027-01-01 03:04): faces are
randint(1, 250_000) * 100 cents, haircut modes cycle 0 / random-within-cap /
at-cap from fixed cap sets, instrument types cycle over the valid set.
Keeping the generator in this file, versioned, makes speed numbers from
different rounds comparable — earlier rounds lost their generators with
/tmp and produced numbers that could not be compared 1:1.

Usage: python3 bench/benchmark_clearing.py [--scales 20x100,50x250,...]
Prints wall time and total cleared present cents per scale (the cleared
total is the equivalence anchor: a speed change that alters it is a bug,
not an optimization). No timing assertions are made anywhere.
"""

from __future__ import annotations

import argparse
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from engine.clearing_engine import (
    VALID_INSTRUMENT_TYPES,
    RegisteredInstrument,
    run_multilateral_clearing,
)

GENERATOR_VERSION = 1
INSTRUMENT_TYPES = tuple(sorted(VALID_INSTRUMENT_TYPES))
DEFAULT_SCALES = [(42, 20, 100), (42, 50, 250), (42, 100, 500),
                  (42, 100, 1000), (42, 200, 2000)]


def build_dense_graph(rng, num_agents, num_edges, prefix):
    agents = [f"A{i}" for i in range(num_agents)]
    instruments = []
    for e in range(num_edges):
        debtor, creditor = rng.sample(agents, 2)
        mode = rng.randint(0, 2)
        if mode == 0:
            haircut, max_haircut = 0, 0
        elif mode == 1:
            max_haircut = rng.choice([100, 500, 1000, 2500])
            haircut = rng.randint(0, max_haircut)
        else:
            haircut = max_haircut = rng.choice([250, 1000, 2000])
        instruments.append(RegisteredInstrument(
            instrument_id=f"{prefix}-E{e}",
            instrument_type=rng.choice(INSTRUMENT_TYPES),
            debtor=debtor, creditor=creditor,
            face_value_cents=rng.randint(1, 250_000) * 100,
            haircut_bps=haircut, max_accepted_haircut_bps=max_haircut))
    return instruments


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--scales", default=None,
                    help="comma list of SEEDxAGENTSxEDGES, e.g. 42x100x500")
    args = ap.parse_args()
    scales = DEFAULT_SCALES
    if args.scales:
        scales = []
        for part in args.scales.split(","):
            seed, n, e = part.split("x")
            scales.append((int(seed), int(n), int(e)))
    print(f"generator_version={GENERATOR_VERSION} tranches=20")
    for seed, n, e in scales:
        rng = random.Random(seed)
        instruments = build_dense_graph(rng, n, e, f"L{n}")
        t = time.perf_counter()
        report = run_multilateral_clearing(instruments, tranches=20)
        dt = time.perf_counter() - t
        print(f"seed={seed} agents={n} edges={e} seconds={dt:.2f} "
              f"cleared_pv={report.total_cleared_present_cents}")


if __name__ == "__main__":
    main()

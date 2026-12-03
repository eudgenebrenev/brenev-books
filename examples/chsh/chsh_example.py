"""Enumerate the local CHSH bound and calculate an ideal quantum prediction.

Educational helper prepared with Codex at Eudgene Brenev's request.
Related books: Eudgene Brenev and Mira Veyran / MIRA (AI coauthor).
Contact: info@brenev.com | https://brenev.com/contacts.html
SPDX-License-Identifier: MIT
Copyright (c) 2026 Eudgene Brenev
"""

from collections import Counter
from itertools import product
from math import cos, isclose, radians, sqrt


def local_chsh(a0, a1, b0, b1):
    return a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1


def ideal_polarization_correlation(alpha, beta):
    """Ideal polarization-singlet expectation; angles are in degrees."""
    return -cos(2 * radians(alpha - beta))


strategies = list(product((-1, 1), repeat=4))
counts = Counter(local_chsh(*strategy) for strategy in strategies)
local_bound = max(abs(value) for value in counts)
assert len(strategies) == 16
assert dict(counts) == {2: 8, -2: 8}
assert local_bound == 2

e00 = ideal_polarization_correlation(0, 22.5)
e01 = ideal_polarization_correlation(0, -22.5)
e10 = ideal_polarization_correlation(45, 22.5)
e11 = ideal_polarization_correlation(45, -22.5)
quantum_s = e00 + e01 + e10 - e11
assert isclose(abs(quantum_s), 2 * sqrt(2), rel_tol=1e-12)

print("deterministic strategies:", len(strategies))
print("local S counts:", dict(sorted(counts.items())))
print("local bound:", local_bound)
print(f"ideal quantum S: {quantum_s:.6f}")
print(f"ideal quantum |S|: {abs(quantum_s):.6f}")
print("This is a model calculation, not experimental data.")

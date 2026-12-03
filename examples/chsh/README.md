# CHSH in Python — local strategies and an ideal quantum prediction

Related books: Eudgene Brenev / Евгений Бренев and Mira Veyran / Мира Вейран / MIRA, AI coauthor of the books. Author contact: [info@brenev.com](https://brenev.com/contacts.html). This tutorial and its code were prepared and executed with the AI assistant Codex at the author’s request. Article and source books: CC BY 4.0; new helper code: MIT.

A Bell test concerns correlations between measurement settings and outcomes. A short Python program can expose the algebra behind the CHSH inequality. It can also show where a theoretical quantum prediction exceeds the local bound. Keeping those two tasks separate helps when reading discussions that connect quantum physics and consciousness.

## Four possible responses, sixteen assignments

Alice can choose setting 0 or 1 and so can Bob. Each recorded outcome is +1 or −1. A deterministic local strategy specifies four responses, `a0`, `a1`, `b0`, `b1`, before a setting is selected. There are 2⁴ = 16 assignments. For each assignment define `S = a0*b0 + a0*b1 + a1*b0 - a1*b1`. Factoring gives `a0*(b0+b1) + a1*(b0-b1)`: one bracket is zero and the other is +2 or −2. Every assignment therefore gives S = +2 or −2.

A measurement-independent mixture of these local strategies uses the same distribution of hidden variables for the different setting pairs. Its mean satisfies |S| ≤ 2 by linearity. The bound is conditional on the model assumptions; it is not a bound for every model that could be called “classical”. The CHSH paper by Clauser, Horne, Shimony and Holt is the primary reference.

## A runnable standard-library example

Save this code as `chsh_example.py` and run `python chsh_example.py`. It was executed with Python 3.12.0. No packages, network access or experimental dataset are needed.

```python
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

```

```text
deterministic strategies: 16
local S counts: {-2: 8, 2: 8}
local bound: 2
ideal quantum S: -2.828427
ideal quantum |S|: 2.828427
This is a model calculation, not experimental data.
```

## What the quantum number means

The second calculation assumes an ideal polarization singlet with correlation `E(alpha, beta) = -cos(2*(alpha-beta))`, where the cosine argument is in radians. The code converts degree angles explicitly. Alice’s settings are 0° and 45°; Bob’s are 22.5° and −22.5°. The same CHSH expression gives S = −2√2 and |S| ≈ 2.828427. The sign depends on outcome and setting conventions. This is a theoretical expectation, without counts, detector imperfections or statistical uncertainty.

The 2015 Hensen et al. experiment tested correlations of electron spins separated by 1.3 kilometres. It used a different physical system from this polarization example and addressed major experimental loopholes. Reading that experiment requires its actual measurement protocol and statistical analysis. The code above neither reproduces its dataset nor independently verifies its experimental result.

## Following the distinction into the book

The English edition of The Quantum Nature of Consciousness discusses Bell inequalities in chapter 014 and cites Hensen et al. It explicitly distinguishes the tested correlations from measurements of human thoughts or links between personalities. The localized book below is further reading on that discussion. The numerical example does not test the book’s hypotheses about consciousness. A claim about a living system needs its own defined observables, alternatives and evidence.

## Three questions to carry into further reading

- Which settings and outcomes define the reported correlation?
- Which model assumptions give the stated bound?
- Is the number a model prediction, a simulated sample, or an experimental estimate with uncertainty?

## Primary sources and open reading

- [Clauser, Horne, Shimony & Holt (1969), Physical Review Letters 23, 880–884](https://doi.org/10.1103/PhysRevLett.23.880)
- [Hensen et al. (2015), Nature 526, 682–686](https://doi.org/10.1038/nature15759)
- [Hensen et al. — open preprint](https://arxiv.org/abs/1508.05949)
- [Source discussion — English chapter 014](https://brenev.com/en/books/q/chapters/014.html)
- [Book in English: The Quantum Nature of Consciousness](https://brenev.com/en/books/q/full.html)
- [Nine books in English](https://brenev.com/en/)
- [Book edition DOI](https://doi.org/10.5281/zenodo.24572939)

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [info@brenev.com](https://brenev.com/contacts.html)

## Six language editions of this tutorial

- [en: Compute the CHSH bound in Python and read a Bell test carefully](https://brenev-open-books.blogspot.com/2026/12/compute-chsh-bound-in-python-and-read.html)
- [es: Calcular el límite CHSH en Python y leer con cuidado un test de Bell](https://brenev-open-books.blogspot.com/2026/12/calcular-el-limite-chsh-en-python-y.html)
- [ja: PythonでCHSHの上限を計算し、ベル実験が測る量を確かめる](https://brenev-open-books.blogspot.com/2026/12/pythonchsh.html)
- [ko: Python으로 CHSH 경계를 계산하고 벨 실험의 측정값 읽기](https://brenev-open-books.blogspot.com/2026/12/python-chsh.html)
- [zh: 用Python计算CHSH界限，分清贝尔实验测量的量](https://brenev-open-books.blogspot.com/2026/12/pythonchsh_02074918933.html)
- [ru: Граница CHSH на Python и что проверяет тест Белла](https://brenev-open-books.blogspot.com/2026/12/chsh-python.html)

The standalone helper is [chsh_example.py](chsh_example.py). Its [MIT licence](LICENSE) applies to that helper; the source books and this tutorial are CC BY 4.0.

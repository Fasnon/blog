# Groups

### UIUCTF 2024

### Topic: Crypto, 105 Solves/ 431 Passengers

### Idea/Concepts: Discrete Logarithm Problem, Modular Arithmetic, Abstract Algebra

Chall description:

Author: Nikhil

My friend told me that cryptography is unbreakable if moduli are Carmichael numbers instead of primes. I decided to use this CTF to test out this theory.

ncat --ssl groups.chal.uiuc.tf 1337

### Source Code

<details>
  <summary></summary>

```
from random import randint
from math import gcd, log
import time
from Crypto.Util.number import *


def check(n, iterations=50):
    if isPrime(n):
        return False

    i = 0
    while i < iterations:
        a = randint(2, n - 1)
        if gcd(a, n) == 1:
            i += 1
            if pow(a, n - 1, n) != 1:
                return False
    return True


def generate_challenge(c):
    a = randint(2, c - 1)
    while gcd(a, c) != 1:
        a = randint(2, c - 1)
    k = randint(2, c - 1)
    return (a, pow(a, k, c))


def get_flag():
    with open('flag.txt', 'r') as f:
        return f.read()

if _name_ == '_main_':
    c = int(input('c = '))

    if log(c, 2) < 512:
        print(f'c must be least 512 bits large.')
    elif not check(c):
        print(f'No cheating!')
    else:
        a, b = generate_challenge(c)
        print(f'a = {a}')
        print(f'a^k = {b} (mod c)')

        k = int(input('k = '))

        if pow(a, k, c) == b:
            print(get_flag())
        else:
            print('Wrong k')
```

</details>

### So what's going on - First Observations

When we ncat to the challenge we are prompted to enter an integer, `c`, which will then be checked and kept if it is 512 bits or larger as well as if it manages to pass the `check` function —we'll come back to this function later. After this, a discrete logarithm problem is generated in the multiplicative group of integers modulo `c`, with the flag being outputted if we manage to retrieve the right `k`.

### Part 1: The Discrete Logarithm Problem

What exactly is the program checking for when we enter `c` and `k`.

$$ a ^ k \equiv b \pmod{c}$$

Modular exponentiation is the process of taking $a$ to the power $k$ modulo $c$, and getting a result $b$. Conversely, computing the discrete logarithm involves being given $a$, $b$, and $c$ and retrieving $k$ — our task today.

Modular exponentiation can be computed in logarithmic time, using techniques like fast exponentiation, while there exists no efficient algorithms for calculating the discrete logarithm, with the fastest running in time proportional to that of the square root of `c`. This lends it use as a trapdoor function — similar to how integer multiplication and factorisation is used. The most notable example would be its use in the Diffie-Hellman Key exchange algorithm.

### Part 2: Fermat's Little Theorem

Now, let's return to the `check` function.

Firstly, it returns False if the input, `n` is prime. Afterwards, it runs Fermat's primality test using 50 randomly generated bases, and returns True, if `n` is a Fermat Pseudoprime to these 50 bases.

$$a ^{p-1} \equiv 1 \pmod{p}$$
Fermat's Little Theorem states that for any prime `p`, and any coprime integer `a`, this congurence holds.

The relation serves as the basis for the Fermat primality test, a probabilistic test where random values of `a` are chosen, and it is checked whether the above congurence holds.

However, the converse of Fermat's Little Theorem does not hold (hencewhy the test is probabilistic). When the above congurence holds for a singular base `a` and a composite module `m`, `m` is called a Fermat pseudoprime to base `a`.

### Part 3: Carmichael Numbers

Carmichael numbers are integers which are Fermat pseudoprimes to _all_ bases with coprime integers `a`. The smallest Carmichael number is 561, and we shall use it as a proof of concept for our solve.

561, like all Carmichael numbers, is composite — $561 = 3 \cdot 11 \cdot 17$.

We note that for each of these prime factors, Fermat's Little Theorem holds, given that a is coprime to 561:

$$
\begin{aligned}
a ^{2} &\equiv 1 \pmod{3} \\
a ^{10} &\equiv 1 \pmod{11} \\
a ^{16} &\equiv 1 \pmod{17} \\
\end{aligned}
$$

Hence, it follows that:

$$
\begin{aligned}
(a ^{2}) ^{40} &\equiv a^{80} &\equiv 1 \pmod{3} \\
(a ^{10}) ^{8} &\equiv a^{80} &\equiv 1 \pmod{11} \\
(a ^{16}) ^{5} &\equiv a^{80} &\equiv 1 \pmod{17} \\
\end{aligned}
$$

By using Chinese Remainder Theorem, given the fact that 3, 11, and 17 are coprime, we get:

$$ a ^{80} \equiv a ^{0} \equiv 1 \pmod{561} $$

Intuitively, we may deduce then, that the powers of `a mod 561` thus cycle with a period of 80. In general, we may apply this result to other Carmichael number, as a result of Korselt's criterion which states that:

> A positive composite integer `n` is a Carmichael number if and only if `n` is square-free, and for all prime divisors `p` it is true that `p-1` divides `n-1`.

A proof of Korselt's criterion is linked below [[1]](#1).

Thus, we arrive at the following result:

$$
a^{\text{lcm}((p_1 - 1), (p_2 - 1), \ldots, (p_n - 1))} \equiv a  ^0 \equiv 1 \pmod{c}
$$

where $(p_1, p_2, \ldots, p_n)$ are the prime factors of a Carmichael number `c`, and `a` is coprime to `c`.

### Back to the challenge

Here, we have some control of `c`, and by choosing a Carmichael number as `c` we can dramatically reduce the number of elements in the Cyclic Group, and thus reduce the number of candidates for `k` that we need to slog through.

It is known there exists infinitely many Carmichael numbers, and there exist Carmichael numbers constructed with any number of prime factors. There exist efficient algorithms known for constr Carmichael numbers with large numbers of prime factors [[2]](#2).

Looking around, we find a repository containing Carmichael numbers constructed with `n` number of primes, for many `n`, which will be linked below [[3]](#3).

We are given the condition that `c` must be at least 512 bits long, and we can comb through the repository to find certain candidate `c`. From there, we can further prune and select a `c` which has a small $\text{lcm}((p_1 - 1), (p_2 - 1), \ldots, (p_n - 1))$, and hence a smaller pool of possible candidate `k`s to cycle through.

Here, we decided to go with the entry in the repo with 54 entries:

```
import math
factors = [17, 23, 29, 31, 43, 53, 61, 67, 71, 79, 89, 97, 113, 211, 241, 313,
331, 337, 353, 421, 463, 521, 547, 617, 661, 673, 859, 881, 911, 1093, 1249,
1321, 2003, 2081, 2311, 2731, 2861, 3121, 3361, 3433, 3697, 4621, 5281, 6007,
7393, 8737, 9241, 13729, 14561, 18481, 21841, 48049, 96097, 120121]

c = math.prod(factors)
print("c = ", c )

LCM = math.lcm(*[p - 1 for p in factors])
print("LCM = ", LCM )
```

> c = 8351821939818255435839179070212853762455766382432438241593291264697108308988688528931862062439983416253122871810708342898321562213519777971502173767866062283041
>
> LCM = 480480

Now we can be rest assured that `k` is less than 480480.

Sending `c` to the server we get:

```
c = 8351821939818255435839179070212853762455766382432438241593291264697108308988688528931862062439983416253122871810708342898321562213519777971502173767866062283041
a = 1815120154456692058957703748811902268119448091311411197746192910064566726069240510198428036178921308011451988524017924729945383312006739681518975831386819028101
a^k = 4486226847260431407858301073558064658307827809121246484066840227702859979117591536704412259260206995207229328991577915502498733976501836874171948252155907107175 (mod c)
```

Given this, we can write an elementary brute force algorithm in order to retrieve a possible `k`.

```
LHS = 1
a = 1815120154456692058957703748811902268119448091311411197746192910064566726069240510198428036178921308011451988524017924729945383312006739681518975831386819028101
target = 4486226847260431407858301073558064658307827809121246484066840227702859979117591536704412259260206995207229328991577915502498733976501836874171948252155907107175
k = 0
while LHS != target:
  LHS = LHS * a % c
  k += 1
k
```

> 346974

The code executes in a fraction of a second, and we get `k = 346974`.

Sending `346974`...

![Flag output](/blog/images/writeups/groups/screenshot-flag.png)

Out comes the flag. `uiuctf{c4rm1ch43l_7adb8e2f019bb4e0e8cd54e92bb6e3893}`.

### References

- <a id="1">[1]</a> [A proof of Korselt's criterion](https://proofwiki.org/wiki/Korselt%27s_Theorem)
- <a id="2">[2]</a> [Constructing Carmichael numbers through improved subset-product algorithms, Alford et. al](https://arxiv.org/abs/1203.6664)
- <a id="3">[3]</a> [Repository containing Carmichael numbers with many prime factors, drazioti](https://github.com/drazioti/Carmichael/tree/master)

### Further Reading

- [Carmichael's Function](https://en.wikipedia.org/wiki/Carmichael_function)
- [Other Kinds of Carmichael Numbers, such as Lucas-Carmichael Numbers - Analogus pseudoprimes of Lucas Primality Tests](https://en.wikipedia.org/wiki/Carmichael_number#Lucas%E2%80%93Carmichael_number)

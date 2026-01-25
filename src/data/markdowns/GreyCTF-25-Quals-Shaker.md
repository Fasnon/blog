### Topic: Crypto, 87 solves / 705 points

### Idea/Concepts: XOR is symmetric, Reuse of "private keys"

Chall description:

Author: hadnot

You found a shaker. Can you get the flag out?

`nc challs.nusgreyhats.org 33302 `

### Source Code

<details>
  <summary></summary>
  
```
import random
import hashlib

class Shaker:

    def __init__(self, state):
        self.state = state
        self.x = random.randbytes(64)
        self.p = [i for i in range(64)]
        random.shuffle(self.p)

    def permute(self):
        self.state = [self.state[_] for _ in self.p]

    def xor(self):
        self.state = [a^b for a,b in zip(self.state, self.x)]

    def shake(self):
        self.xor()
        self.permute()

    def reset(self):
        random.shuffle(self.p)
        self.shake()

    def open(self):
        self.xor()
        return self.state

with open("flag.txt", "r") as f:
flag = f.read().encode()

assert(len(flag) == 64)
assert(hashlib.md5(flag).hexdigest() == "4839d730994228d53f64f0dca6488f8d")
s = Shaker(flag)

ct = 0
MAX_SHAKES = 200
MENU = """Choose an option:

1. Shake the shaker
2. See inside
3. Exit
   > """

while True:
choice = input(MENU)
if choice == '1':
if (ct >= MAX_SHAKES):
print("The shaker broke...")
exit(0)
s.shake()
ct += 1
print(f"You have shaken {ct} times.")

    if choice == '2':
        ret = s.open()
        s.reset()
        print(f"Result: {bytes(ret).hex()}")

    if choice == '3':
        exit(0)

```
</details>

Just after the CTF ended, I was pleasantly surprised to see that the intended solution involved around a hundred attempts to get the flag.
Here, I would like to share an approach that just took one netcat session and less than 100 sendlines.


**Contents**\
.\
│\
├── Function Analysis\
│  ├── [0. Shaker Initialisation](#0-shaker-initialisation)\
│  └── [1. Shake the Shaker](#1-shake-the-shaker)\
│  └── [2. See Inside](#2-see-inside)\
│\
├── [Key Observations](#key-observations)\
│\
├── [Strategy](#strategy)\
│\
├── [Solve](#solve)\
│\
└── [Closing Thoughts](#closing-thoughts)

But before all that, let's review the functions present:

### 0. Shaker initialisation

We first recognise that it is easier to deal with the problem by treating it in terms of individual bytes.

![Frame 8](https://github.com/user-attachments/assets/ef816864-f9ef-43a9-84bc-48f8eadce018)


Following this, we are prompted with two choices on how to proceed with the Menu, what exactly does each do?

### 1. Shake the shaker
![Frame 9](https://github.com/user-attachments/assets/94afdde4-f3dd-4ac6-81a1-feef93d4d0c1)

### 2. See inside
![Frame 10](https://github.com/user-attachments/assets/e6c6c4ef-14a1-48fa-a92e-6da6161ba7b5)

## Key Observations
What stood out to me was choice 2,  `See inside` itself. In fact, in my solution, I didn't even utilise choice `1`.

Let's see what happens when we repeatedly choose choice 2:

1. The state is not shuffled before XOR'ing for the first time

> _Why is this noteworthy?_ If we manage to retrieve `x` for the first `open`, we can simply XOR the first output and retrieve the `flag`.

2.  At no point in the code is `x` shuffled or altered

> _Why is this noteworthy?_ Perhaps we can build up `x` over numerous runs or outputs

3.  All of the original bytes of the flag are retained every time the function is ran

> _Why is this noteworthy?_ We can definitively say then that, if we repeatedly run `See inside`, all results will be s[n] ^ x[m]

4. We can retrieve the first 5 bytes of `x` since we know the flag format, and the first output

> _Why is this noteworthy?_ This observation, cobbled with note 3, is the smoking gun of this attack vector. We thus are able to build a set of all characters that are part of the flag!

## Strategy
Let's put everything together.

We can thus formulate a solve of 2 steps:
1. Build up the set of potential characters
![Frame 11](https://github.com/user-attachments/assets/7764342f-91ed-49d5-bc9b-162cbec0efcd)

Note that in actuality we would not know the indices of each output, but we do know they must be part of the flag.

2. Run through the candidates for each value of x, xor with each output, and discard if the result is not part of the set created.
![Frame 12](https://github.com/user-attachments/assets/7cd6e67f-02e3-4993-b9da-779fda52cd3e)


## Solve
First, we netcat to the server and send  `2` many times. Here, I use piping to create a text file for easier analysis later on.

> nc challs.nusgreyhats.org 33302 > shaker.txt

Afterwards we extract and process the data into python and implement the above strategy.

```

with open('shaker.txt', 'r') as file:
content = file.read()

outputs = [n.split(" ")[-1] for n in content.split("\n")[4::5]]
first_out = bytes.fromhex(outputs[0])

known_x = [a^b for a,b in zip(b"grey{", bytes.fromhex("e27adcca3dc8aff80f6bdc2e5af22367"))]

safe = []

# building up the set of known bytes in the flag in safe

for n in outputs:
safenew = [a^b for a,b in zip(known_x, bytes.fromhex(n))]
for m in safenew:
if m not in safe:
safe += [m]
noneof = ""

# for each index, test each candidate to make sure they produce a "safe" result, a byte part of the flag

for \_ in range(59):
for m in range(0,255):
flag = True
cand = bytes(known_x)
cand += bytes([m])

        for output in outputs:
            if output != "":
                cand_xor = cand[_+5] ^ bytes.fromhex(output)[_+5]
                if cand_xor not in safe:
                    flag= False
                    break

        if flag:

# print(m)

            known_x += bytes([m])

# print(known_x)

            break
    print("Flag so far: ", "".join([chr(a^b) for a,b in zip(known_x, first_out)]))
    print("done", (_ + 6), "/ 64")

```

Shortly after we run the code, we get a nice building up of the flag, letter by letter
```

Flag so far: grey{k
done 6 / 64
Flag so far: grey{ki
done 7 / 64
Flag so far: grey{kin
done 8 / 64
Flag so far: grey{kind
done 9 / 64

a few more lines

Flag so far: grey{kinda_long_flag_but_whatever_65k2n427c61ww064ac3vhzigae2q
done 62 / 64
Flag so far: grey{kinda_long_flag_but_whatever_65k2n427c61ww064ac3vhzigae2qg
done 63 / 64
Flag so far: grey{kinda_long_flag_but_whatever_65k2n427c61ww064ac3vhzigae2qg}
done 64 / 64

```

## Closing Thoughts
Even if the flag format was not given, we would still be able to construct `safe` based on the knowledge that the flag must comprise printable ASCII character, though much more outputs are required.

Then, we see that the minimum numbers of outputs we need to use is somewhere around (64-5) / 5 rounded up to 12, where each new output gives exactly five new known safe values.

When playing around, I noticed that I could pretty reliably get the flag with only around 45 outputs needed, and almost always with 70 or more.

Although I haven't fully explored it, I believe that the weakness used for a possible exploit path using `1. Shake the shaker` repeatedly would be similar to that of the [100 prisoners' problem](https://en.wikipedia.org/wiki/100_prisoners_problem#Optimality)
, since here, `p` does not change, meaning that we can repeatedly run `1` a highly factorisable number of times. Now, it is likely that the byte has fully cycled, leading to the plaintext getting outputted (after the various XORs cancel out). However, this involves many runs and seeing which bytes get outputted more often...
```

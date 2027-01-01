# aes-but-twice
### vsCTF 2024
### Topic: Crypto, 65 Solves/ 470 Points
### Idea/Concepts: Block Cyphers, Modes of Encryption


Chall description:

AES-CTR is pretty secure! So is CBC. Plus those cosmic rays are really messing up my ciphertexts. What if i encrypt with both?

nc vsc.tf 5000

### Source Code

<details>
  <summary>chall.py</summary>

```
#!/usr/local/bin/python
if __name__ != "__main__":
    raise Exception("not a lib?")
import os
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
from Crypto.Util import Counter

nonce = os.urandom(8)
iv = os.urandom(16)
key = os.urandom(16)
CTR_ENC = AES.new(key, AES.MODE_CTR, nonce=nonce)
CBC_ENC = AES.new(key, AES.MODE_CBC, iv=iv)


def ctr_encrypt(data):
    return CTR_ENC.encrypt(pad(data, 16)).hex()


def cbc_encrypt(data):
    return CBC_ENC.encrypt(pad(data, 16)).hex()


flag = pad(open("flag.txt", "rb").read(), 16)
print(ctr_encrypt(flag))
print(cbc_encrypt(flag))
print(nonce.hex())
while True:
    try:
        inp = input()
        if inp == "exit":
            break
        data = bytes.fromhex(inp)
        print(ctr_encrypt(data))
        print(cbc_encrypt(data))
    except Exception:
        pass

```

</details>

## Solve
Here, we are given two strings of the flag encoded in AES, with the same key, one using the CTR, and one using the CBC mode of encryption. We are also given an oracle which allows us to encode another input with these two modes of encryption.

![AES counter mode diagram](/blog/images/writeups/aes-but-twice/ctr-mode.png)
![AES cipher block chaining diagram](/blog/images/writeups/aes-but-twice/cbc-mode.png)

Diagrams explaining how each mode of encryption works.

Here, our solves involves reconstructing the <Nonce, Counter + n> string, xoring it with the IV, using the oracle to find the output of the <Nonce, Counter + n> encryption, xoring with the counter output in order to find the flag. Kindly refer to the diagram below, designed to aid understanding.


![Diagram of the AES-CTR and CBC oracle solve](/blog/images/writeups/aes-but-twice/solve-diagram.png)

```
conn = remote('vsc.tf',5000)


ctr_flag = bytes.fromhex(str(conn.recvline().strip())[2:-1])
cbc_flag = bytes.fromhex(str(conn.recvline().strip())[2:-1])
nonce = str(conn.recvline().strip())[2:-1]
nonce_ctr = bytes.fromhex(base + "00" * 8 )
```




```
l = [a ^ b for a,b in zip(cbc[-16:], full)]
l = bytes(l)
l = binascii.hexlify(l)
l = l + b'\n'
conn.send(l)

ctr2 = bytes.fromhex(str(conn.recvline().strip())[2:-1])
cbc2 = bytes.fromhex(str(conn.recvline().strip())[2:-1])
# print(conn.recvline())
bytes([a ^ b for a,b in zip(ctr_flag[:16], cbc2)])
```
> b'vsctf{me_wen_cbc'

```
l2 =  [a ^ b for a,b in zip(cbc2[16:], bytes.fromhex(base + "00" * 7 + "01"))]
l2 = binascii.hexlify(bytes(l2) )
l2 = l2 + b'\n'
conn.send(l2)

ctr3 = bytes.fromhex(str(conn.recvline().strip())[2:-1])
cbc3 = bytes.fromhex(str(conn.recvline().strip())[2:-1])

bytes([a ^ b for a,b in zip(ctr_flag[16:32], cbc3)])
```
> b'_6c855453171638d'

```
l2 =  [a ^ b for a,b in zip(cbc2[16:], bytes.fromhex(base + "00" * 7 + "02"))]
l2 = binascii.hexlify(bytes(l2) )
l2 = l2 + b'\n'
conn.send(l2)

ctr3 = bytes.fromhex(str(conn.recvline().strip())[2:-1])
cbc3 = bytes.fromhex(str(conn.recvline().strip())[2:-1])

bytes([a ^ b for a,b in zip(ctr_flag[16:32], cbc3)])
```
> b'5}\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e\x0e'


Combining these we get:
> vsctf{me_wen_cbc_6c855453171638d5}

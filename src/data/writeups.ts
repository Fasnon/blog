import type { WriteUpInfo } from '@/types/writeup'

import shakerWriteup from '@/data/markdowns/GreyCTF-25-Quals-Shaker.md?raw';
import winterWriteup from '@/data/markdowns/DiceQuals-24-Quals-winter.md?raw';
import groupsWriteup from '@/data/markdowns/UIUCTF-24-Groups.md?raw';
import aesButTwiceWriteup from '@/data/markdowns/vsCTF-24-aes-but-twice.md?raw';


export const writeups: WriteUpInfo[] = [
  {
    ctf: 'Grey CTF 2025 Quals',
    title: 'Shaker',
    awards: "This writeup was one of 5 chosen for a 200 SGD prize",
    description: 'You found a shaker. Can you get the flag out?',
    team: 'Solo',
    cats: ['crypto'],
    numSolves: 87,
    numPoints: 705,
    attachments: [],
    sourceUrl: shakerWriteup,
    datePosted: '2025-06-02',
    lastUpdated: '2025-06-02',
  },
  {
    ctf: 'DiceCTF 2024 Quals',
    title: 'winter',
    awards: "This writeup was chosen for a 100 USD prize",
    description: 'A simple implementation of the Winternitz signature scheme. nc mc.ax 31001' ,
    excerpt: 'A Winternitz signature scheme.',
    favourite: true,
    team: 'TOP PROGRAMMER 2005 DATABASE MAESTRO',
    cats: ['crypto'],
    numSolves: 169,
    numPoints: 116,
    attachments: [],
    sourceUrl: winterWriteup,
    datePosted: '2024-02-06',
    lastUpdated: '2024-02-07',
  },
  {
    ctf: 'UIUCTF 2024',
    title: 'Groups',
    description: 'My friend told me that cryptography is unbreakable if moduli are Carmichael numbers instead of primes. I decided to use this CTF to test out this theory.' ,
    team: 'TOP PROGRAMMER 2005 DATABASE MAESTRO',
    cats: ['crypto'],
    numSolves: 105,
    numPoints: 431,
    attachments: [],
    sourceUrl: groupsWriteup,
    datePosted: '2024-07-08',
    lastUpdated: '2024-07-08',
  },
  {
    ctf: 'vsCTF 2024',
    title: 'aes-but-twice',
    description: 'AES-CTR is pretty secure! So is CBC. Plus those cosmic rays are really messing up my ciphertexts. What if i encrypt with both?',
    team: 'TOP PROGRAMMER 2005 DATABASE MAESTRO',
    cats: ['crypto'],
    numSolves: 65,
    numPoints: 470,
    attachments: [],
    sourceUrl: aesButTwiceWriteup,
    datePosted: '2024-07-29',
    lastUpdated: '2024-07-29',
  },
]

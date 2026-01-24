import type { WriteUpInfo } from '@/types/writeup'

export const writeups: WriteUpInfo[] = [
  {
    ctf: 'HackTheBox',
    title: 'Breaking RSA with reused primes',
    description: 'Exploiting poor key generation',
    team: 'Solo',
    cats: ['crypto'],
    numSolves: 42,
    numPoints: 300,
    attachments: [],
    sourceUrl: 'https://github.com/you/writeup',
    datePosted: '2024-08-12',
    lastUpdated: '2024-08-12',
  },
  {
    ctf: 'HackTheBox',
    title: 'Breaking RSA with reused primes',
    description: 'Exploiting poor key generation',
    team: 'Solo',
    cats: ['crypto', 'pwn'],
    numSolves: 42,
    numPoints: 300,
    attachments: [],
    sourceUrl: 'https://github.com/you/writeup',
    datePosted: '2024-08-12',
    lastUpdated: '2024-08-12',
  },
]

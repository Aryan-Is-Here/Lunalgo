import type { Algorithm } from '../../../engine/types'
import c from './huffman.c?raw'
import cpp from './huffman.cpp?raw'
import java from './Huffman.java?raw'
import { input, type HuffmanInput } from './input'
import { huffmanFrames, type HuffmanState } from './steps'
import { HuffmanView } from './View'

export const algorithm: Algorithm<HuffmanInput, HuffmanState> = {
  aside: '(common is short)',
  about: [
    'Computers usually spend the same number of bits on every character. Huffman coding gives common characters short codes and rare ones long codes, so the whole text gets smaller without losing anything.',
    'It joins the two rarest symbols, treats the pair as one symbol, and repeats until a single tree is left. The path from the root to a symbol spells its code. No code is the start of another, so the bits can be read back without any separators.',
  ],
  uses: [
    'ZIP and PNG files, as the last step of their compression',
    'JPEG images and MP3 sound',
    'Sending text over slow connections',
  ],
  advantages: [
    'No other code with whole bits per symbol makes the text shorter',
    'Lossless: decoding gives back exactly the same text',
    'Decoding is simple, one bit at a time down the tree',
  ],
  disadvantages: [
    'The code table has to be sent along with the text',
    'You need the counts first, so the text is read twice',
    'Saves almost nothing when all symbols are equally common',
  ],
  costs: [
    { label: 'Build the tree', tex: 'O(n \\log n)', why: 'n is the number of different symbols. Each of the n - 1 joins uses the heap three times.' },
    { label: 'Encode', tex: '\\Theta(b)', why: 'One table lookup per character, then its bits are written. b is the number of bits.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'The tree has 2n - 1 nodes.' },
  ],
  input,
  run: huffmanFrames,
  code: { cpp, java, c },
  View: HuffmanView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'Just joined' },
    { mark: 'done', label: 'Has its code' },
  ],
}

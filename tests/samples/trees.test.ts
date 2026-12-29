import { input as bInput } from '../../src/algorithms/trees/b-tree/input'
import { bTreeFrames, type BTreeState } from '../../src/algorithms/trees/b-tree/steps'
import { input as binomialInput } from '../../src/algorithms/trees/binomial-heap/input'
import { binomialFrames } from '../../src/algorithms/trees/binomial-heap/steps'
import { input as fibonacciInput } from '../../src/algorithms/trees/fibonacci-heap/input'
import { fibonacciFrames } from '../../src/algorithms/trees/fibonacci-heap/steps'
import type { HeapInput, HeapOperation } from '../../src/algorithms/trees/heaps'
import type { HeapNode } from '../../src/algorithms/trees/HeapTrees'
import { input as redInput } from '../../src/algorithms/trees/red-black-tree/input'
import { redBlackFrames, type RedBlackState } from '../../src/algorithms/trees/red-black-tree/steps'
import type { InputSpec } from '../../src/engine/types'
import { checkSamples } from '../compile'

/*
 * Every test program prints its whole tree from the root down, so not only the
 * keys but the shape has to match the visualizer. Deleting starts from such a
 * printed tree, since those files have no insert.
 */
const folder = (id: string) => `src/algorithms/trees/${id}`
const some = <Input extends { operation: string }>(spec: InputSpec<Input>, operation: Input['operation'], count = 60): Input[] =>
  [{ ...spec.initial, operation }, ...Array.from({ length: count }, () => spec.random({ ...spec.format(spec.initial), operation }))]

/** Each key with 1 if red, parents first. */
function redTree({ nodes, root }: RedBlackState): number[] {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const walk = (id: number | null): number[] => (id === null ? [] : [by.get(id)!.key, Number(by.get(id)!.red), ...walk(by.get(id)!.left), ...walk(by.get(id)!.right)])
  return walk(root)
}
/** Each node's number of keys, its keys and its number of kids, parents first. */
function bTree({ nodes, root }: BTreeState): number[] {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const walk = (id: number): number[] => { const { keys, kids } = by.get(id)!; return [keys.length, ...keys, kids.length, ...kids.flatMap(walk)] }
  return walk(root)
}
/** Each key with its number of children and whatever `more` adds, parents first. */
function heap<Node extends HeapNode>(nodes: Node[], roots: number[], more: (node: Node) => number[] = () => []): number[] {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const walk = (id: number): number[] => { const node = by.get(id)!; return [node.key, node.kids.length, ...more(node), ...node.kids.flatMap(walk)] }
  return roots.flatMap(walk)
}

const redIn = some(redInput, 'insert')
const redOut = some(redInput, 'delete')
const bIn = some(bInput, 'insert')
const bOut = some(bInput, 'delete')
const heaps = (spec: InputSpec<HeapInput>, operations: HeapOperation[]) => operations.flatMap((operation) => some(spec, operation, 40))
const fibonacci = heaps(fibonacciInput, ['insert', 'extract', 'decrease'])
const binomial = heaps(binomialInput, ['insert', 'merge', 'extract', 'decrease'])

const kinds: HeapOperation[] = ['insert', 'merge', 'extract', 'decrease']
/** Operation, number of keys, the keys, then what the operation needs. */
const heapCase = ({ operation, numbers, others, times, changes }: HeapInput) =>
  [kinds.indexOf(operation), numbers.length, ...numbers, ...(operation === 'merge' ? others : operation === 'extract' ? [times] : operation === 'decrease' ? changes.flat() : [])]
const taken = ({ operation, numbers, times }: HeapInput) => (operation === 'extract' ? [...numbers].sort((a, b) => a - b).slice(0, times) : [])

const redDump = {
  cpp: 'auto dump = [&](auto& self, Node* x) -> void { if (x == t.nil) return; out.push_back(x->key); out.push_back(x->color == RED); self(self, x->child[0]); self(self, x->child[1]); }; dump(dump, t.root);',
  java: (name: string) => `class Dump { void of(${name}.Node x) { if (x == t.nil) return; out.add(x.key); out.add(x.color ? 1 : 0); of(x.child[0]); of(x.child[1]); } } new Dump().of(t.root);`,
  c: 'void dump(Node *x) { if (x == t.nil) return; out[m++] = x->key; out[m++] = x->color == RED; dump(x->child[0]); dump(x->child[1]); } dump(t.root);',
}
const redNew = {
  cpp: 'Node* nil = new Node{0, BLACK, nullptr, {nullptr, nullptr}}; Tree t{nil, nil};',
  c: 'Node *nil = calloc(1, sizeof(Node)); nil->color = BLACK; Tree t = {nil, nil};',
}
const bDump = {
  cpp: 'auto dump = [&](auto& self, Node* x) -> void { out.push_back(x->keys.size()); for (int k : x->keys) out.push_back(k); out.push_back(x->kids.size()); for (Node* y : x->kids) self(self, y); }; dump(dump, root);',
  java: (name: string) => `class Dump { void of(${name}.Node x) { out.add(x.keys.size()); out.addAll(x.keys); out.add(x.kids.size()); for (${name}.Node y : x.kids) of(y); } } new Dump().of(root);`,
  c: 'void dump(Node *x) { out[m++] = x->n; for (int k = 0; k < x->n; k++) out[m++] = x->keys[k]; int kids = leaf(x) ? 0 : x->n + 1; out[m++] = kids; for (int k = 0; k < kids; k++) dump(x->kids[k]); } dump(root);',
}

checkSamples([
  {
    name: 'red-black insert',
    folder: folder('red-black-tree'),
    files: { cpp: 'red_black_insert.cpp', java: 'RedBlackInsert.java', c: 'red_black_insert.c' },
    body: {
      cpp: `${redNew.cpp} for (int x : v) insert(t, x); ${redDump.cpp}`,
      java: `RedBlackInsert t = new RedBlackInsert(); for (int x : v) t.insert(x); ${redDump.java('RedBlackInsert')}`,
      c: `${redNew.c} for (int i = 0; i < size; i++) insert(&t, v[i]); ${redDump.c}`,
    },
    cases: redIn.map(({ numbers }) => numbers),
    expected: redIn.map((value) => redTree(redBlackFrames(value).at(-1)!.state)),
  },
  {
    name: 'red-black delete',
    folder: folder('red-black-tree'),
    files: { cpp: 'red_black_delete.cpp', java: 'RedBlackDelete.java', c: 'red_black_delete.c' },
    body: {
      cpp: `${redNew.cpp} int n = v[0]; for (int i = 0; i < n; i++) { int key = v[1 + 2 * i]; Node *p = t.nil, *x = t.root; while (x != t.nil) { p = x; x = x->child[key > x->key]; } Node* z = new Node{key, v[2 + 2 * i] ? RED : BLACK, p, {t.nil, t.nil}}; if (p == t.nil) t.root = z; else p->child[key > p->key] = z; } for (size_t i = 1 + 2 * n; i < v.size(); i++) remove(t, v[i]); ${redDump.cpp}`,
      java: `RedBlackDelete t = new RedBlackDelete(); int n = v[0]; for (int i = 0; i < n; i++) { int key = v[1 + 2 * i]; RedBlackDelete.Node p = t.nil, x = t.root; while (x != t.nil) { p = x; x = x.child[key > x.key ? 1 : 0]; } RedBlackDelete.Node z = new RedBlackDelete.Node(key, v[2 + 2 * i] == 1, p, t.nil); if (p == t.nil) t.root = z; else p.child[key > p.key ? 1 : 0] = z; } for (int i = 1 + 2 * n; i < v.length; i++) t.remove(v[i]); ${redDump.java('RedBlackDelete')}`,
      c: `${redNew.c} int n = size ? v[0] : 0; for (int i = 0; i < n; i++) { int key = v[1 + 2 * i]; Node *p = t.nil, *x = t.root; while (x != t.nil) { p = x; x = x->child[key > x->key]; } Node *z = calloc(1, sizeof(Node)); z->key = key; z->color = v[2 + 2 * i] ? RED : BLACK; z->parent = p; z->child[0] = z->child[1] = t.nil; if (p == t.nil) t.root = z; else p->child[key > p->key] = z; } for (int i = 1 + 2 * n; i < size; i++) removeKey(&t, v[i]); ${redDump.c}`,
    },
    cases: redOut.map((value) => [value.numbers.length, ...redTree(redBlackFrames({ ...value, operation: 'insert' }).at(-1)!.state), ...value.remove]),
    expected: redOut.map((value) => redTree(redBlackFrames(value).at(-1)!.state)),
  },
  {
    name: 'B-tree insert',
    folder: folder('b-tree'),
    files: { cpp: 'b_tree_insert.cpp', java: 'BTreeInsert.java', c: 'b_tree_insert.c' },
    body: {
      cpp: `Node* root = new Node; for (size_t i = 1; i < v.size(); i++) root = insert(root, v[0], v[i]); ${bDump.cpp}`,
      java: `BTreeInsert.Node r = new BTreeInsert.Node(); for (int i = 1; i < v.length; i++) r = BTreeInsert.insert(r, v[0], v[i]); BTreeInsert.Node root = r; ${bDump.java('BTreeInsert')}`,
      c: `Node *root = calloc(1, sizeof(Node)); for (int i = 1; i < size; i++) root = insert(root, v[0], v[i]); ${bDump.c}`,
    },
    cases: bIn.map(({ t, numbers }) => [t, ...numbers]),
    expected: bIn.map((value) => bTree(bTreeFrames(value).at(-1)!.state)),
  },
  {
    name: 'B-tree delete',
    folder: folder('b-tree'),
    files: { cpp: 'b_tree_delete.cpp', java: 'BTreeDelete.java', c: 'b_tree_delete.c' },
    body: {
      cpp: `size_t i = 1; auto read = [&](auto& self) -> Node* { Node* x = new Node; for (int n = v[i++]; n > 0; n--) x->keys.push_back(v[i++]); for (int n = v[i++]; n > 0; n--) x->kids.push_back(self(self)); return x; }; Node* root = read(read); while (i < v.size()) root = removeKey(root, v[0], v[i++]); ${bDump.cpp}`,
      java: `class Read { int i = 1; BTreeDelete.Node node() { BTreeDelete.Node x = new BTreeDelete.Node(); for (int n = v[i++]; n > 0; n--) x.keys.add(v[i++]); for (int n = v[i++]; n > 0; n--) x.kids.add(node()); return x; } } Read read = new Read(); BTreeDelete.Node r = read.node(); while (read.i < v.length) r = BTreeDelete.removeKey(r, v[0], v[read.i++]); BTreeDelete.Node root = r; ${bDump.java('BTreeDelete')}`,
      c: `int i = 1; if (!size) return 1; Node *read(void) { Node *x = calloc(1, sizeof(Node)); x->n = v[i++]; for (int k = 0; k < x->n; k++) x->keys[k] = v[i++]; int kids = v[i++]; for (int k = 0; k < kids; k++) x->kids[k] = read(); return x; } Node *root = read(); while (i < size) root = removeKey(root, v[0], v[i++]); ${bDump.c}`,
    },
    cases: bOut.map((value) => [value.t, ...bTree(bTreeFrames({ ...value, operation: 'insert' }).at(-1)!.state), ...value.remove]),
    expected: bOut.map((value) => bTree(bTreeFrames(value).at(-1)!.state)),
  },
  {
    name: 'Fibonacci heap',
    folder: folder('fibonacci-heap'),
    files: { cpp: 'fibonacci_heap.cpp', java: 'FibonacciHeap.java', c: 'fibonacci_heap.c' },
    body: {
      cpp: 'Heap h; Node* at[100]; int n = v[1]; size_t i = 2; for (; i < (size_t)n + 2; i++) at[v[i]] = insert(h, v[i]); if (v[0] == 2) for (int k = 0; k < v[i]; k++) out.push_back(extractMin(h)); if (v[0] == 3) { extractMin(h); for (; i < v.size(); i += 2) { decreaseKey(h, at[v[i]], v[i + 1]); at[v[i + 1]] = at[v[i]]; } } auto dump = [&](auto& self, Node* ring) -> void { if (!ring) return; Node* x = ring; do { out.push_back(x->key); out.push_back(x->degree); out.push_back(x->marked); self(self, x->child); x = x->right; } while (x != ring); }; dump(dump, h.min);',
      java: 'FibonacciHeap h = new FibonacciHeap(); FibonacciHeap.Node[] at = new FibonacciHeap.Node[100]; int n = v[1], i = 2; for (; i < n + 2; i++) at[v[i]] = h.insert(v[i]); if (v[0] == 2) for (int k = 0; k < v[i]; k++) out.add(h.extractMin()); if (v[0] == 3) { h.extractMin(); for (; i < v.length; i += 2) { h.decreaseKey(at[v[i]], v[i + 1]); at[v[i + 1]] = at[v[i]]; } } class Dump { void of(FibonacciHeap.Node ring) { if (ring == null) return; FibonacciHeap.Node x = ring; do { out.add(x.key); out.add(x.degree); out.add(x.marked ? 1 : 0); of(x.child); x = x.right; } while (x != ring); } } new Dump().of(h.min);',
      c: 'Heap h = {NULL}; if (!size) return 1; Node *at[100]; int n = v[1], i = 2; for (; i < n + 2; i++) at[v[i]] = insert(&h, v[i]); if (v[0] == 2) for (int k = 0; k < v[i]; k++) out[m++] = extractMin(&h); if (v[0] == 3) { extractMin(&h); for (; i < size; i += 2) { decreaseKey(&h, at[v[i]], v[i + 1]); at[v[i + 1]] = at[v[i]]; } } void dump(Node *ring) { if (!ring) return; Node *x = ring; do { out[m++] = x->key; out[m++] = x->degree; out[m++] = x->marked; dump(x->child); x = x->right; } while (x != ring); } dump(h.min);',
    },
    cases: fibonacci.map(heapCase),
    expected: fibonacci.map((value) => {
      const { nodes, roots, min } = fibonacciFrames(value).at(-1)!.state
      const start = min === null ? 0 : roots.indexOf(min)
      return [...taken(value), ...heap(nodes, [...roots.slice(start), ...roots.slice(0, start)], (node) => [Number(node.marked)])]
    }),
  },
  {
    name: 'binomial heap',
    folder: folder('binomial-heap'),
    files: { cpp: 'binomial_heap.cpp', java: 'BinomialHeap.java', c: 'binomial_heap.c' },
    body: {
      cpp: 'Heap h, other; int n = v[1]; size_t i = 2; for (; i < (size_t)n + 2; i++) h = insert(h, v[i]); if (v[0] == 1) { for (; i < v.size(); i++) other = insert(other, v[i]); h = merge(h, other); } if (v[0] == 2) for (int k = 0; k < v[i]; k++) out.push_back(extractMin(h)); auto find = [&](auto& self, Node* x, int key) -> Node* { if (!x || x->key == key) return x; for (Node* y : x->kids) if (Node* z = self(self, y, key)) return z; return nullptr; }; if (v[0] == 3) for (; i < v.size(); i += 2) for (Node* x : h) if (Node* y = find(find, x, v[i])) { decreaseKey(y, v[i + 1]); break; } auto dump = [&](auto& self, Node* x) -> void { if (!x) return; out.push_back(x->key); out.push_back(x->kids.size()); for (Node* y : x->kids) self(self, y); }; for (Node* x : h) dump(dump, x);',
      java: 'BinomialHeap h = new BinomialHeap(), other = new BinomialHeap(); int n = v[1], i = 2; for (; i < n + 2; i++) h.insert(v[i]); if (v[0] == 1) { for (; i < v.length; i++) other.insert(v[i]); h.trees = BinomialHeap.merge(h.trees, other.trees); } if (v[0] == 2) for (int k = 0; k < v[i]; k++) out.add(h.extractMin()); class Tool { BinomialHeap.Node find(BinomialHeap.Node x, int key) { if (x == null || x.key == key) return x; for (BinomialHeap.Node y : x.kids) { BinomialHeap.Node z = find(y, key); if (z != null) return z; } return null; } void dump(BinomialHeap.Node x) { if (x == null) return; out.add(x.key); out.add(x.kids.size()); for (BinomialHeap.Node y : x.kids) dump(y); } } Tool tool = new Tool(); if (v[0] == 3) for (; i < v.length; i += 2) for (BinomialHeap.Node x : h.trees) { BinomialHeap.Node y = tool.find(x, v[i]); if (y != null) { BinomialHeap.decreaseKey(y, v[i + 1]); break; } } for (BinomialHeap.Node x : h.trees) tool.dump(x);',
      c: 'Heap h = {{NULL}}, other = {{NULL}}; if (!size) return 1; int n = v[1], i = 2; for (; i < n + 2; i++) h = insert(h, v[i]); if (v[0] == 1) { for (; i < size; i++) other = insert(other, v[i]); h = merge(h, other); } if (v[0] == 2) for (int k = 0; k < v[i]; k++) out[m++] = extractMin(&h); Node *find(Node *x, int key) { if (!x || x->key == key) return x; for (int k = 0; k < x->order; k++) { Node *z = find(x->kids[k], key); if (z) return z; } return NULL; } if (v[0] == 3) for (; i < size; i += 2) for (int k = 0; k < ORDERS; k++) { Node *y = find(h.tree[k], v[i]); if (y) { decreaseKey(y, v[i + 1]); break; } } void dump(Node *x) { if (!x) return; out[m++] = x->key; out[m++] = x->order; for (int k = 0; k < x->order; k++) dump(x->kids[k]); } for (int k = 0; k < ORDERS; k++) dump(h.tree[k]);',
    },
    cases: binomial.map(heapCase),
    expected: binomial.map((value) => {
      const { nodes, rows } = binomialFrames(value).at(-1)!.state
      return [...taken(value), ...heap(nodes, rows.heap!.filter((id) => id !== null))]
    }),
  },
])

import { bucketSortFrames } from '../../src/algorithms/sorting/bucket-sort/steps'
import { countingSortFrames } from '../../src/algorithms/sorting/counting-sort/steps'
import { input as heapInput, operations } from '../../src/algorithms/sorting/heap-sort/input'
import { heapFrames } from '../../src/algorithms/sorting/heap-sort/steps'
import { mergeSortFrames } from '../../src/algorithms/sorting/merge-sort/steps'
import { quickSortFrames } from '../../src/algorithms/sorting/quick-sort/steps'
import { radixSortFrames } from '../../src/algorithms/sorting/radix-sort/steps'
import { randomNumbers } from '../../src/engine/input'
import type { Language } from '../../src/engine/types'
import { checkSamples, type Sample } from '../compile'

const lists = (low: number, high: number) => [[low], [high, low], [5, 5, 5], ...Array.from({ length: 60 }, (_, i) => randomNumbers(1 + (i % 12), low, high))]

/** A function that sorts `v` in place. */
function sorter(name: string, id: string, files: Record<Language, string>, call: Record<Language, string>, cases: number[][], result: (a: number[]) => number[]): Sample {
  return {
    name,
    folder: `src/algorithms/sorting/${id}`,
    files,
    body: {
      cpp: `${call.cpp} out = v;`,
      java: `${call.java} for (int x : v) out.add(x);`,
      c: `${call.c} for (int i = 0; i < size; i++) out[m++] = v[i];`,
    },
    cases,
    expected: cases.map(result),
  }
}

const quick = (pivot: 'first' | 'last', suffix: string) => sorter(`quick sort, ${pivot} pivot`, 'quick-sort',
  { cpp: `quick_sort_${pivot}.cpp`, java: `QuickSort${suffix}.java`, c: `quick_sort_${pivot}.c` },
  { cpp: 'quickSort(v, 0, (int)v.size() - 1);', java: 'QuickSort.quickSort(v, 0, v.length - 1);', c: 'quickSort(v, 0, size - 1);' },
  lists(-99, 999), (numbers) => quickSortFrames({ numbers, pivot }).at(-1)!.state.a)

// A line is: the operation's number, position, key, then the list.
const heapCases = [heapInput.initial, ...Array.from({ length: 120 }, () => heapInput.random())]
const heap: Sample = {
  name: 'heap',
  folder: 'src/algorithms/sorting/heap-sort',
  files: { cpp: 'heap_sort.cpp', java: 'Heap.java', c: 'heap_sort.c' },
  body: {
    cpp: `
        int op = v[0], at = v[1], key = v[2];
        vector<int> a(v.begin() + 3, v.end());
        int n = a.size();
        if (op == 0) heap_sort(a);
        else if (op == 2) {
            for (int i = n / 2 - 1; i > at; i--) max_heapify(a, n, i);
            max_heapify(a, n, at);
        } else {
            build_heap(a);
            if (op == 3) out.push_back(extract_max(a));
            if (op == 4) insert(a, key);
            if (op == 5) increase_key(a, at, key);
        }
        for (int x : a) out.push_back(x);`,
    java: `
            int op = v[0], at = v[1], key = v[2], n = v.length - 3;
            int[] a = Arrays.copyOfRange(v, 3, v.length);
            if (op == 0) Heap.heapSort(a);
            else if (op == 2) {
                for (int i = n / 2 - 1; i > at; i--) Heap.maxHeapify(a, n, i);
                Heap.maxHeapify(a, n, at);
            } else {
                Heap.buildHeap(a, n);
                Heap heap = new Heap(Arrays.copyOf(a, n + 1), n);
                if (op == 3) out.add(heap.extractMax());
                if (op == 4) heap.insert(key);
                if (op == 5) heap.increaseKey(at, key);
                a = Arrays.copyOf(heap.a, heap.n);
            }
            for (int x : a) out.add(x);`,
    c: `
        int op = v[0], at = v[1], key = v[2], n = size - 3, *a = v + 3;
        if (op == 0) heap_sort(a, n);
        else if (op == 2) {
            for (int i = n / 2 - 1; i > at; i--) max_heapify(a, n, i);
            max_heapify(a, n, at);
        } else {
            build_heap(a, n);
            if (op == 3) out[m++] = extract_max(a, &n);
            if (op == 4) insert(a, &n, key);
            if (op == 5) increase_key(a, at, key);
        }
        for (int i = 0; i < n; i++) out[m++] = a[i];`,
  },
  cases: heapCases.map(({ operation, at, key, numbers }) => [operations.findIndex((o) => o.value === operation), at, key, ...numbers]),
  expected: heapCases.map((value) => {
    const { a, out } = heapFrames(value).at(-1)!.state
    return [...(out === null ? [] : [out]), ...(a as number[])]
  }),
}

checkSamples([
  sorter('merge sort', 'merge-sort', { cpp: 'merge_sort.cpp', java: 'MergeSort.java', c: 'merge_sort.c' },
    { cpp: 'mergeSort(v, 0, (int)v.size() - 1);', java: 'MergeSort.mergeSort(v, 0, v.length - 1);', c: 'mergeSort(v, 0, size - 1);' },
    lists(-99, 999), (a) => mergeSortFrames(a).at(-1)!.state.calls[0].values),
  quick('last', 'Last'),
  quick('first', 'First'),
  heap,
  sorter('counting sort', 'counting-sort', { cpp: 'counting_sort.cpp', java: 'CountingSort.java', c: 'counting_sort.c' },
    { cpp: 'int k = 0; for (int x : v) k = max(k, x); countingSort(v, k);', java: 'CountingSort.countingSort(v, Arrays.stream(v).max().getAsInt());', c: 'int k = 0; for (int i = 0; i < size; i++) if (v[i] > k) k = v[i]; countingSort(v, size, k);' },
    lists(0, 9), (a) => countingSortFrames(a).at(-1)!.state.a),
  sorter('radix sort', 'radix-sort', { cpp: 'radix_sort.cpp', java: 'RadixSort.java', c: 'radix_sort.c' },
    { cpp: 'radixSort(v);', java: 'RadixSort.radixSort(v);', c: 'radixSort(v, size);' },
    lists(0, 999), (a) => radixSortFrames(a).at(-1)!.state.a),
  sorter('bucket sort', 'bucket-sort', { cpp: 'bucket_sort.cpp', java: 'BucketSort.java', c: 'bucket_sort.c' },
    { cpp: 'bucketSort(v);', java: 'BucketSort.bucketSort(v);', c: 'bucketSort(v, size);' },
    lists(0, 99), (a) => bucketSortFrames(a).at(-1)!.state.a),
])

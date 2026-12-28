class Heap {
    int[] a;  // may have spare room at the end
    int n;    // how many items are in the heap

    Heap(int[] a, int n) {
        this.a = a;
        this.n = n;
    }

    static void maxHeapify(int[] a, int n, int i) {//@enter
        int l = 2 * i + 1, r = 2 * i + 2;
        int largest = i;
        if (l < n && a[l] > a[largest]) largest = l;  //@left
        if (r < n && a[r] > a[largest]) largest = r;  //@right
        if (largest == i) return;                     //@stop
        swap(a, i, largest);                          //@sink
        maxHeapify(a, n, largest);                    //@follow
    }

    static void buildHeap(int[] a, int n) {
        for (int i = n / 2 - 1; i >= 0; i--)          //@parent
            maxHeapify(a, n, i);                      //@parent
    }                                             //@built

    static void heapSort(int[] a) {
        buildHeap(a, a.length);                       //@build
        for (int n = a.length - 1; n > 0; n--) {
            swap(a, 0, n);                            //@retire
            maxHeapify(a, n, 0);                      //@fixRoot
        }
    }                                                 //@sorted

    int extractMax() {
        int top = a[0];                               //@top
        a[0] = a[--n];                                //@refill
        maxHeapify(a, n, 0);                          //@fixTop
        return top;                                   //@giveTop
    }

    void increaseKey(int i, int key) {
        a[i] = key;                                   //@setKey
        while (i > 0 && a[(i - 1) / 2] < a[i]) {      //@above
            swap(a, i, (i - 1) / 2);                  //@rise
            i = (i - 1) / 2;                          //@rise
        }
    }

    void insert(int key) {
        a[n++] = Integer.MIN_VALUE;                   //@grow
        increaseKey(n - 1, key);                      //@raise
    }

    static void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}

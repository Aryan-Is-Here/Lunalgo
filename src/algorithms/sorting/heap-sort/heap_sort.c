#include <limits.h>

void swap(int a[], int x, int y) {
    int t = a[x];
    a[x] = a[y];
    a[y] = t;
}

void max_heapify(int a[], int n, int i) {          //@enter
    int l = 2 * i + 1, r = 2 * i + 2;
    int largest = i;
    if (l < n && a[l] > a[largest]) largest = l;   //@left
    if (r < n && a[r] > a[largest]) largest = r;   //@right
    if (largest == i) return;                      //@stop
    swap(a, i, largest);                           //@sink
    max_heapify(a, n, largest);                    //@follow
}

void build_heap(int a[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--)           //@parent
        max_heapify(a, n, i);                      //@parent
}                                                  //@built

void heap_sort(int a[], int size) {
    build_heap(a, size);                           //@build
    for (int n = size - 1; n > 0; n--) {
        swap(a, 0, n);                             //@retire
        max_heapify(a, n, 0);                      //@fixRoot
    }
}                                                  //@sorted

int extract_max(int a[], int *n) {
    int top = a[0];                                //@top
    a[0] = a[--*n];                                //@refill
    max_heapify(a, *n, 0);                         //@fixTop
    return top;                                    //@giveTop
}

void increase_key(int a[], int i, int key) {
    a[i] = key;                                    //@setKey
    while (i > 0 && a[(i - 1) / 2] < a[i]) {       //@above
        swap(a, i, (i - 1) / 2);                   //@rise
        i = (i - 1) / 2;                           //@rise
    }
}

// The array needs room for one more item.
void insert(int a[], int *n, int key) {
    a[(*n)++] = INT_MIN;                           //@grow
    increase_key(a, *n - 1, key);                  //@raise
}

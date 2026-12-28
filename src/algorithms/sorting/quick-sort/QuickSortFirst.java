class QuickSort {
    static int partition(int[] a, int lo, int hi) {
        int pivot = a[lo];                //@pick
        int i = lo;                       //@pick
        for (int j = lo + 1; j <= hi; j++) {
            if (a[j] < pivot)             //@compare
                swap(a, ++i, j);          //@swap
        }
        swap(a, lo, i);                   //@place
        return i;                         //@place
    }

    static void quickSort(int[] a, int lo, int hi) {  //@call
        if (lo >= hi) return;             //@base
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);          //@goLeft
        quickSort(a, p + 1, hi);          //@goRight
    }                                     //@done

    static void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}

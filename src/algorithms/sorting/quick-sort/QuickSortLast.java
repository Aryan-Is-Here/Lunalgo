class QuickSort {
    static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi];                //@pick
        int i = lo - 1;                   //@pick
        for (int j = lo; j < hi; j++) {
            if (a[j] <= pivot)            //@compare
                swap(a, ++i, j);          //@swap
        }
        swap(a, i + 1, hi);               //@place
        return i + 1;                     //@place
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

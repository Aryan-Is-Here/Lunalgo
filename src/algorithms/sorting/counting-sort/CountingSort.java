class CountingSort {
    // k is the largest value in a.
    static void countingSort(int[] a, int k) {   //@call
        int n = a.length;
        int[] count = new int[k + 1];            //@clear
        for (int x : a)
            count[x]++;                          //@count
        for (int v = 1; v <= k; v++)
            count[v] += count[v - 1];            //@add

        int[] b = new int[n];
        for (int i = n - 1; i >= 0; i--)
            b[--count[a[i]]] = a[i];             //@place
        System.arraycopy(b, 0, a, 0, n);         //@copy
    }                                            //@done
}

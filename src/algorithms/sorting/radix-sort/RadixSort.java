class RadixSort {
    // Counting sort by one digit: exp is 1, 10, 100...
    static void sortByDigit(int[] a, int exp) {
        int n = a.length;
        int[] count = new int[10], b = new int[n];  //@clear
        for (int x : a)
            count[x / exp % 10]++;               //@count
        for (int d = 1; d < 10; d++)
            count[d] += count[d - 1];            //@add
        for (int i = n - 1; i >= 0; i--)
            b[--count[a[i] / exp % 10]] = a[i];  //@place
        System.arraycopy(b, 0, a, 0, n);         //@copy
    }

    static void radixSort(int[] a) {
        int largest = a[0];                      //@largest
        for (int x : a)                          //@largest
            largest = Math.max(largest, x);      //@largest
        for (int exp = 1; largest / exp > 0; exp *= 10)  //@digit
            sortByDigit(a, exp);                 //@digit
    }                                            //@done
}

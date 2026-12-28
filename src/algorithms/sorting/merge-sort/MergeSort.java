import java.util.Arrays;

class MergeSort {
    static void merge(int[] a, int lo, int mid, int hi) {
        int[] left = Arrays.copyOfRange(a, lo, mid + 1);       //@copy
        int[] right = Arrays.copyOfRange(a, mid + 1, hi + 1);  //@copy
        int i = 0, j = 0, k = lo;

        while (i < left.length && j < right.length) {
            if (left[i] <= right[j])      //@compare
                a[k++] = left[i++];       //@takeLeft
            else
                a[k++] = right[j++];      //@takeRight
        }
        while (i < left.length) a[k++] = left[i++];    //@restLeft
        while (j < right.length) a[k++] = right[j++];  //@restRight
    }

    static void mergeSort(int[] a, int lo, int hi) {  //@call
        if (lo >= hi) return;             //@base
        int mid = lo + (hi - lo) / 2;     //@split
        mergeSort(a, lo, mid);            //@goLeft
        mergeSort(a, mid + 1, hi);        //@goRight
        merge(a, lo, mid, hi);
    }                                     //@done
}

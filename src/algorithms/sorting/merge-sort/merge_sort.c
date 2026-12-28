#include <stdlib.h>
#include <string.h>

void merge(int a[], int lo, int mid, int hi) {
    int n1 = mid - lo + 1, n2 = hi - mid;
    int *left = malloc(n1 * sizeof(int));
    int *right = malloc(n2 * sizeof(int));
    memcpy(left, a + lo, n1 * sizeof(int));        //@copy
    memcpy(right, a + mid + 1, n2 * sizeof(int));  //@copy
    int i = 0, j = 0, k = lo;

    while (i < n1 && j < n2) {
        if (left[i] <= right[j])      //@compare
            a[k++] = left[i++];       //@takeLeft
        else
            a[k++] = right[j++];      //@takeRight
    }
    while (i < n1) a[k++] = left[i++];   //@restLeft
    while (j < n2) a[k++] = right[j++];  //@restRight
    free(left);
    free(right);
}

void mergeSort(int a[], int lo, int hi) {  //@call
    if (lo >= hi) return;             //@base
    int mid = lo + (hi - lo) / 2;     //@split
    mergeSort(a, lo, mid);            //@goLeft
    mergeSort(a, mid + 1, hi);        //@goRight
    merge(a, lo, mid, hi);
}                                     //@done

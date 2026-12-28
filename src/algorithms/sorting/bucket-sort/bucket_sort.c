#include <stdlib.h>

void insertionSort(int b[], int size) {
    for (int i = 1; i < size; i++) {
        int key = b[i], j = i;               //@key
        while (j > 0 && b[j - 1] > key) {    //@compare
            b[j] = b[j - 1];                 //@shift
            j--;                             //@shift
        }
        b[j] = key;                          //@drop
    }
}

// Values are from 0 to 99.
void bucketSort(int a[], int n) {
    // n buckets, each with room for every item
    int *bucket = malloc(n * n * sizeof(int));  //@make
    int *size = calloc(n, sizeof(int));      //@make
    for (int i = 0; i < n; i++) {
        int b = a[i] * n / 100;              //@scatter
        bucket[b * n + size[b]++] = a[i];    //@scatter
    }

    int k = 0;
    for (int b = 0; b < n; b++) {
        insertionSort(bucket + b * n, size[b]);  //@sort
        for (int i = 0; i < size[b]; i++)
            a[k++] = bucket[b * n + i];      //@gather
    }
    free(bucket);
    free(size);
}                                            //@done

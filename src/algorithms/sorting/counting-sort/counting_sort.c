#include <stdlib.h>
#include <string.h>

// k is the largest value in a.
void countingSort(int a[], int n, int k) {   //@call
    int *count = calloc(k + 1, sizeof(int)); //@clear
    int *b = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++)
        count[a[i]]++;                       //@count
    for (int v = 1; v <= k; v++)
        count[v] += count[v - 1];            //@add

    for (int i = n - 1; i >= 0; i--)
        b[--count[a[i]]] = a[i];             //@place
    memcpy(a, b, n * sizeof(int));           //@copy
    free(count);
    free(b);
}                                            //@done

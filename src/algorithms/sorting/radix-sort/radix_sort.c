#include <stdlib.h>
#include <string.h>

// Counting sort by one digit: exp is 1, 10, 100...
void sortByDigit(int a[], int n, int exp) {
    int count[10] = {0};                     //@clear
    int *b = malloc(n * sizeof(int));        //@clear
    for (int i = 0; i < n; i++)
        count[a[i] / exp % 10]++;            //@count
    for (int d = 1; d < 10; d++)
        count[d] += count[d - 1];            //@add
    for (int i = n - 1; i >= 0; i--)
        b[--count[a[i] / exp % 10]] = a[i];  //@place
    memcpy(a, b, n * sizeof(int));           //@copy
    free(b);
}

void radixSort(int a[], int n) {
    int largest = a[0];                      //@largest
    for (int i = 1; i < n; i++)              //@largest
        if (a[i] > largest) largest = a[i];  //@largest
    for (int exp = 1; largest / exp > 0; exp *= 10)  //@digit
        sortByDigit(a, n, exp);              //@digit
}                                            //@done

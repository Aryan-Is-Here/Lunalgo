#include <stdio.h>
#define MAX 32

int picked[MAX], count;  // the numbers picked so far

void print() {
    for (int k = 0; k < count; k++) printf("%d ", picked[k]);
}

// sum: what is picked so far. rest: everything not decided yet.
// Returns how many subsets it found.
int search(const int a[], int target, int i, int sum, int rest) {
    if (sum == target) {                                 //@found
        print();                                         //@found
        return 1;                                        //@found
    }
    if (sum > target) return 0;                          //@over
    if (sum + rest < target) return 0;                   //@under

    rest -= a[i];
    picked[count++] = a[i];                              //@take
    int found = search(a, target, i + 1, sum + a[i], rest); //@take
    count--;                                             //@skip
    return found + search(a, target, i + 1, sum, rest);  //@skip
}

// All numbers have to be positive.
int subsets(const int a[], int n, int target) {
    int rest = 0;
    for (int i = 0; i < n; i++) rest += a[i];
    int found = search(a, target, 0, 0, rest);           //@start
    return found;                                        //@done
}

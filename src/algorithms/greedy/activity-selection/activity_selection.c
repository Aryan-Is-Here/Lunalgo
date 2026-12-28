#include <stdlib.h>

typedef struct { int start, finish; } Activity;

int byFinish(const void *x, const void *y) {
    return ((Activity *)x)->finish - ((Activity *)y)->finish;
}

// Fills chosen and returns how many there are.
int selectActivities(Activity a[], int n, Activity chosen[]) {
    qsort(a, n, sizeof(Activity), byFinish);  //@sort

    int count = 0;
    int last = 0;  // when the room is free again
    for (int i = 0; i < n; i++) {
        if (a[i].start >= last) {      //@check
            chosen[count++] = a[i];    //@take
            last = a[i].finish;        //@take
        }
    }
    return count;                      //@done
}

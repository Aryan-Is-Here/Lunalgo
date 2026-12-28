#include <stdlib.h>

typedef struct { int id, profit, deadline; } Job;

int byProfit(const void *a, const void *b) {
    return ((Job *)b)->profit - ((Job *)a)->profit;
}

// Fills slot[1..n] with the job done in each slot, or -1.
void jobSequencing(Job jobs[], int n, int slot[]) {
    qsort(jobs, n, sizeof(Job), byProfit);           //@sort

    for (int t = 0; t <= n; t++) slot[t] = -1;       //@slots
    for (int i = 0; i < n; i++) {                    //@job
        int t = jobs[i].deadline < n ? jobs[i].deadline : n;
        for (; t > 0; t--) {
            if (slot[t] == -1) {                     //@look
                slot[t] = jobs[i].id;                //@place
                break;                               //@place
            }
        }
    }
}                                                    //@done

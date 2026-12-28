#include <string.h>

typedef struct { int value, weight; } Item;

// Fills packed with the positions of the items to pack, last one
// first, and returns how many there are.
int knapsack(Item items[], int n, int W, int packed[]) {
    // best[i][c]: the most value from the first i items with room c
    int best[n + 1][W + 1];                              //@base
    memset(best[0], 0, sizeof best[0]);                  //@base

    for (int i = 1; i <= n; i++) {
        int value = items[i - 1].value;                  //@item
        int weight = items[i - 1].weight;                //@item
        for (int c = 0; c <= W; c++) {
            best[i][c] = best[i - 1][c];                 //@skip
            if (weight <= c                              //@choose
                    && value + best[i - 1][c - weight] > best[i][c])  //@choose
                best[i][c] = value + best[i - 1][c - weight];  //@choose
        }
    }

    int count = 0;
    for (int i = n, c = W; i > 0; i--) {
        if (best[i][c] == best[i - 1][c]) continue;      //@without
        packed[count++] = i - 1;                         //@with
        c -= items[i - 1].weight;                        //@with
    }
    return count;                                        //@done
}

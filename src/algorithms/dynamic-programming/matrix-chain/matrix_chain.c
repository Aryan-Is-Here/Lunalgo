#include <limits.h>
#include <stdio.h>
#include <string.h>
#define MAX 20

// Prints the best order with brackets.
void order(int split[MAX][MAX], int i, int j) {
    if (i == j) {
        printf("A%d", i);
        return;
    }
    printf("(");                                    //@bracket
    order(split, i, split[i][j]);                   //@bracket
    printf(" ");                                    //@bracket
    order(split, split[i][j] + 1, j);               //@bracket
    printf(")");                                    //@bracket
}

// Matrix number i has p[i - 1] rows and p[i] columns.
int matrixChain(int p[], int n, int split[MAX][MAX]) {
    int cost[MAX][MAX];                             //@base
    memset(cost, 0, sizeof cost);                   //@base

    for (int length = 2; length <= n; length++) {
        for (int i = 1; i + length - 1 <= n; i++) {
            int j = i + length - 1;                 //@cell
            cost[i][j] = INT_MAX;                   //@cell
            for (int k = i; k < j; k++) {
                int c = cost[i][k] + cost[k + 1][j]  //@try
                      + p[i - 1] * p[k] * p[j];     //@try
                if (c < cost[i][j]) {
                    cost[i][j] = c;                 //@better
                    split[i][j] = k;                //@better
                }
            }
        }
    }
    return cost[1][n];                              //@done
}

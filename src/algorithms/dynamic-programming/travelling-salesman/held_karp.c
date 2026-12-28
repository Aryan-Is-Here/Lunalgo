#include <stdlib.h>
#define INF 1000000000

// Fills tour with the cities to visit after city 0, last one first,
// and returns its length.
int shortestTour(int n, int d[n][n], int tour[]) {
    int all = (1 << n) - 1;
    // best[S][j]: the shortest way from city 0 to j through every
    // city in S. A set is a number with one bit for each city.
    int (*best)[n] = malloc(sizeof(int[1 << n][n]));
    int (*from)[n] = malloc(sizeof(int[1 << n][n]));
    for (int S = 0; S <= all; S++)
        for (int j = 0; j < n; j++) best[S][j] = INF;
    best[1][0] = 0;                                     //@start

    for (int S = 3; S <= all; S += 2) {  // every set with city 0
        for (int j = 1; j < n; j++) {
            if (!(S >> j & 1)) continue;
            int rest = S ^ (1 << j);
            for (int i = 0; i < n; i++) {
                int c = best[rest][i] + d[i][j];        //@try
                if (c < best[S][j]) {                   //@try
                    best[S][j] = c;                     //@better
                    from[S][j] = i;                     //@better
                }
            }
        }
    }

    int last = 1;
    for (int j = 2; j < n; j++)                         //@close
        if (best[all][j] + d[j][0]                      //@close
                < best[all][last] + d[last][0])         //@close
            last = j;                                   //@close

    int total = best[all][last] + d[last][0], count = 0;
    for (int S = all, j = last; j != 0;) {
        tour[count++] = j;                              //@trace
        int i = from[S][j];                             //@trace
        S ^= 1 << j;                                    //@trace
        j = i;                                          //@trace
    }
    free(best);
    free(from);
    return total;                                       //@done
}

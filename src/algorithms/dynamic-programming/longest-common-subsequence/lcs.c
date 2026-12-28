#include <string.h>

// Writes the answer to shared, which needs room for the shorter text.
void lcs(const char *a, const char *b, char *shared) {
    int m = strlen(a), n = strlen(b);
    // length[i][j]: the answer for the first i and j characters
    int length[m + 1][n + 1];                            //@base
    memset(length, 0, sizeof length);                    //@base

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            int up = length[i - 1][j], left = length[i][j - 1];
            if (a[i - 1] == b[j - 1])
                length[i][j] = length[i - 1][j - 1] + 1;  //@match
            else
                length[i][j] = up >= left ? up : left;   //@differ
        }
    }

    // The answer is found back to front, so fill it from the end.
    int k = length[m][n], i = m, j = n;
    shared[k] = '\0';
    while (i > 0 && j > 0) {
        if (a[i - 1] == b[j - 1]) {
            shared[--k] = a[i - 1];                      //@keep
            i--, j--;                                    //@keep
        } else if (length[i - 1][j] >= length[i][j - 1]) {
            i--;                                         //@up
        } else {
            j--;                                         //@left
        }
    }
}                                                        //@done

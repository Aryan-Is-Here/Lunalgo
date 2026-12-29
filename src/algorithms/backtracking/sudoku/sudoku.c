#include <stdbool.h>

// In the grid, 0 is an empty cell.
bool allowed(int n, int g[n][n], int r, int c, int digit) {
    int box = n == 9 ? 3 : 2;
    int top = r - r % box, left = c - c % box;
    for (int i = 0; i < n; i++) {
        if (g[r][i] == digit || g[i][c] == digit) return false;
        if (g[top + i / box][left + i % box] == digit) return false;
    }
    return true;
}

// Cells are numbered row by row. Start with cell 0.
bool solve(int n, int g[n][n], int cell) {
    while (cell < n * n && g[cell / n][cell % n] != 0) cell++;  //@next
    if (cell == n * n) return true;                    //@solved

    int r = cell / n, c = cell % n;
    for (int digit = 1; digit <= n; digit++) {
        if (!allowed(n, g, r, c, digit)) continue;     //@check
        g[r][c] = digit;                               //@place
        if (solve(n, g, cell + 1)) return true;
        g[r][c] = 0;                                   //@remove
    }
    return false;                                      //@stuck
}

#include <vector>
using namespace std;
using Grid = vector<vector<int>>;  // 0 is an empty cell

bool allowed(const Grid& g, int r, int c, int digit) {
    int n = g.size(), box = n == 9 ? 3 : 2;
    int top = r - r % box, left = c - c % box;
    for (int i = 0; i < n; i++) {
        if (g[r][i] == digit || g[i][c] == digit) return false;
        if (g[top + i / box][left + i % box] == digit) return false;
    }
    return true;
}

// Cells are numbered row by row.
bool solve(Grid& g, int cell = 0) {
    int n = g.size();
    while (cell < n * n && g[cell / n][cell % n] != 0) cell++;  //@next
    if (cell == n * n) return true;                 //@solved

    int r = cell / n, c = cell % n;
    for (int digit = 1; digit <= n; digit++) {
        if (!allowed(g, r, c, digit)) continue;     //@check
        g[r][c] = digit;                            //@place
        if (solve(g, cell + 1)) return true;
        g[r][c] = 0;                                //@remove
    }
    return false;                                   //@stuck
}

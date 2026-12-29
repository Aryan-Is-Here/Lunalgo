#include <stdbool.h>

// edge[u][v]: are u and v joined?
bool fits(int n, bool edge[n][n], const int color[], int v, int c) {
    for (int u = 0; u < v; u++)
        if (edge[v][u] && color[u] == c) return false;
    return true;
}

// Colors are 1 to m, and 0 means none yet.
bool paint(int n, bool edge[n][n], int m, int v, int color[]) {
    if (v == n) return true;                               //@solved
    for (int c = 1; c <= m; c++) {
        if (!fits(n, edge, color, v, c)) continue;         //@check
        color[v] = c;                                      //@paint
        if (paint(n, edge, m, v + 1, color)) return true;
        color[v] = 0;                                      //@remove
    }
    return false;                                          //@stuck
}

// Fills color, or returns false if m colors are not enough.
bool coloring(int n, bool edge[n][n], int m, int color[]) {
    for (int v = 0; v < n; v++) color[v] = 0;              //@start
    return paint(n, edge, m, 0, color);
}

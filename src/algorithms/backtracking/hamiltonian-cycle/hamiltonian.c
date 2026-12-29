#include <stdbool.h>

// edge[u][v]: are u and v joined? The path has k vertices so far.
bool extend(int n, bool edge[n][n], int path[], int k, bool used[]) {
    int last = path[k - 1];
    if (k == n) return edge[last][0];                  //@close
    for (int v = 1; v < n; v++) {
        if (used[v]) continue;
        if (!edge[last][v]) continue;                  //@check
        path[k] = v;                                   //@step
        used[v] = true;                                //@step
        if (extend(n, edge, path, k + 1, used)) return true;
        used[v] = false;                               //@remove
    }
    return false;                                      //@stuck
}

// Starts and ends at vertex 0. False if there is no such cycle.
bool hamiltonian(int n, bool edge[n][n], int path[]) {
    bool used[n];
    for (int v = 0; v < n; v++) used[v] = false;
    path[0] = 0;                                       //@start
    return extend(n, edge, path, 1, used);
}

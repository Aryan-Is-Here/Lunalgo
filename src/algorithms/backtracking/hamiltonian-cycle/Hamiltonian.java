class Hamiltonian {
    // edge[u][v]: are u and v joined? The path has k vertices so far.
    static boolean extend(boolean[][] edge, int[] path, int k,
                          boolean[] used) {
        int n = edge.length, last = path[k - 1];
        if (k == n) return edge[last][0];                  //@close
        for (int v = 1; v < n; v++) {
            if (used[v]) continue;
            if (!edge[last][v]) continue;                  //@check
            path[k] = v;                                   //@step
            used[v] = true;                                //@step
            if (extend(edge, path, k + 1, used)) return true;
            used[v] = false;                               //@remove
        }
        return false;                                      //@stuck
    }

    // Starts and ends at vertex 0. Empty if there is no such cycle.
    static int[] hamiltonian(boolean[][] edge) {
        int[] path = new int[edge.length];                 //@start
        boolean[] used = new boolean[edge.length];
        return extend(edge, path, 1, used) ? path : new int[0];
    }
}

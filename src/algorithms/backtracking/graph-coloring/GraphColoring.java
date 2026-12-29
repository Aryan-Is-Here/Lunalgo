class GraphColoring {
    // edge[u][v]: are u and v joined?
    static boolean fits(boolean[][] edge, int[] color, int v, int c) {
        for (int u = 0; u < v; u++)
            if (edge[v][u] && color[u] == c) return false;
        return true;
    }

    // Colors are 1 to m, and 0 means none yet.
    static boolean paint(boolean[][] edge, int m, int v, int[] color) {
        if (v == edge.length) return true;                 //@solved
        for (int c = 1; c <= m; c++) {
            if (!fits(edge, color, v, c)) continue;        //@check
            color[v] = c;                                  //@paint
            if (paint(edge, m, v + 1, color)) return true;
            color[v] = 0;                                  //@remove
        }
        return false;                                      //@stuck
    }

    // Empty if m colors are not enough.
    static int[] coloring(boolean[][] edge, int m) {
        int[] color = new int[edge.length];                //@start
        return paint(edge, m, 0, color) ? color : new int[0];
    }
}

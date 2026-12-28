class FloydWarshall {
    static final int INF = 1000000000;  // no way known

    // d starts with the weight of every edge, 0 from a vertex to
    // itself, and INF everywhere else.
    static void floydWarshall(int[][] d) {
        int n = d.length;                                 //@start
        for (int k = 0; k < n; k++) {                     //@round
            for (int i = 0; i < n; i++) {
                if (d[i][k] == INF) continue;             //@blocked
                for (int j = 0; j < n; j++) {
                    if (d[k][j] == INF) continue;         //@dead
                    if (d[i][k] + d[k][j] < d[i][j])      //@look
                        d[i][j] = d[i][k] + d[k][j];      //@better
                }
            }
        }
    }                                                     //@done
}

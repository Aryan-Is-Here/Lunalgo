class MatrixChain {
    // Writes the best order with brackets.
    static String order(int[][] split, int i, int j) {
        if (i == j) return "A" + i;
        int k = split[i][j];                                //@bracket
        return "(" + order(split, i, k) + " "               //@bracket
                   + order(split, k + 1, j) + ")";          //@bracket
    }

    // Matrix number i has p[i - 1] rows and p[i] columns.
    // split has the same size as cost.
    static int matrixChain(int[] p, int[][] split) {
        int n = p.length - 1;
        int[][] cost = new int[n + 1][n + 1];               //@base

        for (int length = 2; length <= n; length++) {
            for (int i = 1; i + length - 1 <= n; i++) {
                int j = i + length - 1;                     //@cell
                cost[i][j] = Integer.MAX_VALUE;             //@cell
                for (int k = i; k < j; k++) {
                    int c = cost[i][k] + cost[k + 1][j]     //@try
                          + p[i - 1] * p[k] * p[j];         //@try
                    if (c < cost[i][j]) {
                        cost[i][j] = c;                     //@better
                        split[i][j] = k;                    //@better
                    }
                }
            }
        }
        return cost[1][n];                                  //@done
    }
}

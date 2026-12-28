class Strassen {
    static int[][] combine(int[][] X, int[][] Y, int sign) {
        int n = X.length;
        int[][] Z = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                Z[i][j] = X[i][j] + sign * Y[i][j];
        return Z;
    }

    static int[][] add(int[][] X, int[][] Y) {
        return combine(X, Y, 1);
    }

    static int[][] sub(int[][] X, int[][] Y) {
        return combine(X, Y, -1);
    }

    // The quarter of X that starts at this row and column.
    static int[][] quarter(int[][] X, int row, int col) {
        int m = X.length / 2;
        int[][] Q = new int[m][m];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < m; j++)
                Q[i][j] = X[row + i][col + j];
        return Q;
    }

    static void place(int[][] X, int[][] Q, int row, int col) {
        int m = Q.length;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < m; j++)
                X[row + i][col + j] = Q[i][j];
    }

    // The size n is a power of two.
    static int[][] strassen(int[][] A, int[][] B) {  //@call
        int n = A.length, m = n / 2;
        int[][] C = new int[n][n];
        if (n == 1) {
            C[0][0] = A[0][0] * B[0][0];                 //@base
            return C;                                    //@base
        }

        int[][] a = quarter(A, 0, 0), b = quarter(A, 0, m);  //@split
        int[][] c = quarter(A, m, 0), d = quarter(A, m, m);  //@split
        int[][] e = quarter(B, 0, 0), f = quarter(B, 0, m);  //@split
        int[][] g = quarter(B, m, 0), h = quarter(B, m, m);  //@split

        int[][] p1 = strassen(a, sub(f, h));             //@p1
        int[][] p2 = strassen(add(a, b), h);             //@p2
        int[][] p3 = strassen(add(c, d), e);             //@p3
        int[][] p4 = strassen(d, sub(g, e));             //@p4
        int[][] p5 = strassen(add(a, d), add(e, h));     //@p5
        int[][] p6 = strassen(sub(b, d), add(g, h));     //@p6
        int[][] p7 = strassen(sub(a, c), add(e, f));     //@p7

        place(C, add(sub(add(p5, p4), p2), p6), 0, 0);   //@c11
        place(C, add(p1, p2), 0, m);                     //@c12
        place(C, add(p3, p4), m, 0);                     //@c21
        place(C, sub(sub(add(p1, p5), p3), p7), m, m);   //@c22
        return C;                                        //@done
    }
}

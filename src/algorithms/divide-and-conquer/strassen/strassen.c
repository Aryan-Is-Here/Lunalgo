#define MAX 8  // the largest size, a power of two

typedef struct {
    int n, v[MAX][MAX];
} Matrix;

Matrix combine(Matrix X, Matrix Y, int sign) {
    for (int i = 0; i < X.n; i++)
        for (int j = 0; j < X.n; j++)
            X.v[i][j] += sign * Y.v[i][j];
    return X;
}

Matrix add(Matrix X, Matrix Y) { return combine(X, Y, 1); }
Matrix sub(Matrix X, Matrix Y) { return combine(X, Y, -1); }

// The quarter of X that starts at this row and column.
Matrix quarter(Matrix X, int row, int col) {
    Matrix Q = {X.n / 2};
    for (int i = 0; i < Q.n; i++)
        for (int j = 0; j < Q.n; j++)
            Q.v[i][j] = X.v[row + i][col + j];
    return Q;
}

void place(Matrix *X, Matrix Q, int row, int col) {
    for (int i = 0; i < Q.n; i++)
        for (int j = 0; j < Q.n; j++)
            X->v[row + i][col + j] = Q.v[i][j];
}

Matrix strassen(Matrix A, Matrix B) {                //@call
    int m = A.n / 2;
    Matrix C = {A.n};
    if (A.n == 1) {
        C.v[0][0] = A.v[0][0] * B.v[0][0];           //@base
        return C;                                    //@base
    }

    Matrix a = quarter(A, 0, 0), b = quarter(A, 0, m);  //@split
    Matrix c = quarter(A, m, 0), d = quarter(A, m, m);  //@split
    Matrix e = quarter(B, 0, 0), f = quarter(B, 0, m);  //@split
    Matrix g = quarter(B, m, 0), h = quarter(B, m, m);  //@split

    Matrix p1 = strassen(a, sub(f, h));              //@p1
    Matrix p2 = strassen(add(a, b), h);              //@p2
    Matrix p3 = strassen(add(c, d), e);              //@p3
    Matrix p4 = strassen(d, sub(g, e));              //@p4
    Matrix p5 = strassen(add(a, d), add(e, h));      //@p5
    Matrix p6 = strassen(sub(b, d), add(g, h));      //@p6
    Matrix p7 = strassen(sub(a, c), add(e, f));      //@p7

    place(&C, add(sub(add(p5, p4), p2), p6), 0, 0);  //@c11
    place(&C, add(p1, p2), 0, m);                    //@c12
    place(&C, add(p3, p4), m, 0);                    //@c21
    place(&C, sub(sub(add(p1, p5), p3), p7), m, m);  //@c22
    return C;                                        //@done
}

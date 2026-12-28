#include <vector>
using namespace std;

using Matrix = vector<vector<int>>;

Matrix add(Matrix X, const Matrix& Y, int sign = 1) {
    int n = X.size();
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            X[i][j] += sign * Y[i][j];
    return X;
}

Matrix sub(const Matrix& X, const Matrix& Y) { return add(X, Y, -1); }

// The quarter of X that starts at this row and column.
Matrix quarter(const Matrix& X, int row, int col) {
    int m = X.size() / 2;
    Matrix Q(m, vector<int>(m));
    for (int i = 0; i < m; i++)
        for (int j = 0; j < m; j++)
            Q[i][j] = X[row + i][col + j];
    return Q;
}

void place(Matrix& X, const Matrix& Q, int row, int col) {
    int m = Q.size();
    for (int i = 0; i < m; i++)
        for (int j = 0; j < m; j++)
            X[row + i][col + j] = Q[i][j];
}

// The size n is a power of two.
Matrix strassen(const Matrix& A, const Matrix& B) {  //@call
    int n = A.size(), m = n / 2;
    Matrix C(n, vector<int>(n));
    if (n == 1) {
        C[0][0] = A[0][0] * B[0][0];                 //@base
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

    place(C, add(sub(add(p5, p4), p2), p6), 0, 0);   //@c11
    place(C, add(p1, p2), 0, m);                     //@c12
    place(C, add(p3, p4), m, 0);                     //@c21
    place(C, sub(sub(add(p1, p5), p3), p7), m, m);   //@c22
    return C;                                        //@done
}

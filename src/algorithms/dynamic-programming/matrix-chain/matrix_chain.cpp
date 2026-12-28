#include <climits>
#include <string>
#include <vector>
using namespace std;
using Table = vector<vector<int>>;

// Writes the best order with brackets.
string order(Table& split, int i, int j) {
    if (i == j) return "A" + to_string(i);
    int k = split[i][j];                                //@bracket
    return "(" + order(split, i, k) + " "               //@bracket
               + order(split, k + 1, j) + ")";          //@bracket
}

// Matrix number i has p[i - 1] rows and p[i] columns.
int matrixChain(vector<int>& p, Table& split) {
    int n = p.size() - 1;
    Table cost(n + 1, vector<int>(n + 1));              //@base
    split = cost;

    for (int length = 2; length <= n; length++) {
        for (int i = 1; i + length - 1 <= n; i++) {
            int j = i + length - 1;                     //@cell
            cost[i][j] = INT_MAX;                       //@cell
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

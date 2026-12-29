#include <cstdlib>
#include <vector>
using namespace std;

// queen[r] is the column of the queen in row r.
bool safe(const vector<int>& queen, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queen[r] == col) return false;
        if (abs(queen[r] - col) == row - r) return false;
    }
    return true;
}

bool place(vector<int>& queen, int row) {
    int n = queen.size();
    if (row == n) return true;                   //@solved
    for (int col = 0; col < n; col++) {
        if (!safe(queen, row, col)) continue;    //@check
        queen[row] = col;                        //@place
        if (place(queen, row + 1)) return true;
        queen[row] = -1;                         //@remove
    }
    return false;                                //@stuck
}

// Empty if there is no way to do it.
vector<int> queens(int n) {
    vector<int> queen(n, -1);                    //@start
    if (!place(queen, 0)) queen.clear();
    return queen;
}

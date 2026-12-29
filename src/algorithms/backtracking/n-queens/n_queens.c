#include <stdbool.h>
#include <stdlib.h>

// queen[r] is the column of the queen in row r.
bool safe(const int queen[], int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queen[r] == col) return false;
        if (abs(queen[r] - col) == row - r) return false;
    }
    return true;
}

bool place(int queen[], int n, int row) {
    if (row == n) return true;                      //@solved
    for (int col = 0; col < n; col++) {
        if (!safe(queen, row, col)) continue;       //@check
        queen[row] = col;                           //@place
        if (place(queen, n, row + 1)) return true;
        queen[row] = -1;                            //@remove
    }
    return false;                                   //@stuck
}

// Fills queen, or returns false if there is no way to do it.
bool queens(int n, int queen[]) {
    for (int r = 0; r < n; r++) queen[r] = -1;      //@start
    return place(queen, n, 0);
}

import java.util.Arrays;

class NQueens {
    // queen[r] is the column of the queen in row r.
    static boolean safe(int[] queen, int row, int col) {
        for (int r = 0; r < row; r++) {
            if (queen[r] == col) return false;
            if (Math.abs(queen[r] - col) == row - r) return false;
        }
        return true;
    }

    static boolean place(int[] queen, int row) {
        if (row == queen.length) return true;           //@solved
        for (int col = 0; col < queen.length; col++) {
            if (!safe(queen, row, col)) continue;       //@check
            queen[row] = col;                           //@place
            if (place(queen, row + 1)) return true;
            queen[row] = -1;                            //@remove
        }
        return false;                                   //@stuck
    }

    // Empty if there is no way to do it.
    static int[] queens(int n) {
        int[] queen = new int[n];
        Arrays.fill(queen, -1);                         //@start
        return place(queen, 0) ? queen : new int[0];
    }
}

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class HeldKarp {
    static final int INF = 1000000000;

    // Returns the cities to visit after city 0, last one first.
    static List<Integer> shortestTour(int[][] d) {
        int n = d.length, all = (1 << n) - 1;
        // best[S][j]: the shortest way from city 0 to j through every
        // city in S. A set is a number with one bit for each city.
        int[][] best = new int[1 << n][n], from = new int[1 << n][n];
        for (int[] row : best) Arrays.fill(row, INF);
        best[1][0] = 0;                                   //@start

        for (int S = 3; S <= all; S += 2) {  // every set with city 0
            for (int j = 1; j < n; j++) {
                if ((S >> j & 1) == 0) continue;
                int rest = S ^ (1 << j);
                for (int i = 0; i < n; i++) {
                    int c = best[rest][i] + d[i][j];      //@try
                    if (c < best[S][j]) {                 //@try
                        best[S][j] = c;                   //@better
                        from[S][j] = i;                   //@better
                    }
                }
            }
        }

        int last = 1;
        for (int j = 2; j < n; j++)                       //@close
            if (best[all][j] + d[j][0]                    //@close
                    < best[all][last] + d[last][0])       //@close
                last = j;                                 //@close

        List<Integer> tour = new ArrayList<>();
        for (int S = all, j = last; j != 0;) {
            tour.add(j);                                  //@trace
            int i = from[S][j];                           //@trace
            S ^= 1 << j;                                  //@trace
            j = i;                                        //@trace
        }
        return tour;                                      //@done
    }
}

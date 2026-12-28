import java.util.ArrayList;
import java.util.List;

record Item(int value, int weight) {}

class Knapsack {
    // Returns the positions of the items to pack, last one first.
    static List<Integer> knapsack(List<Item> items, int W) {
        int n = items.size();
        // best[i][c]: the most value from the first i items with room c
        int[][] best = new int[n + 1][W + 1];              //@base

        for (int i = 1; i <= n; i++) {
            int value = items.get(i - 1).value();          //@item
            int weight = items.get(i - 1).weight();        //@item
            for (int c = 0; c <= W; c++) {
                best[i][c] = best[i - 1][c];               //@skip
                if (weight <= c)                           //@choose
                    best[i][c] = Math.max(best[i][c],      //@choose
                        value + best[i - 1][c - weight]);  //@choose
            }
        }

        List<Integer> packed = new ArrayList<>();
        for (int i = n, c = W; i > 0; i--) {
            if (best[i][c] == best[i - 1][c]) continue;    //@without
            packed.add(i - 1);                             //@with
            c -= items.get(i - 1).weight();                //@with
        }
        return packed;                                     //@done
    }
}

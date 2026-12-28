#include <algorithm>
#include <vector>
using namespace std;

struct Item { int value, weight; };

// Returns the positions of the items to pack, last one first.
vector<int> knapsack(vector<Item>& items, int W) {
    int n = items.size();
    // best[i][c]: the most value from the first i items with room c
    vector<vector<int>> best(n + 1, vector<int>(W + 1));  //@base

    for (int i = 1; i <= n; i++) {
        auto [value, weight] = items[i - 1];              //@item
        for (int c = 0; c <= W; c++) {
            best[i][c] = best[i - 1][c];                  //@skip
            if (weight <= c)                              //@choose
                best[i][c] = max(best[i][c],              //@choose
                    value + best[i - 1][c - weight]);     //@choose
        }
    }

    vector<int> packed;
    for (int i = n, c = W; i > 0; i--) {
        if (best[i][c] == best[i - 1][c]) continue;       //@without
        packed.push_back(i - 1);                          //@with
        c -= items[i - 1].weight;                         //@with
    }
    return packed;                                        //@done
}

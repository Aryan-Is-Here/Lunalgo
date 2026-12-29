#include <vector>
using namespace std;
using Graph = vector<vector<bool>>;  // edge[u][v]: are u and v joined?

bool fits(const Graph& edge, const vector<int>& color, int v, int c) {
    for (int u = 0; u < v; u++)
        if (edge[v][u] && color[u] == c) return false;
    return true;
}

// Colors are 1 to m, and 0 means none yet.
bool paint(const Graph& edge, int m, int v, vector<int>& color) {
    if (v == (int)edge.size()) return true;            //@solved
    for (int c = 1; c <= m; c++) {
        if (!fits(edge, color, v, c)) continue;        //@check
        color[v] = c;                                  //@paint
        if (paint(edge, m, v + 1, color)) return true;
        color[v] = 0;                                  //@remove
    }
    return false;                                      //@stuck
}

// Empty if m colors are not enough.
vector<int> coloring(const Graph& edge, int m) {
    vector<int> color(edge.size(), 0);                 //@start
    if (!paint(edge, m, 0, color)) color.clear();
    return color;
}

#include <vector>
using namespace std;
using Graph = vector<vector<bool>>;  // edge[u][v]: are u and v joined?

bool extend(const Graph& edge, vector<int>& path, vector<bool>& used) {
    int n = edge.size(), last = path.back();
    if ((int)path.size() == n) return edge[last][0];   //@close
    for (int v = 1; v < n; v++) {
        if (used[v]) continue;
        if (!edge[last][v]) continue;                  //@check
        path.push_back(v);                             //@step
        used[v] = true;                                //@step
        if (extend(edge, path, used)) return true;
        path.pop_back();                               //@remove
        used[v] = false;                               //@remove
    }
    return false;                                      //@stuck
}

// Starts and ends at vertex 0. Empty if there is no such cycle.
vector<int> hamiltonian(const Graph& edge) {
    vector<int> path = {0};                            //@start
    vector<bool> used(edge.size(), false);
    if (!extend(edge, path, used)) path.clear();
    return path;
}

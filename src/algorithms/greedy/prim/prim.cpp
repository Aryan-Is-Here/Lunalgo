#include <climits>
#include <functional>
#include <queue>
#include <vector>
using namespace std;

struct Edge { int to, weight; };
using Item = pair<int, int>;  // key, vertex

// Returns the parent of every vertex in the tree, -1 for the start.
vector<int> prim(vector<vector<Edge>>& graph, int start) {
    int n = graph.size();
    vector<int> key(n, INT_MAX), parent(n, -1);
    vector<bool> inTree(n);
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    key[start] = 0;                             //@start
    heap.push({0, start});                      //@start

    while (!heap.empty()) {
        int u = heap.top().second;              //@pop
        heap.pop();                             //@pop
        if (inTree[u]) continue;                //@stale
        inTree[u] = true;                       //@add
        for (Edge e : graph[u]) {
            if (!inTree[e.to] && e.weight < key[e.to]) {  //@look
                key[e.to] = e.weight;           //@better
                parent[e.to] = u;               //@better
                heap.push({e.weight, e.to});    //@better
            }
        }
    }
    return parent;                              //@done
}

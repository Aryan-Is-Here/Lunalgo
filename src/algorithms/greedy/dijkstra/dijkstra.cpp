#include <climits>
#include <functional>
#include <queue>
#include <vector>
using namespace std;

struct Edge { int to, weight; };
using Item = pair<int, int>;  // distance, vertex

// Returns the distances. INT_MAX means there is no way there.
vector<int> dijkstra(vector<vector<Edge>>& graph, int start,
                     vector<int>& from) {
    int n = graph.size();
    vector<int> dist(n, INT_MAX);
    from.assign(n, -1);
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    dist[start] = 0;                            //@start
    heap.push({0, start});                      //@start

    while (!heap.empty()) {
        auto [d, u] = heap.top();               //@pop
        heap.pop();                             //@pop
        if (d > dist[u]) continue;              //@stale
        for (Edge e : graph[u]) {               //@settle
            if (d + e.weight < dist[e.to]) {    //@look
                dist[e.to] = d + e.weight;      //@better
                from[e.to] = u;                 //@better
                heap.push({dist[e.to], e.to});  //@better
            }
        }
    }
    return dist;                                //@done
}

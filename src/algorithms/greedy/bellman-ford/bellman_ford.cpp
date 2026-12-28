#include <climits>
#include <vector>
using namespace std;

struct Edge { int u, v, w; };
const int INF = INT_MAX;

// Returns false if a negative cycle can be reached.
bool bellmanFord(int n, vector<Edge>& edges, int start,
                 vector<int>& dist) {
    dist.assign(n, INF);                              //@start
    dist[start] = 0;                                  //@start

    for (int round = 1; round < n; round++) {         //@round
        bool changed = false;
        for (Edge e : edges) {
            if (dist[e.u] == INF) continue;           //@unknown
            if (dist[e.u] + e.w < dist[e.v]) {        //@look
                dist[e.v] = dist[e.u] + e.w;          //@better
                changed = true;                       //@better
            }
        }
        if (!changed) break;                          //@settled
    }

    for (Edge e : edges)                              //@verify
        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v])  //@verify
            return false;                             //@cycle
    return true;                                      //@done
}

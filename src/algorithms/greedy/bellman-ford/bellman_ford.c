#include <limits.h>
#include <stdbool.h>

typedef struct { int u, v, w; } Edge;
#define INF INT_MAX

// Fills dist. Returns false if a negative cycle can be reached.
bool bellmanFord(int n, Edge edges[], int m, int start, int dist[]) {
    for (int v = 0; v < n; v++) dist[v] = INF;       //@start
    dist[start] = 0;                                 //@start

    for (int round = 1; round < n; round++) {        //@round
        bool changed = false;
        for (int i = 0; i < m; i++) {
            Edge e = edges[i];
            if (dist[e.u] == INF) continue;          //@unknown
            if (dist[e.u] + e.w < dist[e.v]) {       //@look
                dist[e.v] = dist[e.u] + e.w;         //@better
                changed = true;                      //@better
            }
        }
        if (!changed) break;                         //@settled
    }

    for (int i = 0; i < m; i++) {                    //@verify
        Edge e = edges[i];                           //@verify
        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v])  //@verify
            return false;                            //@cycle
    }
    return true;                                     //@done
}

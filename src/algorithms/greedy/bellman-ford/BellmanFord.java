import java.util.Arrays;
import java.util.List;

record Edge(int u, int v, int w) {}

class BellmanFord {
    static final int INF = Integer.MAX_VALUE;

    // Returns false if a negative cycle can be reached.
    static boolean bellmanFord(List<Edge> edges, int start,
                               int[] dist) {
        Arrays.fill(dist, INF);                          //@start
        dist[start] = 0;                                 //@start

        for (int round = 1; round < dist.length; round++) {  //@round
            boolean changed = false;
            for (Edge e : edges) {
                if (dist[e.u()] == INF) continue;        //@unknown
                if (dist[e.u()] + e.w() < dist[e.v()]) { //@look
                    dist[e.v()] = dist[e.u()] + e.w();   //@better
                    changed = true;                      //@better
                }
            }
            if (!changed) break;                         //@settled
        }

        for (Edge e : edges)                             //@verify
            if (dist[e.u()] != INF                       //@verify
                    && dist[e.u()] + e.w() < dist[e.v()])  //@verify
                return false;                            //@cycle
        return true;                                     //@done
    }
}

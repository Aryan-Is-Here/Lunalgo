import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

record Edge(int to, int weight) {}
record Item(int dist, int vertex) {}

class Dijkstra {
    // Returns the distances. MAX_VALUE means there is no way there.
    static int[] dijkstra(List<List<Edge>> graph, int start,
                          int[] from) {
        int n = graph.size();
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        Arrays.fill(from, -1);
        PriorityQueue<Item> heap = new PriorityQueue<>(
            Comparator.comparingInt(Item::dist)
                      .thenComparingInt(Item::vertex));
        dist[start] = 0;                             //@start
        heap.add(new Item(0, start));                //@start

        while (!heap.isEmpty()) {
            Item top = heap.poll();                  //@pop
            int d = top.dist(), u = top.vertex();    //@pop
            if (d > dist[u]) continue;               //@stale
            for (Edge e : graph.get(u)) {            //@settle
                int v = e.to();
                if (d + e.weight() < dist[v]) {      //@look
                    dist[v] = d + e.weight();        //@better
                    from[v] = u;                     //@better
                    heap.add(new Item(dist[v], v));  //@better
                }
            }
        }
        return dist;                                 //@done
    }
}

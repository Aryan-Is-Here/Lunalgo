import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

record Edge(int to, int weight) {}
record Item(int key, int vertex) {}

class Prim {
    // Returns the parent of every vertex in the tree, -1 for the start.
    static int[] prim(List<List<Edge>> graph, int start) {
        int n = graph.size();
        int[] key = new int[n], parent = new int[n];
        Arrays.fill(key, Integer.MAX_VALUE);
        Arrays.fill(parent, -1);
        boolean[] inTree = new boolean[n];
        PriorityQueue<Item> heap = new PriorityQueue<>(
            Comparator.comparingInt(Item::key)
                      .thenComparingInt(Item::vertex));
        key[start] = 0;                              //@start
        heap.add(new Item(0, start));                //@start

        while (!heap.isEmpty()) {
            int u = heap.poll().vertex();            //@pop
            if (inTree[u]) continue;                 //@stale
            inTree[u] = true;                        //@add
            for (Edge e : graph.get(u)) {
                int v = e.to(), w = e.weight();
                if (!inTree[v] && w < key[v]) {      //@look
                    key[v] = w;                      //@better
                    parent[v] = u;                   //@better
                    heap.add(new Item(w, v));        //@better
                }
            }
        }
        return parent;                               //@done
    }
}

import java.util.ArrayList;
import java.util.List;

record Edge(int u, int v, int w) {}

class Kruskal {
    // Follows parents up to the vertex that stands for the group.
    static int find(int[] parent, int x) {
        while (parent[x] != x) x = parent[x];
        return x;
    }

    static List<Edge> kruskal(int n, List<Edge> all) {
        List<Edge> edges = new ArrayList<>(all);                 //@sort
        edges.sort((a, b) -> Integer.compare(a.w(), b.w()));     //@sort

        int[] parent = new int[n], size = new int[n];  //@groups
        for (int v = 0; v < n; v++) {                  //@groups
            parent[v] = v;                             //@groups
            size[v] = 1;                               //@groups
        }                                              //@groups
        List<Edge> tree = new ArrayList<>();
        for (Edge e : edges) {
            int a = find(parent, e.u());               //@find
            int b = find(parent, e.v());               //@find
            if (a == b) continue;                      //@skip
            if (size[a] < size[b]) {                   //@join
                int t = a;                             //@join
                a = b;                                 //@join
                b = t;                                 //@join
            }                                          //@join
            parent[b] = a;                             //@join
            size[a] += size[b];                        //@join
            tree.add(e);                               //@join
        }
        return tree;                                   //@done
    }
}

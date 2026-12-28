#include <stdlib.h>

typedef struct { int u, v, w; } Edge;

int byWeight(const void *a, const void *b) {
    return ((Edge *)a)->w - ((Edge *)b)->w;
}

// Follows parents up to the vertex that stands for the group.
int find(int parent[], int x) {
    while (parent[x] != x) x = parent[x];
    return x;
}

// Fills tree and returns how many edges it has.
int kruskal(int n, Edge edges[], int m, Edge tree[]) {
    qsort(edges, m, sizeof(Edge), byWeight);     //@sort

    int parent[n], size[n], count = 0;           //@groups
    for (int v = 0; v < n; v++) {                //@groups
        parent[v] = v;                           //@groups
        size[v] = 1;                             //@groups
    }                                            //@groups
    for (int i = 0; i < m; i++) {
        int a = find(parent, edges[i].u);        //@find
        int b = find(parent, edges[i].v);        //@find
        if (a == b) continue;                    //@skip
        if (size[a] < size[b]) {                 //@join
            int t = a;                           //@join
            a = b;                               //@join
            b = t;                               //@join
        }                                        //@join
        parent[b] = a;                           //@join
        size[a] += size[b];                      //@join
        tree[count++] = edges[i];                //@join
    }
    return count;                                //@done
}

#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

struct Edge { int u, v, w; };

// Follows parents up to the vertex that stands for the group.
int find(vector<int>& parent, int x) {
    while (parent[x] != x) x = parent[x];
    return x;
}

vector<Edge> kruskal(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end(), [](Edge a, Edge b) {  //@sort
        return a.w < b.w;                                  //@sort
    });                                                    //@sort

    vector<int> parent(n), size(n, 1);       //@groups
    iota(parent.begin(), parent.end(), 0);   //@groups
    vector<Edge> tree;
    for (Edge e : edges) {
        int a = find(parent, e.u);           //@find
        int b = find(parent, e.v);           //@find
        if (a == b) continue;                //@skip
        if (size[a] < size[b]) swap(a, b);   //@join
        parent[b] = a;                       //@join
        size[a] += size[b];                  //@join
        tree.push_back(e);                   //@join
    }
    return tree;                             //@done
}

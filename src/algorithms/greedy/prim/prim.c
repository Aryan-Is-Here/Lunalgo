#include <limits.h>
#include <stdlib.h>

typedef struct Edge { int to, weight; struct Edge *next; } Edge;

// A min-heap of vertices, smallest key on top.
typedef struct { int key, vertex; } Item;
typedef struct { Item *item; int size; } Heap;

int before(Item a, Item b) {
    return a.key != b.key ? a.key < b.key : a.vertex < b.vertex;
}

void push(Heap *h, int key, int vertex) {
    Item x = {key, vertex};
    int i = h->size++;
    while (i > 0 && before(x, h->item[(i - 1) / 2])) {
        h->item[i] = h->item[(i - 1) / 2];
        i = (i - 1) / 2;
    }
    h->item[i] = x;
}

Item pop(Heap *h) {
    Item top = h->item[0], x = h->item[--h->size];
    int i = 0, child;
    while ((child = 2 * i + 1) < h->size) {
        if (child + 1 < h->size
                && before(h->item[child + 1], h->item[child]))
            child++;
        if (!before(h->item[child], x)) break;
        h->item[i] = h->item[child];
        i = child;
    }
    h->item[i] = x;
    return top;
}

// Fills parent, with -1 for the start. m is the number of edges.
void prim(Edge *graph[], int n, int m, int start, int parent[]) {
    int key[n], inTree[n];
    for (int v = 0; v < n; v++) {
        key[v] = INT_MAX;
        inTree[v] = 0;
        parent[v] = -1;
    }
    Heap heap = {malloc((2 * m + 1) * sizeof(Item)), 0};
    key[start] = 0;                                   //@start
    push(&heap, 0, start);                            //@start

    while (heap.size > 0) {
        int u = pop(&heap).vertex;                    //@pop
        if (inTree[u]) continue;                      //@stale
        inTree[u] = 1;                                //@add
        for (Edge *e = graph[u]; e; e = e->next) {
            int v = e->to, w = e->weight;
            if (!inTree[v] && w < key[v]) {           //@look
                key[v] = w;                           //@better
                parent[v] = u;                        //@better
                push(&heap, w, v);                    //@better
            }
        }
    }
    free(heap.item);
}                                                     //@done

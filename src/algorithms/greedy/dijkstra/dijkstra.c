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

// Fills dist and from. INT_MAX means there is no way there.
// m is the number of edges.
void dijkstra(Edge *graph[], int n, int m, int start,
              int dist[], int from[]) {
    for (int v = 0; v < n; v++) {
        dist[v] = INT_MAX;
        from[v] = -1;
    }
    Heap heap = {malloc((m + 1) * sizeof(Item)), 0};
    dist[start] = 0;                                  //@start
    push(&heap, 0, start);                            //@start

    while (heap.size > 0) {
        Item top = pop(&heap);                        //@pop
        int d = top.key, u = top.vertex;              //@pop
        if (d > dist[u]) continue;                    //@stale
        for (Edge *e = graph[u]; e; e = e->next) {    //@settle
            int v = e->to;
            if (d + e->weight < dist[v]) {            //@look
                dist[v] = d + e->weight;              //@better
                from[v] = u;                          //@better
                push(&heap, dist[v], v);              //@better
            }
        }
    }
    free(heap.item);
}                                                     //@done

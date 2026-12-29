#include <stdbool.h>
#include <stdlib.h>
#define DEGREES 64

typedef struct Node Node;
struct Node {
    int key, degree;       // degree: how many children it has
    bool marked;           // has it lost a child as a child itself?
    Node *parent, *child;
    Node *left, *right;    // the ring of its siblings
};
typedef struct { Node *min; } Heap;

// Adds x at the end of a ring and returns the ring.
Node *join(Node *ring, Node *x) {
    if (!ring) return x->left = x->right = x;
    x->right = ring;
    x->left = ring->left;
    ring->left->right = x;
    ring->left = x;
    return ring;
}

// Takes x out of a ring and returns what remains.
Node *leave(Node *ring, Node *x) {
    if (x->right == x) return NULL;
    x->left->right = x->right;
    x->right->left = x->left;
    return ring == x ? x->right : ring;
}

Node *insert(Heap *h, int key) {
    Node *x = calloc(1, sizeof(Node));
    x->key = key;
    h->min = join(h->min, x);                        //@insert
    if (key < h->min->key) h->min = x;               //@insertMin
    return x;
}

void consolidate(Heap *h) {
    Node *seen[DEGREES] = {NULL};  // one tree for each degree
    Node *ring = h->min;
    while (ring) {
        Node *x = ring;                              //@pick
        ring = leave(ring, x);                       //@pick
        while (seen[x->degree]) {
            Node *y = seen[x->degree];               //@link
            seen[x->degree] = NULL;                  //@link
            if (y->key < x->key) { Node *s = x; x = y; y = s; }  //@link
            x->child = join(x->child, y);            //@link
            x->degree++;                             //@link
            y->parent = x;                           //@link
            y->marked = false;                       //@link
        }
        seen[x->degree] = x;                         //@store
    }
    h->min = NULL;                                   //@rebuild
    for (int d = 0; d < DEGREES; d++) {              //@rebuild
        Node *x = seen[d];                           //@rebuild
        if (!x) continue;                            //@rebuild
        h->min = join(h->min, x);                    //@rebuild
        if (x->key < h->min->key) h->min = x;        //@rebuild
    }
}

int extractMin(Heap *h) {
    Node *z = h->min;                                //@min
    while (z->child) {                               //@children
        Node *c = z->child;                          //@children
        z->child = leave(z->child, c);               //@children
        c->parent = NULL;                            //@children
        h->min = join(h->min, c);                    //@children
    }
    h->min = leave(h->min, z);                       //@remove
    consolidate(h);
    return z->key;
}

// Moves x from its parent to the ring of roots.
void cut(Heap *h, Node *x) {
    Node *p = x->parent;
    p->child = leave(p->child, x);
    p->degree--;
    x->parent = NULL;
    x->marked = false;
    h->min = join(h->min, x);
}

void decreaseKey(Heap *h, Node *x, int key) {
    x->key = key;                                    //@lower
    Node *p = x->parent;
    if (p && x->key < p->key) {                      //@compare
        cut(h, x);                                   //@cut
        while (p->parent && p->marked) {             //@cascade
            Node *up = p->parent;                    //@cascade
            cut(h, p);                               //@cascade
            p = up;                                  //@cascade
        }
        if (p->parent) p->marked = true;             //@mark
    }
    if (x->key < h->min->key) h->min = x;            //@newMin
}

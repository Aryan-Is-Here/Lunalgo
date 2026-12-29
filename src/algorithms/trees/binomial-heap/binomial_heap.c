#include <stdlib.h>
#define ORDERS 32

typedef struct Node Node;
struct Node {
    int key, order;      // order: how many children it has
    Node *parent;
    Node *kids[ORDERS];  // kids[i] is the root of a tree of order i
};
// tree[k] is the tree of order k, with 2^k keys, or NULL.
typedef struct { Node *tree[ORDERS]; } Heap;

// Two trees of order k become one of order k + 1.
Node *link(Node *a, Node *b) {
    if (b->key < a->key) { Node *s = a; a = b; b = s; }  //@link
    a->kids[a->order++] = b;             //@link
    b->parent = a;                       //@link
    return a;                            //@link
}

Heap merge(Heap a, Heap b) {
    Heap out = {{NULL}};                 //@start
    Node *carry = NULL;                  //@start
    for (int k = 0; k < ORDERS; k++) {
        Node *x = a.tree[k], *y = b.tree[k];
        if (x && y) {                    //@both
            out.tree[k] = carry;         //@both
            carry = link(x, y);
        } else if (carry && (x || y)) {  //@carry
            out.tree[k] = NULL;          //@carry
            carry = link(carry, x ? x : y);
        } else {                         //@keep
            Node *one = x ? x : y;       //@keep
            out.tree[k] = one ? one : carry;  //@keep
            carry = NULL;                //@keep
        }
    }
    return out;                          //@merged
}

Heap insert(Heap heap, int key) {
    Heap one = {{calloc(1, sizeof(Node))}};  //@insert
    one.tree[0]->key = key;              //@insert
    return merge(heap, one);             //@insert
}

int extractMin(Heap *heap) {
    Node **t = heap->tree;               //@min
    int m = -1;                          //@min
    for (int k = 0; k < ORDERS; k++)     //@min
        if (t[k] && (m < 0 || t[k]->key < t[m]->key))  //@min
            m = k;                       //@min
    Node *z = t[m];                      //@take
    t[m] = NULL;                         //@take
    Heap rest = {{NULL}};                //@take
    for (int i = 0; i < z->order; i++) {  //@take
        z->kids[i]->parent = NULL;       //@take
        rest.tree[i] = z->kids[i];       //@take
    }
    *heap = merge(*heap, rest);
    return z->key;
}

void decreaseKey(Node *x, int key) {
    x->key = key;                        //@lower
    while (x->parent && x->key < x->parent->key) {  //@above
        int above = x->parent->key;      //@rise
        x->parent->key = x->key;         //@rise
        x->key = above;                  //@rise
        x = x->parent;                   //@rise
    }
}

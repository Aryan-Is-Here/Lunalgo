#include <stdlib.h>
#include <string.h>
#define T 8  // the largest t in use

// A node has n keys: at most 2t - 1 and, unless it is the root, at
// least t - 1. A leaf has no kids. Otherwise kids[i] holds the
// keys that belong before keys[i].
typedef struct Node Node;
struct Node {
    int n, keys[2 * T];
    Node *kids[2 * T];
};

int leaf(Node *x) { return x->kids[0] == NULL; }

// Splits the full node kids[i] of p. Its middle key moves up.
void split(Node *p, int i, int t) {
    Node *left = p->kids[i], *right = calloc(1, sizeof(Node));
    right->n = t - 1;
    memcpy(right->keys, left->keys + t, (t - 1) * sizeof(int));
    memcpy(right->kids, left->kids + t, t * sizeof(Node *));
    memset(left->kids + t, 0, t * sizeof(Node *));
    left->n = t - 1;
    for (int k = p->n; k > i; k--) {
        p->keys[k] = p->keys[k - 1];
        p->kids[k + 1] = p->kids[k];
    }
    p->keys[i] = left->keys[t - 1];
    p->kids[i + 1] = right;
    p->n++;
}

int position(Node *x, int key) {  // of the first key not below it
    int i = 0;
    while (i < x->n && x->keys[i] < key) i++;
    return i;
}

// Returns the root, which may be a new one.
Node *insert(Node *root, int t, int key) {
    if (root->n == 2 * t - 1) {                     //@grow
        Node *top = calloc(1, sizeof(Node));        //@grow
        top->kids[0] = root;                        //@grow
        root = top;                                 //@grow
        split(root, 0, t);                          //@grow
    }
    Node *x = root;
    while (!leaf(x)) {
        int i = position(x, key);                   //@choose
        if (x->kids[i]->n == 2 * t - 1) {           //@split
            split(x, i, t);                         //@split
            if (key > x->keys[i]) i++;              //@split
        }
        x = x->kids[i];                             //@down
    }
    int i = position(x, key);                       //@place
    for (int k = x->n++; k > i; k--)                //@place
        x->keys[k] = x->keys[k - 1];                //@place
    x->keys[i] = key;                               //@place
    return root;
}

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

// Closes the gap that keys[i] and kids[k] leave behind.
void drop(Node *x, int i, int k) {
    x->n--;
    memmove(x->keys + i, x->keys + i + 1, (x->n - i) * sizeof(int));
    for (; k <= x->n; k++) x->kids[k] = x->kids[k + 1];
    x->kids[x->n + 1] = NULL;
}

// Joins kids[i], keys[i] and kids[i + 1] of x into one node.
void merge(Node *x, int i) {
    Node *a = x->kids[i], *b = x->kids[i + 1];
    a->keys[a->n++] = x->keys[i];
    memcpy(a->keys + a->n, b->keys, b->n * sizeof(int));
    memcpy(a->kids + a->n, b->kids, (b->n + 1) * sizeof(Node *));
    a->n += b->n;
    drop(x, i, i + 1);
    free(b);
}

// kids[i] gets a key from x, which takes one from kids[i - 1].
void fromLeft(Node *x, int i) {
    Node *a = x->kids[i - 1], *b = x->kids[i];
    memmove(b->keys + 1, b->keys, b->n * sizeof(int));
    memmove(b->kids + 1, b->kids, (b->n + 1) * sizeof(Node *));
    b->keys[0] = x->keys[i - 1];
    b->kids[0] = a->kids[a->n];
    b->n++;
    x->keys[i - 1] = a->keys[a->n - 1];
    drop(a, a->n - 1, a->n);
}

// kids[i] gets a key from x, which takes one from kids[i + 1].
void fromRight(Node *x, int i) {
    Node *a = x->kids[i], *b = x->kids[i + 1];
    a->keys[a->n++] = x->keys[i];
    a->kids[a->n] = b->kids[0];
    x->keys[i] = b->keys[0];
    drop(b, 0, 0);
}

// The key has to be below x or in it. Unless x is the root, it
// has at least t keys, one more than it needs.
void removeFrom(Node *x, int t, int key) {
    int i = 0;                                       //@look
    while (i < x->n && x->keys[i] < key) i++;        //@look
    int here = i < x->n && x->keys[i] == key;        //@look

    if (here && leaf(x)) {
        drop(x, i, i);                               //@leaf
    } else if (here && x->kids[i]->n >= t) {
        Node *y = x->kids[i];                        //@before
        while (!leaf(y)) y = y->kids[y->n];          //@before
        x->keys[i] = y->keys[y->n - 1];              //@before
        removeFrom(x->kids[i], t, x->keys[i]);
    } else if (here && x->kids[i + 1]->n >= t) {
        Node *y = x->kids[i + 1];                    //@after
        while (!leaf(y)) y = y->kids[0];             //@after
        x->keys[i] = y->keys[0];                     //@after
        removeFrom(x->kids[i + 1], t, x->keys[i]);
    } else if (here) {
        merge(x, i);                                 //@join
        removeFrom(x->kids[i], t, key);
    } else {
        if (x->kids[i]->n < t) {
            if (i > 0 && x->kids[i - 1]->n >= t) {
                fromLeft(x, i);                      //@left
            } else if (i < x->n && x->kids[i + 1]->n >= t) {
                fromRight(x, i);                     //@right
            } else {
                if (i == x->n) i--;                  //@merge
                merge(x, i);                         //@merge
            }
        }
        removeFrom(x->kids[i], t, key);              //@down
    }
}

// Returns the root, which may be a different one.
Node *removeKey(Node *root, int t, int key) {
    removeFrom(root, t, key);
    if (root->n > 0 || leaf(root)) return root;      //@done
    return root->kids[0];                            //@shrink
}

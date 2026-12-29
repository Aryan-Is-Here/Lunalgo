#include <vector>
using namespace std;

struct Node {
    int key, degree = 0;   // degree: how many children it has
    bool marked = false;   // has it lost a child as a child itself?
    Node *parent = nullptr, *child = nullptr;
    Node *left, *right;    // the ring of its siblings
    Node(int k) : key(k) { left = right = this; }
};
struct Heap { Node* min = nullptr; };

// Adds x at the end of a ring and returns the ring.
Node* join(Node* ring, Node* x) {
    if (!ring) return x->left = x->right = x;
    x->right = ring;
    x->left = ring->left;
    ring->left->right = x;
    ring->left = x;
    return ring;
}

// Takes x out of a ring and returns what remains.
Node* leave(Node* ring, Node* x) {
    if (x->right == x) return nullptr;
    x->left->right = x->right;
    x->right->left = x->left;
    return ring == x ? x->right : ring;
}

Node* insert(Heap& h, int key) {
    Node* x = new Node(key);
    h.min = join(h.min, x);                          //@insert
    if (key < h.min->key) h.min = x;                 //@insertMin
    return x;
}

void consolidate(Heap& h) {
    vector<Node*> seen(64, nullptr);  // one tree for each degree
    Node* ring = h.min;
    while (ring) {
        Node* x = ring;                              //@pick
        ring = leave(ring, x);                       //@pick
        while (Node* y = seen[x->degree]) {
            seen[x->degree] = nullptr;               //@link
            if (y->key < x->key) swap(x, y);         //@link
            x->child = join(x->child, y);            //@link
            x->degree++;                             //@link
            y->parent = x;                           //@link
            y->marked = false;                       //@link
        }
        seen[x->degree] = x;                         //@store
    }
    h.min = nullptr;                                 //@rebuild
    for (Node* x : seen) {                           //@rebuild
        if (!x) continue;                            //@rebuild
        h.min = join(h.min, x);                      //@rebuild
        if (x->key < h.min->key) h.min = x;          //@rebuild
    }
}

int extractMin(Heap& h) {
    Node* z = h.min;                                 //@min
    while (Node* c = z->child) {                     //@children
        z->child = leave(z->child, c);               //@children
        c->parent = nullptr;                         //@children
        h.min = join(h.min, c);                      //@children
    }
    h.min = leave(h.min, z);                         //@remove
    consolidate(h);
    return z->key;
}

// Moves x from its parent to the ring of roots.
void cut(Heap& h, Node* x) {
    Node* p = x->parent;
    p->child = leave(p->child, x);
    p->degree--;
    x->parent = nullptr;
    x->marked = false;
    h.min = join(h.min, x);
}

void decreaseKey(Heap& h, Node* x, int key) {
    x->key = key;                                    //@lower
    Node* p = x->parent;
    if (p && x->key < p->key) {                      //@compare
        cut(h, x);                                   //@cut
        while (p->parent && p->marked) {             //@cascade
            Node* up = p->parent;                    //@cascade
            cut(h, p);                               //@cascade
            p = up;                                  //@cascade
        }
        if (p->parent) p->marked = true;             //@mark
    }
    if (x->key < h.min->key) h.min = x;              //@newMin
}

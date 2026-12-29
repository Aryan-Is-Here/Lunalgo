#include <stdlib.h>

enum Color { RED, BLACK };
typedef struct Node Node;
struct Node {
    int key;
    enum Color color;
    Node *parent, *child[2];  // child[0] is left, child[1] is right
};
// nil stands for every empty place. It is black.
typedef struct { Node *nil, *root; } Tree;

int side(Node *x) { return x == x->parent->child[1]; }

// Moves x down to side d. Its other child takes its place.
void rotate(Tree *t, Node *x, int d) {
    Node *y = x->child[!d];
    x->child[!d] = y->child[d];
    if (y->child[d] != t->nil) y->child[d]->parent = x;
    y->parent = x->parent;
    if (x == t->root) t->root = y;
    else x->parent->child[side(x)] = y;
    y->child[d] = x;
    x->parent = y;
}

void insert(Tree *t, int key) {
    Node *p = t->nil, *x = t->root;
    while (x != t->nil) {                             //@down
        p = x;                                        //@down
        x = x->child[key > x->key];                   //@down
    }
    Node *z = malloc(sizeof(Node));                   //@place
    *z = (Node){key, RED, p, {t->nil, t->nil}};       //@place
    if (p == t->nil) t->root = z;                     //@place
    else p->child[key > p->key] = z;                  //@place

    while (z->parent->color == RED) {                 //@check
        p = z->parent;
        Node *g = p->parent;
        int d = side(p);
        Node *uncle = g->child[!d];
        if (uncle->color == RED) {                    //@uncle
            p->color = uncle->color = BLACK;          //@uncle
            g->color = RED;                           //@uncle
            z = g;                                    //@uncle
        } else {
            if (z == p->child[!d]) {                  //@inner
                rotate(t, p, d);                      //@inner
                z = p;                                //@inner
                p = z->parent;                        //@inner
            }
            p->color = BLACK;                         //@outer
            g->color = RED;                           //@outer
            rotate(t, g, !d);                         //@outer
        }
    }
    t->root->color = BLACK;                           //@root
}

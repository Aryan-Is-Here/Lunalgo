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

// Every path through x is one black node short.
void repair(Tree *t, Node *x) {
    while (x != t->root && x->color == BLACK) {       //@short
        Node *p = x->parent;                          //@short
        int d = side(x);                              //@short
        Node *w = p->child[!d];  // the sibling       //@short
        if (w->color == RED) {                        //@sibling
            w->color = BLACK;                         //@sibling
            p->color = RED;                           //@sibling
            rotate(t, p, d);                          //@sibling
            w = p->child[!d];                         //@sibling
        }
        Node *near = w->child[d], *far = w->child[!d];
        if (near->color == BLACK && far->color == BLACK) {  //@pass
            w->color = RED;                           //@pass
            x = p;                                    //@pass
            continue;                                 //@pass
        }
        if (far->color == BLACK) {                    //@near
            near->color = BLACK;                      //@near
            w->color = RED;                           //@near
            rotate(t, w, !d);                         //@near
            w = near;                                 //@near
        }
        w->color = p->color;                          //@far
        p->color = BLACK;                             //@far
        w->child[!d]->color = BLACK;                  //@far
        rotate(t, p, d);                              //@far
        break;                                        //@far
    }
    if (x->color == RED) x->color = BLACK;            //@settle
}

// The key has to be in the tree.
void removeKey(Tree *t, int key) {
    Node *z = t->root;                                //@find
    while (z->key != key)                             //@find
        z = z->child[key > z->key];                   //@find
    if (z->child[0] != t->nil && z->child[1] != t->nil) {
        Node *y = z->child[1];                        //@next
        while (y->child[0] != t->nil) y = y->child[0];  //@next
        z->key = y->key;                              //@copy
        z = y;                                        //@copy
    }
    Node *x = z->child[z->child[0] == t->nil];        //@splice
    x->parent = z->parent;                            //@splice
    if (z == t->root) t->root = x;                    //@splice
    else z->parent->child[side(z)] = x;               //@splice
    if (z->color == BLACK) repair(t, x);
    free(z);
}

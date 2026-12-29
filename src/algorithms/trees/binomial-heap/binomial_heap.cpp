#include <vector>
using namespace std;

struct Node {
    int key;
    Node* parent = nullptr;
    vector<Node*> kids;  // kids[i] is the root of a tree of order i
    Node(int k) : key(k) {}
};
// heap[k] is the tree of order k, with 2^k keys, or null.
using Heap = vector<Node*>;

// Two trees of order k become one of order k + 1.
Node* link(Node* a, Node* b) {
    if (b->key < a->key) swap(a, b);     //@link
    a->kids.push_back(b);                //@link
    b->parent = a;                       //@link
    return a;                            //@link
}

Heap merge(Heap a, Heap b) {
    Heap out;                            //@start
    Node* carry = nullptr;               //@start
    size_t size = max(a.size(), b.size());
    for (size_t k = 0; k < size || carry; k++) {
        Node* x = k < a.size() ? a[k] : nullptr;
        Node* y = k < b.size() ? b[k] : nullptr;
        if (x && y) {                    //@both
            out.push_back(carry);        //@both
            carry = link(x, y);
        } else if (carry && (x || y)) {  //@carry
            out.push_back(nullptr);      //@carry
            carry = link(carry, x ? x : y);
        } else {                         //@keep
            Node* one = x ? x : y;       //@keep
            out.push_back(one ? one : carry);  //@keep
            carry = nullptr;             //@keep
        }
    }
    return out;                          //@merged
}

Heap insert(Heap heap, int key) {
    return merge(heap, {new Node(key)});  //@insert
}

int extractMin(Heap& heap) {
    int m = -1;                                         //@min
    for (int k = 0; k < (int)heap.size(); k++)          //@min
        if (heap[k] && (m < 0 || heap[k]->key < heap[m]->key))  //@min
            m = k;                                      //@min
    Node* z = heap[m];                   //@take
    heap[m] = nullptr;                   //@take
    for (Node* kid : z->kids)            //@take
        kid->parent = nullptr;           //@take
    heap = merge(heap, z->kids);
    return z->key;
}

void decreaseKey(Node* x, int key) {
    x->key = key;                        //@lower
    while (x->parent && x->key < x->parent->key) {  //@above
        swap(x->key, x->parent->key);    //@rise
        x = x->parent;                   //@rise
    }
}

#include <vector>
using namespace std;

// A node has at most 2t - 1 keys and, unless it is the root, at
// least t - 1. A leaf has no kids. Otherwise kids[i] holds the
// keys that belong before keys[i].
struct Node {
    vector<int> keys;
    vector<Node*> kids;
};

int size(Node* x) { return x->keys.size(); }
bool leaf(Node* x) { return x->kids.empty(); }

// Splits the full node kids[i] of p. Its middle key moves up.
void split(Node* p, int i, int t) {
    Node *left = p->kids[i], *right = new Node;
    int middle = left->keys[t - 1];
    right->keys.assign(left->keys.begin() + t, left->keys.end());
    left->keys.resize(t - 1);
    if (!leaf(left)) {
        right->kids.assign(left->kids.begin() + t, left->kids.end());
        left->kids.resize(t);
    }
    p->keys.insert(p->keys.begin() + i, middle);
    p->kids.insert(p->kids.begin() + i + 1, right);
}

int position(Node* x, int key) {  // of the first key not below it
    int i = 0;
    while (i < size(x) && x->keys[i] < key) i++;
    return i;
}

// Returns the root, which may be a new one.
Node* insert(Node* root, int t, int key) {
    if (size(root) == 2 * t - 1) {                  //@grow
        root = new Node{{}, {root}};                //@grow
        split(root, 0, t);                          //@grow
    }
    Node* x = root;
    while (!leaf(x)) {
        int i = position(x, key);                   //@choose
        if (size(x->kids[i]) == 2 * t - 1) {        //@split
            split(x, i, t);                         //@split
            if (key > x->keys[i]) i++;              //@split
        }
        x = x->kids[i];                             //@down
    }
    int i = position(x, key);                       //@place
    x->keys.insert(x->keys.begin() + i, key);       //@place
    return root;
}

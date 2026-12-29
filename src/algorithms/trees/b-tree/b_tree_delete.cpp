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

// Joins kids[i], keys[i] and kids[i + 1] of x into one node.
void merge(Node* x, int i) {
    Node *a = x->kids[i], *b = x->kids[i + 1];
    a->keys.push_back(x->keys[i]);
    a->keys.insert(a->keys.end(), b->keys.begin(), b->keys.end());
    a->kids.insert(a->kids.end(), b->kids.begin(), b->kids.end());
    x->keys.erase(x->keys.begin() + i);
    x->kids.erase(x->kids.begin() + i + 1);
    delete b;
}

// kids[i] gets a key from x, which takes one from kids[i - 1].
void fromLeft(Node* x, int i) {
    Node *a = x->kids[i - 1], *b = x->kids[i];
    b->keys.insert(b->keys.begin(), x->keys[i - 1]);
    x->keys[i - 1] = a->keys.back();
    a->keys.pop_back();
    if (leaf(a)) return;
    b->kids.insert(b->kids.begin(), a->kids.back());
    a->kids.pop_back();
}

// kids[i] gets a key from x, which takes one from kids[i + 1].
void fromRight(Node* x, int i) {
    Node *a = x->kids[i], *b = x->kids[i + 1];
    a->keys.push_back(x->keys[i]);
    x->keys[i] = b->keys.front();
    b->keys.erase(b->keys.begin());
    if (leaf(b)) return;
    a->kids.push_back(b->kids.front());
    b->kids.erase(b->kids.begin());
}

// The key has to be below x or in it. Unless x is the root, it
// has at least t keys, one more than it needs.
void removeFrom(Node* x, int t, int key) {
    int i = 0;                                       //@look
    while (i < size(x) && x->keys[i] < key) i++;     //@look
    bool here = i < size(x) && x->keys[i] == key;    //@look

    if (here && leaf(x)) {
        x->keys.erase(x->keys.begin() + i);          //@leaf
    } else if (here && size(x->kids[i]) >= t) {
        Node* y = x->kids[i];                        //@before
        while (!leaf(y)) y = y->kids.back();         //@before
        x->keys[i] = y->keys.back();                 //@before
        removeFrom(x->kids[i], t, x->keys[i]);
    } else if (here && size(x->kids[i + 1]) >= t) {
        Node* y = x->kids[i + 1];                    //@after
        while (!leaf(y)) y = y->kids.front();        //@after
        x->keys[i] = y->keys.front();                //@after
        removeFrom(x->kids[i + 1], t, x->keys[i]);
    } else if (here) {
        merge(x, i);                                 //@join
        removeFrom(x->kids[i], t, key);
    } else {
        if (size(x->kids[i]) < t) {
            if (i > 0 && size(x->kids[i - 1]) >= t) {
                fromLeft(x, i);                      //@left
            } else if (i < size(x)
                    && size(x->kids[i + 1]) >= t) {
                fromRight(x, i);                     //@right
            } else {
                if (i == size(x)) i--;               //@merge
                merge(x, i);                         //@merge
            }
        }
        removeFrom(x->kids[i], t, key);              //@down
    }
}

// Returns the root, which may be a different one.
Node* removeKey(Node* root, int t, int key) {
    removeFrom(root, t, key);
    if (size(root) > 0 || leaf(root)) return root;   //@done
    return root->kids[0];                            //@shrink
}

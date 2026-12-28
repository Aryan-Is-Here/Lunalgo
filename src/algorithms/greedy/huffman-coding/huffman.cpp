#include <map>
#include <queue>
#include <string>
#include <vector>
using namespace std;

struct Node {
    char symbol;
    int count;
    Node *left, *right;
};

struct Rarest {
    bool operator()(Node* a, Node* b) { return a->count > b->count; }
};

void assign(Node* node, string code, map<char, string>& codes) {
    if (!node->left) {
        codes[node->symbol] = code;               //@leaf
        return;
    }
    assign(node->left, code + "0", codes);
    assign(node->right, code + "1", codes);
}

map<char, string> huffman(map<char, int> counts) {
    priority_queue<Node*, vector<Node*>, Rarest> heap;
    for (auto [symbol, count] : counts)           //@fill
        heap.push(new Node{symbol, count, nullptr, nullptr});  //@fill

    while (heap.size() > 1) {
        Node* a = heap.top(); heap.pop();         //@first
        Node* b = heap.top(); heap.pop();         //@second
        heap.push(new Node{0, a->count + b->count, a, b});     //@join
    }

    map<char, string> codes;
    assign(heap.top(), "", codes);                //@assign
    return codes;                                 //@done
}

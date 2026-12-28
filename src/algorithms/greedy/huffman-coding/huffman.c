#include <stdlib.h>
#include <string.h>

typedef struct Node {
    char symbol;
    int count;
    struct Node *left, *right;
} Node;

Node *newNode(char symbol, int count, Node *left, Node *right) {
    Node *node = malloc(sizeof(Node));
    *node = (Node){symbol, count, left, right};
    return node;
}

// A min-heap of nodes, rarest on top.
void push(Node *heap[], int *size, Node *x) {
    int i = (*size)++;
    while (i > 0 && x->count < heap[(i - 1) / 2]->count) {
        heap[i] = heap[(i - 1) / 2];
        i = (i - 1) / 2;
    }
    heap[i] = x;
}

Node *pop(Node *heap[], int *size) {
    Node *top = heap[0], *x = heap[--*size];
    int i = 0, child;
    while ((child = 2 * i + 1) < *size) {
        if (child + 1 < *size
                && heap[child + 1]->count < heap[child]->count)
            child++;
        if (heap[child]->count >= x->count) break;
        heap[i] = heap[child];
        i = child;
    }
    heap[i] = x;
    return top;
}

// codes has one row for each possible symbol.
void assign(Node *node, char code[], int length, char codes[][128]) {
    if (!node->left) {
        code[length] = '\0';                          //@leaf
        strcpy(codes[(int)node->symbol], code);       //@leaf
        return;
    }
    code[length] = '0';
    assign(node->left, code, length + 1, codes);
    code[length] = '1';
    assign(node->right, code, length + 1, codes);
}

void huffman(char symbols[], int counts[], int n, char codes[][128]) {
    Node **heap = malloc(n * sizeof(Node *));
    int size = 0;
    for (int i = 0; i < n; i++)                       //@fill
        push(heap, &size, newNode(symbols[i], counts[i], NULL, NULL));  //@fill

    while (size > 1) {
        Node *a = pop(heap, &size);                   //@first
        Node *b = pop(heap, &size);                   //@second
        push(heap, &size, newNode(0, a->count + b->count, a, b));  //@join
    }

    char code[128];
    assign(heap[0], code, 0, codes);                  //@assign
    free(heap);
}                                                     //@done

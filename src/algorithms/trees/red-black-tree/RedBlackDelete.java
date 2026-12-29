class RedBlackDelete {
    static final boolean RED = true, BLACK = false;
    static class Node {
        int key;
        boolean color;
        Node parent;
        Node[] child;  // child[0] is left, child[1] is right
        Node(int key, boolean color, Node parent, Node nil) {
            this.key = key;
            this.color = color;
            this.parent = parent;
            child = new Node[] {nil, nil};
        }
    }
    // nil stands for every empty place. It is black.
    Node nil = new Node(0, BLACK, null, null), root = nil;

    int side(Node x) { return x == x.parent.child[1] ? 1 : 0; }

    // Moves x down to side d. Its other child takes its place.
    void rotate(Node x, int d) {
        Node y = x.child[1 - d];
        x.child[1 - d] = y.child[d];
        if (y.child[d] != nil) y.child[d].parent = x;
        y.parent = x.parent;
        if (x == root) root = y;
        else x.parent.child[side(x)] = y;
        y.child[d] = x;
        x.parent = y;
    }

    // Every path through x is one black node short.
    void repair(Node x) {
        while (x != root && x.color == BLACK) {           //@short
            Node p = x.parent;                            //@short
            int d = side(x);                              //@short
            Node w = p.child[1 - d];  // the sibling      //@short
            if (w.color == RED) {                         //@sibling
                w.color = BLACK;                          //@sibling
                p.color = RED;                            //@sibling
                rotate(p, d);                             //@sibling
                w = p.child[1 - d];                       //@sibling
            }
            Node near = w.child[d], far = w.child[1 - d];
            if (near.color == BLACK && far.color == BLACK) {  //@pass
                w.color = RED;                            //@pass
                x = p;                                    //@pass
                continue;                                 //@pass
            }
            if (far.color == BLACK) {                     //@near
                near.color = BLACK;                       //@near
                w.color = RED;                            //@near
                rotate(w, 1 - d);                         //@near
                w = near;                                 //@near
            }
            w.color = p.color;                            //@far
            p.color = BLACK;                              //@far
            w.child[1 - d].color = BLACK;                 //@far
            rotate(p, d);                                 //@far
            break;                                        //@far
        }
        if (x.color == RED) x.color = BLACK;              //@settle
    }

    // The key has to be in the tree.
    void remove(int key) {
        Node z = root;                                    //@find
        while (z.key != key)                              //@find
            z = z.child[key > z.key ? 1 : 0];             //@find
        if (z.child[0] != nil && z.child[1] != nil) {
            Node y = z.child[1];                          //@next
            while (y.child[0] != nil) y = y.child[0];     //@next
            z.key = y.key;                                //@copy
            z = y;                                        //@copy
        }
        Node x = z.child[z.child[0] == nil ? 1 : 0];      //@splice
        x.parent = z.parent;                              //@splice
        if (z == root) root = x;                          //@splice
        else z.parent.child[side(z)] = x;                 //@splice
        if (z.color == BLACK) repair(x);
    }
}

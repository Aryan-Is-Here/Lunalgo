class RedBlackInsert {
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

    void insert(int key) {
        Node p = nil, x = root;
        while (x != nil) {                                //@down
            p = x;                                        //@down
            x = x.child[key > x.key ? 1 : 0];             //@down
        }
        Node z = new Node(key, RED, p, nil);              //@place
        if (p == nil) root = z;                           //@place
        else p.child[key > p.key ? 1 : 0] = z;            //@place

        while (z.parent.color == RED) {                   //@check
            p = z.parent;
            Node g = p.parent;
            int d = side(p);
            Node uncle = g.child[1 - d];
            if (uncle.color == RED) {                     //@uncle
                p.color = uncle.color = BLACK;            //@uncle
                g.color = RED;                            //@uncle
                z = g;                                    //@uncle
            } else {
                if (z == p.child[1 - d]) {                //@inner
                    rotate(p, d);                         //@inner
                    z = p;                                //@inner
                    p = z.parent;                         //@inner
                }
                p.color = BLACK;                          //@outer
                g.color = RED;                            //@outer
                rotate(g, 1 - d);                         //@outer
            }
        }
        root.color = BLACK;                               //@root
    }
}

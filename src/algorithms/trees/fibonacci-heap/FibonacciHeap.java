class FibonacciHeap {
    static class Node {
        int key, degree;       // degree: how many children it has
        boolean marked;        // has it lost a child as a child itself?
        Node parent, child;
        Node left, right;      // the ring of its siblings
        Node(int key) {
            this.key = key;
            left = right = this;
        }
    }
    Node min;

    // Adds x at the end of a ring and returns the ring.
    Node join(Node ring, Node x) {
        if (ring == null) return x.left = x.right = x;
        x.right = ring;
        x.left = ring.left;
        ring.left.right = x;
        ring.left = x;
        return ring;
    }

    // Takes x out of a ring and returns what remains.
    Node leave(Node ring, Node x) {
        if (x.right == x) return null;
        x.left.right = x.right;
        x.right.left = x.left;
        return ring == x ? x.right : ring;
    }

    Node insert(int key) {
        Node x = new Node(key);
        min = join(min, x);                              //@insert
        if (key < min.key) min = x;                      //@insertMin
        return x;
    }

    void consolidate() {
        Node[] seen = new Node[64];  // one tree for each degree
        Node ring = min;
        while (ring != null) {
            Node x = ring;                               //@pick
            ring = leave(ring, x);                       //@pick
            while (seen[x.degree] != null) {
                Node y = seen[x.degree];                 //@link
                seen[x.degree] = null;                   //@link
                if (y.key < x.key) { Node s = x; x = y; y = s; }  //@link
                x.child = join(x.child, y);              //@link
                x.degree++;                              //@link
                y.parent = x;                            //@link
                y.marked = false;                        //@link
            }
            seen[x.degree] = x;                          //@store
        }
        min = null;                                      //@rebuild
        for (Node x : seen) {                            //@rebuild
            if (x == null) continue;                     //@rebuild
            min = join(min, x);                          //@rebuild
            if (x.key < min.key) min = x;                //@rebuild
        }
    }

    int extractMin() {
        Node z = min;                                    //@min
        while (z.child != null) {                        //@children
            Node c = z.child;                            //@children
            z.child = leave(z.child, c);                 //@children
            c.parent = null;                             //@children
            min = join(min, c);                          //@children
        }
        min = leave(min, z);                             //@remove
        consolidate();
        return z.key;
    }

    // Moves x from its parent to the ring of roots.
    void cut(Node x) {
        Node p = x.parent;
        p.child = leave(p.child, x);
        p.degree--;
        x.parent = null;
        x.marked = false;
        min = join(min, x);
    }

    void decreaseKey(Node x, int key) {
        x.key = key;                                     //@lower
        Node p = x.parent;
        if (p != null && x.key < p.key) {                //@compare
            cut(x);                                      //@cut
            while (p.parent != null && p.marked) {       //@cascade
                Node up = p.parent;                      //@cascade
                cut(p);                                  //@cascade
                p = up;                                  //@cascade
            }
            if (p.parent != null) p.marked = true;       //@mark
        }
        if (x.key < min.key) min = x;                    //@newMin
    }
}

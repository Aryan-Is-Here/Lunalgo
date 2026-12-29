import java.util.*;

class BinomialHeap {
    static class Node {
        int key;
        Node parent;
        // kids.get(i) is the root of a tree of order i
        List<Node> kids = new ArrayList<>();
        Node(int key) { this.key = key; }
    }
    // trees.get(k) is the tree of order k, with 2^k keys, or null.
    List<Node> trees = new ArrayList<>();

    // Two trees of order k become one of order k + 1.
    static Node link(Node a, Node b) {
        if (b.key < a.key) { Node s = a; a = b; b = s; }  //@link
        a.kids.add(b);                       //@link
        b.parent = a;                        //@link
        return a;                            //@link
    }

    static List<Node> merge(List<Node> a, List<Node> b) {
        List<Node> out = new ArrayList<>();  //@start
        Node carry = null;                   //@start
        int size = Math.max(a.size(), b.size());
        for (int k = 0; k < size || carry != null; k++) {
            Node x = k < a.size() ? a.get(k) : null;
            Node y = k < b.size() ? b.get(k) : null;
            if (x != null && y != null) {    //@both
                out.add(carry);              //@both
                carry = link(x, y);
            } else if (carry != null && (x != null || y != null)) {  //@carry
                out.add(null);               //@carry
                carry = link(carry, x != null ? x : y);
            } else {                         //@keep
                Node one = x != null ? x : y;           //@keep
                out.add(one != null ? one : carry);     //@keep
                carry = null;                //@keep
            }
        }
        return out;                          //@merged
    }

    void insert(int key) {
        trees = merge(trees, List.of(new Node(key)));  //@insert
    }

    int extractMin() {
        int m = -1;                                    //@min
        for (int k = 0; k < trees.size(); k++) {       //@min
            Node t = trees.get(k);                     //@min
            if (t != null && (m < 0 || t.key < trees.get(m).key))  //@min
                m = k;                                 //@min
        }
        Node z = trees.get(m);               //@take
        trees.set(m, null);                  //@take
        for (Node kid : z.kids)              //@take
            kid.parent = null;               //@take
        trees = merge(trees, z.kids);
        return z.key;
    }

    static void decreaseKey(Node x, int key) {
        x.key = key;                         //@lower
        while (x.parent != null && x.key < x.parent.key) {  //@above
            int above = x.parent.key;        //@rise
            x.parent.key = x.key;            //@rise
            x.key = above;                   //@rise
            x = x.parent;                    //@rise
        }
    }
}

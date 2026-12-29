import java.util.ArrayList;
import java.util.List;

class BTreeDelete {
    // A node has at most 2t - 1 keys and, unless it is the root, at
    // least t - 1. A leaf has no kids. Otherwise kids.get(i) holds
    // the keys that belong before keys.get(i).
    static class Node {
        List<Integer> keys = new ArrayList<>();
        List<Node> kids = new ArrayList<>();
        boolean leaf() { return kids.isEmpty(); }
        int size() { return keys.size(); }
        Node first() { return kids.get(0); }
        Node last() { return kids.get(kids.size() - 1); }
    }

    // Joins kids[i], keys[i] and kids[i + 1] of x into one node.
    static void merge(Node x, int i) {
        Node a = x.kids.get(i), b = x.kids.remove(i + 1);
        a.keys.add(x.keys.remove(i));
        a.keys.addAll(b.keys);
        a.kids.addAll(b.kids);
    }

    // kids[i] gets a key from x, which takes one from kids[i - 1].
    static void fromLeft(Node x, int i) {
        Node a = x.kids.get(i - 1), b = x.kids.get(i);
        int up = a.keys.remove(a.size() - 1);
        b.keys.add(0, x.keys.set(i - 1, up));
        if (!a.leaf()) b.kids.add(0, a.kids.remove(a.kids.size() - 1));
    }

    // kids[i] gets a key from x, which takes one from kids[i + 1].
    static void fromRight(Node x, int i) {
        Node a = x.kids.get(i), b = x.kids.get(i + 1);
        int up = b.keys.remove(0);
        a.keys.add(x.keys.set(i, up));
        if (!b.leaf()) a.kids.add(b.kids.remove(0));
    }

    // The key has to be below x or in it. Unless x is the root, it
    // has at least t keys, one more than it needs.
    static void removeFrom(Node x, int t, int key) {
        int i = 0;                                       //@look
        while (i < x.size() && x.keys.get(i) < key) i++; //@look
        boolean here = i < x.size() && x.keys.get(i) == key; //@look

        if (here && x.leaf()) {
            x.keys.remove(i);                            //@leaf
        } else if (here && x.kids.get(i).size() >= t) {
            Node y = x.kids.get(i);                      //@before
            while (!y.leaf()) y = y.last();              //@before
            x.keys.set(i, y.keys.get(y.size() - 1));     //@before
            removeFrom(x.kids.get(i), t, x.keys.get(i));
        } else if (here && x.kids.get(i + 1).size() >= t) {
            Node y = x.kids.get(i + 1);                  //@after
            while (!y.leaf()) y = y.first();             //@after
            x.keys.set(i, y.keys.get(0));                //@after
            removeFrom(x.kids.get(i + 1), t, x.keys.get(i));
        } else if (here) {
            merge(x, i);                                 //@join
            removeFrom(x.kids.get(i), t, key);
        } else {
            if (x.kids.get(i).size() < t) {
                if (i > 0 && x.kids.get(i - 1).size() >= t) {
                    fromLeft(x, i);                      //@left
                } else if (i < x.size()
                        && x.kids.get(i + 1).size() >= t) {
                    fromRight(x, i);                     //@right
                } else {
                    if (i == x.size()) i--;              //@merge
                    merge(x, i);                         //@merge
                }
            }
            removeFrom(x.kids.get(i), t, key);           //@down
        }
    }

    // Returns the root, which may be a different one.
    static Node removeKey(Node root, int t, int key) {
        removeFrom(root, t, key);
        if (root.size() > 0 || root.leaf()) return root; //@done
        return root.first();                             //@shrink
    }
}

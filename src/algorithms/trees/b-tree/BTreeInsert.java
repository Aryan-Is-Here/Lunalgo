import java.util.ArrayList;
import java.util.List;

class BTreeInsert {
    // A node has at most 2t - 1 keys and, unless it is the root, at
    // least t - 1. A leaf has no kids. Otherwise kids.get(i) holds
    // the keys that belong before keys.get(i).
    static class Node {
        List<Integer> keys = new ArrayList<>();
        List<Node> kids = new ArrayList<>();
        boolean leaf() { return kids.isEmpty(); }
        int size() { return keys.size(); }
    }

    // Splits the full node kids[i] of p. Its middle key moves up.
    static void split(Node p, int i, int t) {
        Node left = p.kids.get(i), right = new Node();
        List<Integer> upper = left.keys.subList(t, left.size());
        right.keys.addAll(upper);
        upper.clear();
        if (!left.leaf()) {
            List<Node> last = left.kids.subList(t, left.kids.size());
            right.kids.addAll(last);
            last.clear();
        }
        p.keys.add(i, left.keys.remove(t - 1));
        p.kids.add(i + 1, right);
    }

    static int position(Node x, int key) {  // first key not below it
        int i = 0;
        while (i < x.size() && x.keys.get(i) < key) i++;
        return i;
    }

    // Returns the root, which may be a new one.
    static Node insert(Node root, int t, int key) {
        if (root.size() == 2 * t - 1) {               //@grow
            Node top = new Node();                    //@grow
            top.kids.add(root);                       //@grow
            root = top;                               //@grow
            split(root, 0, t);                        //@grow
        }
        Node x = root;
        while (!x.leaf()) {
            int i = position(x, key);                 //@choose
            if (x.kids.get(i).size() == 2 * t - 1) {  //@split
                split(x, i, t);                       //@split
                if (key > x.keys.get(i)) i++;         //@split
            }
            x = x.kids.get(i);                        //@down
        }
        x.keys.add(position(x, key), key);            //@place
        return root;
    }
}

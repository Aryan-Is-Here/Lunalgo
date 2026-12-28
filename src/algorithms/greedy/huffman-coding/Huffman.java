import java.util.Map;
import java.util.PriorityQueue;
import java.util.TreeMap;

record Node(char symbol, int count, Node left, Node right) {}

class Huffman {
    static void assign(Node node, String code,
                       Map<Character, String> codes) {
        if (node.left() == null) {
            codes.put(node.symbol(), code);          //@leaf
            return;
        }
        assign(node.left(), code + "0", codes);
        assign(node.right(), code + "1", codes);
    }

    static Map<Character, String> huffman(
            Map<Character, Integer> counts) {
        PriorityQueue<Node> heap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a.count(), b.count()));
        counts.forEach((symbol, count) ->                    //@fill
            heap.add(new Node(symbol, count, null, null)));  //@fill

        while (heap.size() > 1) {
            Node a = heap.poll();                    //@first
            Node b = heap.poll();                    //@second
            heap.add(new Node('\0', a.count() + b.count(), a, b));  //@join
        }

        Map<Character, String> codes = new TreeMap<>();
        assign(heap.poll(), "", codes);              //@assign
        return codes;                                //@done
    }
}

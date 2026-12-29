import java.util.*;

class SubsetSum {
    // sum: what is picked so far. rest: everything not decided yet.
    static void search(int[] a, int target, int i, int sum, int rest,
                       Deque<Integer> picked,
                       List<List<Integer>> found) {
        if (sum == target) {                                //@found
            found.add(new ArrayList<>(picked));             //@found
            return;                                         //@found
        }
        if (sum > target) return;                           //@over
        if (sum + rest < target) return;                    //@under

        rest -= a[i];
        picked.addLast(a[i]);                               //@take
        search(a, target, i + 1, sum + a[i], rest,          //@take
               picked, found);                              //@take
        picked.removeLast();                                //@skip
        search(a, target, i + 1, sum, rest, picked, found); //@skip
    }

    // All numbers have to be positive.
    static List<List<Integer>> subsets(int[] a, int target) {
        List<List<Integer>> found = new ArrayList<>();
        int rest = Arrays.stream(a).sum();
        search(a, target, 0, 0, rest, new ArrayDeque<>(), found); //@start
        return found;                                       //@done
    }
}

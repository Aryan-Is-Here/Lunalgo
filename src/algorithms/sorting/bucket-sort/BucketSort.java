import java.util.ArrayList;
import java.util.List;

class BucketSort {
    static void insertionSort(List<Integer> b) {
        for (int i = 1; i < b.size(); i++) {
            int key = b.get(i), j = i;              //@key
            while (j > 0 && b.get(j - 1) > key) {   //@compare
                b.set(j, b.get(j - 1));             //@shift
                j--;                                //@shift
            }
            b.set(j, key);                          //@drop
        }
    }

    // Values are from 0 to 99.
    static void bucketSort(int[] a) {
        int n = a.length;
        List<List<Integer>> bucket = new ArrayList<>();             //@make
        for (int i = 0; i < n; i++) bucket.add(new ArrayList<>());  //@make
        for (int x : a)
            bucket.get(x * n / 100).add(x);         //@scatter

        int k = 0;
        for (List<Integer> b : bucket) {
            insertionSort(b);                       //@sort
            for (int x : b) a[k++] = x;             //@gather
        }
    }                                               //@done
}

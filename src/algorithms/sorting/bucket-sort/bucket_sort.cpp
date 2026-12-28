#include <vector>
using namespace std;

void insertionSort(vector<int>& b) {
    for (int i = 1; i < (int)b.size(); i++) {
        int key = b[i], j = i;               //@key
        while (j > 0 && b[j - 1] > key) {    //@compare
            b[j] = b[j - 1];                 //@shift
            j--;                             //@shift
        }
        b[j] = key;                          //@drop
    }
}

// Values are from 0 to 99.
void bucketSort(vector<int>& a) {
    int n = a.size();
    vector<vector<int>> bucket(n);           //@make
    for (int x : a)
        bucket[x * n / 100].push_back(x);    //@scatter

    int k = 0;
    for (vector<int>& b : bucket) {
        insertionSort(b);                    //@sort
        for (int x : b) a[k++] = x;          //@gather
    }
}                                            //@done

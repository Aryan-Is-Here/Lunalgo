#include <vector>
using namespace std;

// k is the largest value in a.
void countingSort(vector<int>& a, int k) {   //@call
    int n = a.size();
    vector<int> count(k + 1, 0);             //@clear
    for (int x : a)
        count[x]++;                          //@count
    for (int v = 1; v <= k; v++)
        count[v] += count[v - 1];            //@add

    vector<int> b(n);
    for (int i = n - 1; i >= 0; i--)
        b[--count[a[i]]] = a[i];             //@place
    a = b;                                   //@copy
}                                            //@done

#include <vector>
using namespace std;

void merge(vector<int>& a, int lo, int mid, int hi) {
    vector<int> left(a.begin() + lo, a.begin() + mid + 1);       //@copy
    vector<int> right(a.begin() + mid + 1, a.begin() + hi + 1);  //@copy
    int n1 = left.size(), n2 = right.size();
    int i = 0, j = 0, k = lo;

    while (i < n1 && j < n2) {
        if (left[i] <= right[j])      //@compare
            a[k++] = left[i++];       //@takeLeft
        else
            a[k++] = right[j++];      //@takeRight
    }
    while (i < n1) a[k++] = left[i++];   //@restLeft
    while (j < n2) a[k++] = right[j++];  //@restRight
}

void mergeSort(vector<int>& a, int lo, int hi) {  //@call
    if (lo >= hi) return;             //@base
    int mid = lo + (hi - lo) / 2;     //@split
    mergeSort(a, lo, mid);            //@goLeft
    mergeSort(a, mid + 1, hi);        //@goRight
    merge(a, lo, mid, hi);
}                                     //@done

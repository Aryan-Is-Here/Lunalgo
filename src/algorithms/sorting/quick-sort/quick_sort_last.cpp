#include <utility>
#include <vector>
using namespace std;

int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];                //@pick
    int i = lo - 1;                   //@pick
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot)            //@compare
            swap(a[++i], a[j]);       //@swap
    }
    swap(a[i + 1], a[hi]);            //@place
    return i + 1;                     //@place
}

void quickSort(vector<int>& a, int lo, int hi) {  //@call
    if (lo >= hi) return;             //@base
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);          //@goLeft
    quickSort(a, p + 1, hi);          //@goRight
}                                     //@done

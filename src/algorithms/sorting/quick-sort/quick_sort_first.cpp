#include <utility>
#include <vector>
using namespace std;

int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[lo];                //@pick
    int i = lo;                       //@pick
    for (int j = lo + 1; j <= hi; j++) {
        if (a[j] < pivot)             //@compare
            swap(a[++i], a[j]);       //@swap
    }
    swap(a[lo], a[i]);                //@place
    return i;                         //@place
}

void quickSort(vector<int>& a, int lo, int hi) {  //@call
    if (lo >= hi) return;             //@base
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);          //@goLeft
    quickSort(a, p + 1, hi);          //@goRight
}                                     //@done

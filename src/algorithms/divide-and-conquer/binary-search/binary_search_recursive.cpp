#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int lo, int hi,  //@call
                 int target) {            //@call
    if (lo > hi) return -1;               //@empty
    int mid = lo + (hi - lo) / 2;         //@middle
    if (a[mid] == target) return mid;     //@found
    if (a[mid] < target)                  //@compare
        return binarySearch(a, mid + 1, hi, target);  //@goRight
    return binarySearch(a, lo, mid - 1, target);      //@goLeft
}

int binarySearch(const int a[], int n, int target) {  //@call
    int lo = 0, hi = n - 1;                   //@call
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;         //@middle
        if (a[mid] == target) return mid;     //@found
        if (a[mid] < target) lo = mid + 1;    //@goRight
        else hi = mid - 1;                    //@goLeft
    }
    return -1;                                //@empty
}

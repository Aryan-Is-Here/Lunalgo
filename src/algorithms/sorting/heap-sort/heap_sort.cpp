#include <climits>
#include <vector>
using namespace std;

void max_heapify(vector<int>& a, int n, int i) {   //@enter
    int l = 2 * i + 1, r = 2 * i + 2;
    int largest = i;
    if (l < n && a[l] > a[largest]) largest = l;   //@left
    if (r < n && a[r] > a[largest]) largest = r;   //@right
    if (largest == i) return;                      //@stop
    swap(a[i], a[largest]);                        //@sink
    max_heapify(a, n, largest);                    //@follow
}

void build_heap(vector<int>& a) {
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--)           //@parent
        max_heapify(a, n, i);                      //@parent
}                                                  //@built

void heap_sort(vector<int>& a) {
    build_heap(a);                                 //@build
    for (int n = a.size() - 1; n > 0; n--) {
        swap(a[0], a[n]);                          //@retire
        max_heapify(a, n, 0);                      //@fixRoot
    }
}                                                  //@sorted

int extract_max(vector<int>& a) {
    int top = a[0];                                //@top
    a[0] = a.back();                               //@refill
    a.pop_back();                                  //@refill
    max_heapify(a, a.size(), 0);                   //@fixTop
    return top;                                    //@giveTop
}

void increase_key(vector<int>& a, int i, int key) {
    a[i] = key;                                    //@setKey
    while (i > 0 && a[(i - 1) / 2] < a[i]) {       //@above
        swap(a[i], a[(i - 1) / 2]);                //@rise
        i = (i - 1) / 2;                           //@rise
    }
}

void insert(vector<int>& a, int key) {
    a.push_back(INT_MIN);                          //@grow
    increase_key(a, a.size() - 1, key);            //@raise
}

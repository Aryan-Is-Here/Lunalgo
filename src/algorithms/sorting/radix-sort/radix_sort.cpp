#include <algorithm>
#include <vector>
using namespace std;

// Counting sort by one digit: exp is 1, 10, 100...
void sortByDigit(vector<int>& a, int exp) {
    int n = a.size();
    vector<int> count(10, 0), b(n);          //@clear
    for (int x : a)
        count[x / exp % 10]++;               //@count
    for (int d = 1; d < 10; d++)
        count[d] += count[d - 1];            //@add
    for (int i = n - 1; i >= 0; i--)
        b[--count[a[i] / exp % 10]] = a[i];  //@place
    a = b;                                   //@copy
}

void radixSort(vector<int>& a) {
    int largest = *max_element(a.begin(), a.end());  //@largest
    for (int exp = 1; largest / exp > 0; exp *= 10)  //@digit
        sortByDigit(a, exp);                 //@digit
}                                            //@done

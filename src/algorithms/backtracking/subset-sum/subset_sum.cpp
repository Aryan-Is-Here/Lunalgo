#include <numeric>
#include <vector>
using namespace std;
using List = vector<int>;

// sum: what is picked so far. rest: everything not decided yet.
void search(const List& a, int target, int i, int sum, int rest,
            List& picked, vector<List>& found) {
    if (sum == target) {                                 //@found
        found.push_back(picked);                         //@found
        return;                                          //@found
    }
    if (sum > target) return;                            //@over
    if (sum + rest < target) return;                     //@under

    rest -= a[i];
    picked.push_back(a[i]);                              //@take
    search(a, target, i + 1, sum + a[i], rest,           //@take
           picked, found);                               //@take
    picked.pop_back();                                   //@skip
    search(a, target, i + 1, sum, rest, picked, found);  //@skip
}

// All numbers have to be positive.
vector<List> subsets(const List& a, int target) {
    vector<List> found;
    List picked;
    int rest = accumulate(a.begin(), a.end(), 0);
    search(a, target, 0, 0, rest, picked, found);        //@start
    return found;                                        //@done
}

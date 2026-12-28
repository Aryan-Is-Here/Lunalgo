#include <algorithm>
#include <vector>
using namespace std;

struct Activity { int start, finish; };

vector<Activity> selectActivities(vector<Activity> a) {
    sort(a.begin(), a.end(), [](Activity x, Activity y) {  //@sort
        return x.finish < y.finish;                        //@sort
    });                                                    //@sort

    vector<Activity> chosen;
    int last = 0;  // when the room is free again
    for (Activity x : a) {
        if (x.start >= last) {       //@check
            chosen.push_back(x);     //@take
            last = x.finish;         //@take
        }
    }
    return chosen;                   //@done
}

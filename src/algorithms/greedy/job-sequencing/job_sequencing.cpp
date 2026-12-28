#include <algorithm>
#include <vector>
using namespace std;

struct Job { int id, profit, deadline; };

// Returns the job done in each slot, or -1. Slot 0 is not used.
vector<int> jobSequencing(vector<Job> jobs) {
    sort(jobs.begin(), jobs.end(), [](Job a, Job b) {  //@sort
        return a.profit > b.profit;                    //@sort
    });                                                //@sort

    int n = jobs.size();
    vector<int> slot(n + 1, -1);                 //@slots
    for (Job job : jobs) {                       //@job
        for (int t = min(n, job.deadline); t > 0; t--) {
            if (slot[t] == -1) {                 //@look
                slot[t] = job.id;                //@place
                break;                           //@place
            }
        }
    }
    return slot;                                 //@done
}

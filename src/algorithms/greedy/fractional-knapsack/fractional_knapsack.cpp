#include <algorithm>
#include <vector>
using namespace std;

struct Item { double value, weight; };

double fractionalKnapsack(vector<Item> items, double room) {
    sort(items.begin(), items.end(), [](Item a, Item b) {  //@sort
        return a.value / a.weight > b.value / b.weight;    //@sort
    });                                                    //@sort

    double total = 0;
    for (Item x : items) {
        if (room == 0) break;                //@full
        double take = min(x.weight, room);   //@take
        total += x.value * take / x.weight;  //@add
        room -= take;                        //@add
    }
    return total;                            //@done
}

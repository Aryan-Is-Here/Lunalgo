#include <stdlib.h>

typedef struct { double value, weight; } Item;

int byValuePerKilo(const void *a, const void *b) {
    const Item *x = a, *y = b;
    double p = x->value / x->weight, q = y->value / y->weight;
    return (p < q) - (p > q);
}

double fractionalKnapsack(Item items[], int n, double room) {
    qsort(items, n, sizeof(Item), byValuePerKilo);  //@sort

    double total = 0;
    for (int i = 0; i < n; i++) {
        Item x = items[i];
        if (room == 0) break;                            //@full
        double take = x.weight < room ? x.weight : room; //@take
        total += x.value * take / x.weight;              //@add
        room -= take;                                    //@add
    }
    return total;                                        //@done
}

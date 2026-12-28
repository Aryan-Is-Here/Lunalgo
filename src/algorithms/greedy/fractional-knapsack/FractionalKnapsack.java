import java.util.ArrayList;
import java.util.List;

record Item(double value, double weight) {
    double perKilo() { return value / weight; }
}

class FractionalKnapsack {
    static double fractionalKnapsack(List<Item> all, double room) {
        List<Item> items = new ArrayList<>(all);                          //@sort
        items.sort((a, b) -> Double.compare(b.perKilo(), a.perKilo()));   //@sort

        double total = 0;
        for (Item x : items) {
            if (room == 0) break;                       //@full
            double take = Math.min(x.weight(), room);   //@take
            total += x.value() * take / x.weight();     //@add
            room -= take;                               //@add
        }
        return total;                                   //@done
    }
}

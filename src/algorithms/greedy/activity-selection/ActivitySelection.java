import java.util.ArrayList;
import java.util.List;

record Activity(int start, int finish) {}

class ActivitySelection {
    static List<Activity> selectActivities(List<Activity> a) {
        a = new ArrayList<>(a);                               //@sort
        a.sort((x, y) -> Integer.compare(x.finish(), y.finish()));  //@sort

        List<Activity> chosen = new ArrayList<>();
        int last = 0;  // when the room is free again
        for (Activity x : a) {
            if (x.start() >= last) {   //@check
                chosen.add(x);         //@take
                last = x.finish();     //@take
            }
        }
        return chosen;                 //@done
    }
}

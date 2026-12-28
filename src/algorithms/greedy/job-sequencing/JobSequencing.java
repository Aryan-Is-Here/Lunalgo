import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

record Job(int id, int profit, int deadline) {}

class JobSequencing {
    // Returns the job done in each slot, or -1. Slot 0 is not used.
    static int[] jobSequencing(List<Job> all) {
        List<Job> jobs = new ArrayList<>(all);                          //@sort
        jobs.sort((a, b) -> Integer.compare(b.profit(), a.profit()));   //@sort

        int n = jobs.size();
        int[] slot = new int[n + 1];                 //@slots
        Arrays.fill(slot, -1);                       //@slots
        for (Job job : jobs) {                       //@job
            for (int t = Math.min(n, job.deadline()); t > 0; t--) {
                if (slot[t] == -1) {                 //@look
                    slot[t] = job.id();              //@place
                    break;                           //@place
                }
            }
        }
        return slot;                                 //@done
    }
}

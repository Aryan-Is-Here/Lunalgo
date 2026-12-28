import type { Harness } from '../compile'

// Each program reads one array per line and prints it sorted.
export const mergeSortHarness: Harness = {
  folder: 'src/algorithms/sorting/merge-sort',
  cpp: `
#include "merge_sort.cpp"
#include <iostream>
#include <sstream>
int main() {
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        vector<int> a;
        for (int x; in >> x;) a.push_back(x);
        mergeSort(a, 0, (int)a.size() - 1);
        for (size_t i = 0; i < a.size(); i++) cout << (i ? " " : "") << a[i];
        cout << "\\n";
    }
}`,
  c: `
#include "merge_sort.c"
#include <stdio.h>
int main(void) {
    char line[4096];
    while (fgets(line, sizeof line, stdin)) {
        int a[64], n = 0;
        for (char *t = strtok(line, " \\r\\n"); t; t = strtok(NULL, " \\r\\n")) a[n++] = atoi(t);
        mergeSort(a, 0, n - 1);
        for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", a[i]);
        printf("\\n");
    }
}`,
  java: {
    source: 'MergeSort.java',
    main: `
import java.util.*;
class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            int[] a = Arrays.stream(in.nextLine().trim().split(" ")).mapToInt(Integer::parseInt).toArray();
            MergeSort.mergeSort(a, 0, a.length - 1);
            StringJoiner out = new StringJoiner(" ");
            for (int x : a) out.add("" + x);
            System.out.println(out);
        }
    }
}`,
  },
}

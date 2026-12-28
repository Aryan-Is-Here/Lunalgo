#include <algorithm>
#include <string>
#include <vector>
using namespace std;

string lcs(string a, string b) {
    int m = a.size(), n = b.size();
    // length[i][j]: the answer for the first i and j characters
    vector<vector<int>> length(m + 1, vector<int>(n + 1));  //@base

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1])
                length[i][j] = length[i - 1][j - 1] + 1;    //@match
            else
                length[i][j] = max(length[i - 1][j],        //@differ
                                   length[i][j - 1]);       //@differ
        }
    }

    string shared;
    int i = m, j = n;
    while (i > 0 && j > 0) {
        if (a[i - 1] == b[j - 1]) {
            shared += a[i - 1];                             //@keep
            i--, j--;                                       //@keep
        } else if (length[i - 1][j] >= length[i][j - 1]) {
            i--;                                            //@up
        } else {
            j--;                                            //@left
        }
    }
    reverse(shared.begin(), shared.end());                  //@done
    return shared;                                          //@done
}

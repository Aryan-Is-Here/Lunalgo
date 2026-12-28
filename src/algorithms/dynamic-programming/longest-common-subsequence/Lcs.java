class Lcs {
    static String lcs(String a, String b) {
        int m = a.length(), n = b.length();
        // length[i][j]: the answer for the first i and j characters
        int[][] length = new int[m + 1][n + 1];              //@base

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1))
                    length[i][j] = length[i - 1][j - 1] + 1;  //@match
                else
                    length[i][j] = Math.max(length[i - 1][j],  //@differ
                                            length[i][j - 1]); //@differ
            }
        }

        StringBuilder shared = new StringBuilder();
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) {
                shared.append(a.charAt(i - 1));              //@keep
                i--;                                         //@keep
                j--;                                         //@keep
            } else if (length[i - 1][j] >= length[i][j - 1]) {
                i--;                                         //@up
            } else {
                j--;                                         //@left
            }
        }
        return shared.reverse().toString();                  //@done
    }
}

import { execFile, spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { languages, type Language } from '../src/engine/types'

/**
 * How to run one algorithm's code samples. Each case is a line of whole numbers.
 * The bodies see it as `v` (in C also its length, `size`) and add their answer to
 * `out`: with push_back in C++, add in Java, and `out[m++] = x` in C.
 */
export type Sample = {
  name: string
  folder: string
  files: Record<Language, string>
  body: Record<Language, string>
  cases: number[][]
  expected: number[][]
}

const programs: Record<Language, (file: string, body: string) => string> = {
  cpp: (file, body) => `
#include "${file}"
#include <iostream>
#include <sstream>
#include <vector>
using namespace std;
int main() {
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        vector<int> v, out;
        for (int x; in >> x;) v.push_back(x);
        ${body}
        for (int x : out) cout << x << " ";
        cout << "\\n";
    }
}`,
  c: (file, body) => `
#include "${file}"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int main(void) {
    char line[4096];
    while (fgets(line, sizeof line, stdin)) {
        int v[128], out[128], size = 0, m = 0;
        for (char *t = strtok(line, " \\r\\n"); t; t = strtok(NULL, " \\r\\n")) v[size++] = atoi(t);
        ${body}
        for (int i = 0; i < m; i++) printf("%d ", out[i]);
        printf("\\n");
    }
}`,
  java: (_, body) => `
import java.util.*;
class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            int[] v = Arrays.stream(in.nextLine().trim().split(" ")).mapToInt(Integer::parseInt).toArray();
            List<Integer> out = new ArrayList<>();
            ${body}
            StringBuilder text = new StringBuilder();
            for (int x : out) text.append(x).append(" ");
            System.out.println(text);
        }
    }
}`,
}

const compilers: Record<Language, string> = { cpp: 'g++', c: 'gcc', java: 'javac' }

/** Locally a missing compiler skips the check. On CI it has to be there. */
const found = new Map(languages.map((language) => [language, Boolean(process.env.CI) || spawnSync(compilers[language], ['--version']).status === 0]))

const run = (command: string, args: string[], stdin = '') =>
  new Promise<string>((done, fail) => {
    const child = execFile(command, args, { timeout: 60_000 }, (error, stdout, stderr) =>
      error ? fail(new Error(`${command} failed: ${stderr || error.message}`)) : done(stdout))
    child.stdin!.end(stdin)
  })

/** Compiles a sample with its test program, feeds it `stdin` and returns what it prints. */
async function runSample({ folder, files, body }: Sample, language: Language, stdin: string) {
  const out = await mkdtemp(join(tmpdir(), 'lunalgo-'))
  const source = resolve(folder)
  const text = programs[language](files[language], body[language])
  try {
    if (language === 'java') {
      const main = join(out, 'Main.java')
      await writeFile(main, text)
      await run('javac', ['-d', out, join(source, files.java), main])
      return await run('java', ['-XX:TieredStopAtLevel=1', '-cp', out, 'Main'], stdin)
    }
    const main = join(out, `main.${language}`)
    const program = join(out, 'main.exe')
    await writeFile(main, text)
    const standard = language === 'cpp' ? '-std=c++17' : '-std=c11'
    await run(compilers[language], [standard, '-Wall', '-Werror', '-I', source, main, '-o', program])
    return await run(program, [], stdin)
  } finally {
    await rm(out, { recursive: true, force: true })
  }
}

/** The code shown on the page is compiled, run, and compared with the visualizer. */
export function checkSamples(samples: Sample[]) {
  describe.concurrent.each(samples)('$name samples', (sample) => {
    for (const language of languages) {
      test.skipIf(!found.get(language))(language, { timeout: 90_000 }, async () => {
        const printed = await runSample(sample, language, sample.cases.map((line) => line.join(' ')).join('\n') + '\n')
        const answers = printed.replace(/\r/g, '').split('\n').slice(0, -1).map((line) => line.trim().split(' ').filter(Boolean).map(Number))
        expect(answers).toEqual(sample.expected)
      })
    }
  })
}

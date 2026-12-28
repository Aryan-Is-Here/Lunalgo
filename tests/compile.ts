import { execFile, spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { Language } from '../src/engine/types'

export type Harness = {
  folder: string
  cpp: string
  c: string
  java: { source: string; main: string }
}

export const compilers: Record<Language, string> = { cpp: 'g++', c: 'gcc', java: 'javac' }

/** Locally a missing compiler skips the check. On CI it has to be there. */
export const available = (language: Language) =>
  Boolean(process.env.CI) || spawnSync(compilers[language], ['--version']).status === 0

const run = (command: string, args: string[], stdin = '') =>
  new Promise<string>((done, fail) => {
    const child = execFile(command, args, { timeout: 60_000 }, (error, stdout, stderr) =>
      error ? fail(new Error(`${command} failed: ${stderr || error.message}`)) : done(stdout))
    child.stdin!.end(stdin)
  })

/** Compiles a code sample with its test program, feeds it `stdin` and returns what it prints. */
export async function runSample(harness: Harness, language: Language, stdin: string) {
  const out = await mkdtemp(join(tmpdir(), 'lunalgo-'))
  const folder = resolve(harness.folder)
  try {
    if (language === 'java') {
      const main = join(out, 'Main.java')
      await writeFile(main, harness.java.main)
      await run('javac', ['-d', out, join(folder, harness.java.source), main])
      return await run('java', ['-XX:TieredStopAtLevel=1', '-cp', out, 'Main'], stdin)
    }
    const main = join(out, `main.${language}`)
    const program = join(out, 'main.exe')
    await writeFile(main, harness[language])
    const standard = language === 'cpp' ? '-std=c++17' : '-std=c11'
    await run(compilers[language], [standard, '-Wall', '-Werror', '-I', folder, main, '-o', program])
    return await run(program, [], stdin)
  } finally {
    await rm(out, { recursive: true, force: true })
  }
}

// Publish only the production files in a temporary checkout. A normal push
// refuses concurrent releases rather than overwriting the remote branch.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const revision = git('rev-parse', 'HEAD')
if (git('status', '--porcelain')) throw Error('发布前请先提交本地改动')
git('fetch', 'origin', 'main', 'gh-pages')
if (revision !== git('rev-parse', 'origin/main')) throw Error('仅发布已推送的 main 最新提交')
const path = mkdtempSync(join(tmpdir(), 'shixu-'))
try {
  git('worktree', 'add', '--detach', path, 'origin/gh-pages')
  for (const name of ['index.html', 'style.css', 'app.js', '.nojekyll'])
    copyFileSync(join('docs', name), join(path, name))
  git('-C', path, 'rm', '--ignore-unmatch', 'model.js')
  git('-C', path, 'add', '-A')
  if (git('-C', path, 'status', '--porcelain')) {
    git('-C', path, 'commit', '-m', 'Publish ' + revision)
    git('-C', path, 'push', 'origin', 'HEAD:gh-pages')
  } else console.log('已是最新版本')
} finally {
  try {
    git('worktree', 'remove', '--force', path)
  } finally {
    rmSync(path, { recursive: true, force: true })
  }
}

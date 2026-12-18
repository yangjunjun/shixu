import { context } from 'esbuild'
import { copyFile, mkdir, writeFile, watch } from 'node:fs/promises'
await mkdir('docs', { recursive: true })
const copyShell = () => copyFile('src/index.html', 'docs/index.html')
await copyShell()
await writeFile('docs/.nojekyll', '\n')
const builder = await context({
  entryPoints: ['src/app.js', 'src/style.css'],
  bundle: true,
  outdir: 'docs',
  target: 'es2022',
  logLevel: 'info',
})
if (process.argv.includes('--serve')) {
  await builder.watch()
  const { port } = await builder.serve({ host: '127.0.0.1', port: 8080, servedir: 'docs' })
  console.log('http://127.0.0.1:' + port)
  for await (const change of watch('src')) if (change.filename === 'index.html') await copyShell()
} else {
  try {
    await builder.rebuild()
  } finally {
    await builder.dispose()
  }
}

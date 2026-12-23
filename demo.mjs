import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const root = fileURLToPath(new URL('.', import.meta.url))
const web = join(root, 'frontend', 'web')
const sql = process.argv.includes('--sqlserver')
const connection = sql ? process.env.ConnectionStrings__DefaultConnection
  : 'Data Source="' + join(root, 'demo.db') + '";Foreign Keys=True'
if (!connection) throw Error('Set ConnectionStrings__DefaultConnection to a fresh SQL Server database.')
const env = { ...process.env }
delete env.ConnectionStrings__DefaultConnection
delete env.Jwt__Key
const frontend = { ...env, VITE_API_BASE: 'http://localhost:5240/api',
  VITE_API_BASE_PROJECTS: 'http://localhost:5241/api' }
const backend = { ...env, ASPNETCORE_ENVIRONMENT: 'Development', DOTNET_ENVIRONMENT: 'Development',
  ConnectionStrings__DefaultConnection: connection, DemoSqlite: sql ? '0' : '1',
  Jwt__Key: randomBytes(48).toString('hex') }

function build(cmd, args, cwd, environment, shell = false) {
  const result = spawnSync(cmd, args, { cwd, env: environment, stdio: 'inherit', shell })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(cmd + ' failed. See output above.')
}
build('dotnet', ['build','backend/Solution1.sln','-c','Release','-m:1'], root, env)
build('npm', ['ci','--no-audit','--no-fund'], web, frontend, process.platform === 'win32')
build(process.execPath, ['node_modules/typescript/bin/tsc','--noEmit'], web, frontend)
const vite = 'node_modules/vite/bin/vite.js'
build(process.execPath, [vite,'build'], web, frontend)

const children = new Set()
let stopping = false
function stop(code) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  for (const child of children) child.kill()
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
function start(cmd, args, cwd, environment) {
  const child = spawn(cmd, args, {cwd, env: environment, stdio: 'inherit'})
  children.add(child)
  child.on('error', err => { console.error(err.message); stop(1) })
  child.on('exit', () => { children.delete(child); stop(1) })
}
try {
  for (const [service, port] of [['AuthService',5240], ['ProjectService',5241]]) {
    const url = 'http://localhost:' + port
    start('dotnet', ['bin/Release/net10.0/' + service + '.dll','--urls',url],
      join(root,'backend',service), backend)
    const deadline = Date.now() + 90000
    while (!stopping) {
      const response = await fetch(url + '/swagger/index.html', {signal: AbortSignal.timeout(2000)}).catch(() => null)
      if (response?.ok) break
      if (Date.now() > deadline) throw Error(service + ' startup timed out.')
      await sleep(300)
    }
    if (stopping) break
  }
  if (!stopping) start(process.execPath, [vite,'--port','5173','--strictPort'], web, frontend)
} catch (err) {
  console.error(err.message)
  stop(1)
}

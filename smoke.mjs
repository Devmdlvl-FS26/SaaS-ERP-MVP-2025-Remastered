import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

async function request(path, {data, token, expected = 200} = {}) {
  const port = path.startsWith('projects') ? 5241 : 5240
  const response = await fetch('http://localhost:' + port + '/api/' + path, {
    method: data ? 'POST' : 'GET',
    headers: {'Content-Type':'application/json', ...(token ? {Authorization:'Bearer ' + token} : {})},
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(20000)
  })
  assert.equal(response.status, expected, path + ' returned HTTP ' + response.status)
  if (response.ok) return response.json()
}

async function setup(name) {
  const org = await request('onboarding/new-organization', {expected:201, data:{
    organizationName: name + randomBytes(5).toString('hex'),
    owner:{firstName:'Owner',lastName:'Demo'}, admin:{firstName:'Admin',lastName:'Demo'},
    termsAccepted:true
  }})
  const email = org.ownerEmail
  const password = org.message.split('\n')[0].split(' / ')[1]
  const login = await request('auth/login', {data:{email,password}})
  const newPassword = randomBytes(20).toString('hex') + 'Az1!'
  await request('auth/change-password', {token:login.token, data:{currentPassword:password,newPassword}})
  const {token} = await request('auth/login', {data:{email,password:newPassword}})
  await request('auth/me', {token})
  const {projectId} = await request('projects', {token,data:{name}})
  assert.ok(projectId)
  return {token, projectId}
}
const north = await setup('North')
const south = await setup('South')
for (const [own, other] of [[north,south],[south,north]]) {
  const {token,projectId} = own
  const list = await request('projects', {token})
  assert.deepEqual(list.map(p => p.projectId), [projectId])
  await request('projects/' + projectId, {token})
  await request('projects/' + other.projectId, {token,expected:404})
}
console.log('PASS: both owners see their own project and receive 404 for the other project.')

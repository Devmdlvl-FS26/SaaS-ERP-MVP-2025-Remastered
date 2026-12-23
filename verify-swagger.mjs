import assert from 'node:assert/strict'

for (const port of [5240, 5241]) {
  const response = await fetch(`http://localhost:${port}/swagger/v1/swagger.json`)
  assert.equal(response.status, 200)
  const doc = await response.json()
  const scheme = doc.components?.securitySchemes?.Bearer
  assert.equal(scheme?.type, 'http')
  assert.equal(scheme?.scheme, 'bearer')
  const operation = (path, method) => {
    const key = Object.keys(doc.paths).find(p => p.toLowerCase() === path)
    assert.ok(key, path + ' missing')
    assert.ok(doc.paths[key][method], method + ' ' + path + ' missing')
    return doc.paths[key][method]
  }
  const secured = op => op.security?.some(requirement => Object.hasOwn(requirement, 'Bearer')) ?? false
  if (port === 5240) {
    assert.ok(secured(operation('/api/auth/change-password', 'post')))
    assert.ok(secured(operation('/api/auth/me', 'get')))
    assert.ok(!secured(operation('/api/auth/login', 'post')))
    assert.ok(!secured(operation('/api/onboarding/new-organization', 'post')))
  } else {
    assert.ok(secured(operation('/api/projects', 'get')))
    assert.ok(secured(operation('/api/projects', 'post')))
  }
  console.log(`PASS: port ${port} advertises HTTP Bearer authorization correctly.`)
}

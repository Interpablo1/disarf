const fs = require('fs')
const path = require('path')

const viewsDir = path.join(__dirname, '..', 'src', 'views')

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const importReactMatches = (content.match(/import\s+React/g) || []).length
  const defaultExportMatches = (content.match(/export\s+default/g) || []).length
  const problems = []
  if (importReactMatches > 1) problems.push(`Found ${importReactMatches} 'import React' lines`)
  if (defaultExportMatches > 1) problems.push(`Found ${defaultExportMatches} 'export default' lines`)
  return problems
}

function main() {
  if (!fs.existsSync(viewsDir)) {
    console.log('Views folder not found, skipping check.')
    process.exit(0)
  }
  const files = fs.readdirSync(viewsDir).filter(f => f.endsWith('.jsx') || f.endsWith('.js'))
  let failed = false
  files.forEach(f => {
    const full = path.join(viewsDir, f)
    const problems = checkFile(full)
    if (problems.length) {
      failed = true
      console.error(`Problems in ${f}:`)
      problems.forEach(p => console.error('  -', p))
    }
  })
  if (failed) {
    console.error('\nDuplicate-export/import check failed. Fix the reported files before running dev.')
    process.exit(1)
  }
  console.log('Views check passed: no duplicate imports/exports found.')
}

main()

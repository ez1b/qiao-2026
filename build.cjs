const fs = require('node:fs')
const path = require('node:path')
const {assemble} = require('./pack.js')
const read = (file,enc) => fs.readFileSync(path.join(__dirname,'src',file),enc)
assemble(file => read(file,'utf8'), file => read(file,'base64')).then(html => {
  const output = path.join(__dirname, 'index.html')
  fs.writeFileSync(output, html)
  console.log('已生成 ' + output)
}).catch(error => {console.error(error); process.exitCode = 1})

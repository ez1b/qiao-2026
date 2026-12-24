// 浏览器打包工具和 Node.js 命令共用这份配置。路径均相对于 src 目录。
const styles = [
  'main.css', 'finish.css', 'edition.css', 'review.css', 'studio/cover.css',
  'studio/wall.css', 'task-review/jobs.css', 'passage/style.css', 'highlights/style.css', 'wish/desk.css',
  'texture/studio.css'
]
const scripts = [
  'content.js', 'task-review/library.js', 'wall.js', 'app.js', 'emblem.js',
  'theatre.js', 'passage/player.js', 'wish/motion.js', 'motion.js',
  'texture/textures.js', 'texture/studio.js'
]
const pages = ['passage/layout.js', 'highlights/pages.js', 'wish/desk.js']
const sourceFiles = ['shell.html', 'chapters.js', 'tasks.json', 'images.json', ...styles, ...scripts, ...pages]
const mimeTypes = {webp:'image/webp', svg:'image/svg+xml', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', gif:'image/gif', avif:'image/avif'}
async function assemble(readText, readBase64) {
  const files = new Map()
  for (const name of sourceFiles) files.set(name, (await readText(name)).replace(/^\uFEFF/, ''))
  const read = name => files.get(name)
  const {tasks,loose} = JSON.parse(read('tasks.json'))
  const pics = Object.create(null)
  for (const [key,name] of Object.entries(JSON.parse(read('images.json')))) {
    const mime = mimeTypes[name.split('.').pop().toLowerCase()]
    if (!mime || !/^assets\/[\w.-]+$/.test(name)) throw Error('请检查图片路径 ' + name)
    pics[key] = 'data:' + mime + ';base64,' + await readBase64(name)
  }
  function insert(template, marker, value) {
    if (!template.includes(marker)) throw Error('模板中缺少 ' + marker)
    return template.replace(marker, () => value)
  }
  const chapters = insert(read('chapters.js'), '/*PASSAGE*/', pages.map(read).join('\n'))
  const app = insert(read('app.js'), '/*CHAPTERS*/', chapters)
  const code = scripts.map(name => name === 'app.js' ? app : read(name)).join('\n')
  const json = data => JSON.stringify(data).replace(/<\/script/gi, part => '<\\/' + part.slice(2))
  const data = 'const pics=' + json(pics) + ',tasks=' + json(tasks) + ',loose=' + json(loose) + ';'
  let html = insert(read('shell.html'), '/*STYLE*/', styles.map(read).join(''))
  html = insert(html, '/*DATA*/', data)
  return insert(html, '/*SCRIPT*/', code)
}
if (typeof module !== 'undefined' && module.exports) module.exports = {assemble,sourceFiles}

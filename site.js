'use strict'
const byId = id => document.getElementById(id)
const repo = 'https://github.com/woaillr-crypto/FeishuPartner-site'
const valid = version => typeof version === 'string' && /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version)
const names = version => ({ mac: `FeishuPartner-${version}-arm64.dmg`, win: `FeishuPartner-${version}-x64.exe` })
document.querySelectorAll('[data-path]').forEach(link => { link.href = `${repo}/${link.dataset.path}` })

async function showRelease() {
  try {
    const response = await fetch('./latest.json', { credentials: 'omit', cache: 'no-cache', redirect: 'error' })
    if (!response.ok) throw new Error('版本信息不可用')
    const data = await response.json()
    if (data.version === null) {
      byId('release').textContent = '首个安装包尚未发布。发布后可在这里下载。'
      return
    }
    if (!valid(data.version)) throw new Error('版本号无效')
    for (const [platform, file] of Object.entries(names(data.version))) {
      const url = `${repo}/releases/download/v${data.version}/${file}`
      if (data[platform === 'mac' ? 'downloadUrl' : 'downloadUrlWin'] === url) {
        byId(platform).href = url
        byId(platform).hidden = false
      }
    }
    byId('release').textContent = `FeishuPartner ${data.version}`
  } catch {
    byId('release').textContent = '暂时无法读取版本信息，请查看发行记录。'
  }
}
showRelease()

byId('try')?.addEventListener('click', () => {
  const sent = byId('stage').textContent === '建议回复'
  byId('stage').textContent = sent ? '已记录约定' : '建议回复'
  byId('reply').textContent = sent ? '今晚 20:00 前，发送海报终稿。' : '没问题，我今晚 8 点前发你终稿。'
  byId('try').textContent = sent ? '再试一次' : '模拟确认发送'
})

function updateManifest() {
  const version = byId('version').value.trim()
  const mac = byId('includeMac').checked
  const win = byId('includeWin').checked
  byId('publish').hidden = !valid(version) || !(mac || win)
  if (byId('publish').hidden) {
    byId('files').textContent = '请输入三段式版本号，并选择至少一个平台。'
    return
  }
  const files = names(version)
  const root = `${repo}/releases/download/v${version}`
  byId('files').textContent = [mac && files.mac, win && files.win].filter(Boolean).join(' · ')
  byId('create').href = `${repo}/releases/new?tag=v${version}&title=FeishuPartner%20${version}`
  byId('manifest').textContent = JSON.stringify({ version, downloadUrl: mac ? `${root}/${files.mac}` : undefined,
    downloadUrlWin: win ? `${root}/${files.win}` : undefined }, null, 2)
  byId('copy').textContent = '2. 复制版本配置'
}
document.querySelectorAll('input').forEach(input => input.addEventListener('input', updateManifest))
byId('copy')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(byId('manifest').textContent)
    byId('copy').textContent = '已复制'
  } catch {
    byId('copy').textContent = '请手动复制下方配置'
  }
})

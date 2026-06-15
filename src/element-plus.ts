import type { App } from 'vue'
import { ElAside, ElButton, ElContainer, ElHeader, ElIcon, ElMain, ElPopover, ElTag, ElTooltip } from 'element-plus'

import 'element-plus/es/components/base/style/css'
import 'element-plus/es/components/aside/style/css'
import 'element-plus/es/components/button/style/css'
import 'element-plus/es/components/container/style/css'
import 'element-plus/es/components/header/style/css'
import 'element-plus/es/components/icon/style/css'
import 'element-plus/es/components/main/style/css'
import 'element-plus/es/components/popover/style/css'
import 'element-plus/es/components/tag/style/css'
import 'element-plus/es/components/tooltip/style/css'

const components = [ElAside, ElButton, ElContainer, ElHeader, ElIcon, ElMain, ElPopover, ElTag, ElTooltip]

export function installElementPlus(app: App) {
  components.forEach((component) => {
    app.use(component)
  })
}

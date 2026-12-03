import { createApp } from 'vue'
import App from './App.vue'
// unocss
import 'uno.css'
// CSS common style sheet
import '@/styles/common.scss'
// element css
import 'element-plus/dist/index.css'
// element dark css
import 'element-plus/theme-chalk/dark/css-vars.css'
// custom element dark css
import '@/styles/element-dark.scss'
// custom element css
import '@/styles/element.scss'
// element plusï¼ˆæŒ‰éœ€å¯¼å…¥ï¼šå„ç»„ä»¶åœ¨ç”¨åˆ°å¤„æ˜¾å¼ importï¼›æ­¤å¤„ä»…å¼•å…¥ v-loading æŒ‡ä»¤æ‰€éœ€ï¼‰
import ElementPlus from 'element-plus'
// element icons
import * as Icons from '@element-plus/icons-vue'
// custom directives
import directives from '@/directives/index'
// vue Router
import router from '@/routers'
// vue i18n
import I18n from '@/locales/index'
// pinia store
import pinia from '@/stores'
// errorHandler
import errorHandler from '@/utils/errorHandler'

const app = createApp(App)

app.config.errorHandler = errorHandler

// register the element Icons component
// å›¾æ ‡å…¨å±€æ³¨å†Œä¿ç•™ï¼šIconSelect / SelectIcon ç­‰å›¾æ ‡é€‰æ‹©å™¨è‡ªèº«å·² `import *` è£…è½½å…¨éƒ¨å›¾æ ‡ï¼Œ
// å…¨å±€å¾ªçŽ¯ä¸ä¼šé¢å¤–å¢žåŠ ä½“ç§¯ï¼ˆæ—  tree-shaking æ”¶ç›Šï¼‰ï¼›è‹¥ç§»é™¤è¿™äº›é€‰æ‹©å™¨ï¼Œå¯æ”¹ä¸ºæŒ‰éœ€å¯¼å…¥ã€‚
Object.keys(Icons).forEach(key => {
  app.component(key, Icons[key as keyof typeof Icons])
})

// v-loading æŒ‡ä»¤åŽŸå…ˆç”± app.use(ElementPlus) å…¨å±€æ³¨å†Œï¼›æ”¹ä¸ºæŒ‰éœ€åŽåœ¨æ­¤å•ç‹¬æ³¨å†Œ

app.use(ElementPlus).use(directives).use(pinia).use(router).use(I18n).mount('#app')

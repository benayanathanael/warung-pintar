import { createApp } from 'vue'
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import '@fontsource-variable/plus-jakarta-sans'
import 'vue-sonner/style.css'
import './style.css'
import App from './App.vue'
import router from './router.js'
import { bahasa } from './lib/i18n.js'

document.documentElement.lang = bahasa.value
createApp(App).use(router).use(autoAnimatePlugin).mount('#app')
document.getElementById('boot-loading')?.remove()
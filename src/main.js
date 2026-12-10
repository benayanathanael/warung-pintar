import { createApp } from 'vue'
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import '@fontsource-variable/plus-jakarta-sans'
import 'vue-sonner/style.css'
import './style.css'
import App from './App.vue'
import router from './router.js'

createApp(App).use(router).use(autoAnimatePlugin).mount('#app')

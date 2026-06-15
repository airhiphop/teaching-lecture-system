import { createApp } from 'vue'
import App from './App.vue'
import { installElementPlus } from './element-plus'
import './styles/theme.css'

const app = createApp(App)

installElementPlus(app)

app.mount('#app')

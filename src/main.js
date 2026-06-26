import { createApp } from 'vue'
import App from './App.vue'
import './../public/stylesheets/styles.css'
import router from './../router/index.js';
import '@fortawesome/fontawesome-free/css/all.css';

/*
===============================================================================

	Main

===============================================================================
*/

const app = createApp(App)

app.use(router)

app.mount('#app')

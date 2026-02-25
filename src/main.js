/***
 * File name: main.js
 *
 * Program description:
 * This file initializes all files to the root component of the system
 * Most of the directories initialized in the src file are included to inform
 * Vue that these files are needed and be mounted in the main app file.
*/
import Vue from 'vue'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import session from './plugins/session'
import './utils/filters'
import store from './store'
import meta from './meta'
import users from '@/utils/webapi/users'
import VueSafeHTML from 'vue-safe-html'
Vue.config.productionTip = false
Vue.prototype.$metaData = meta
Vue.prototype.$users = users

Vue.use(VueSafeHTML, {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'u', 's',
    'li', 'ol', 'p', 'pre', 'ul', 'li', 'a', 'b', 'br', 'data',
    'em', 'i', 'small', 'span', 'strong', 'sub', 'sup', 'img'
  ]
})

new Vue({
  router,
  vuetify,
  store,
  session,
  render: (h) => h(App)
}).$mount('#app')

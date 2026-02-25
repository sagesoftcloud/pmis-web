/***
 * File name: vuetify.js
 *
 * Program description:
 * This plugin modifies the built-in configuration of the vuetify library to
 * override default colors, and icons of the system.
*/

import Vue from 'vue'
import Vuetify from 'vuetify/lib'
import 'material-design-icons-iconfont/dist/material-design-icons.css'

Vue.use(Vuetify)

export default new Vuetify({
  icons: {
    iconfont: 'md'
  },
  theme: {
    themes: {
      light: {
        primary: '#4C5F7A',
        secondary: '#A49382',
        error: '#C83B4C',
        'pshs-blue': '#4C5F7A',
        'pshs-sky-blue': '#B6D5E1',
        'pshs-dark-blue': '#456672',
        'pshs-green': '#469B4C'
      }
    }
  }
})

/***
 * File name: index.js
 *
 * Program description:
 * This file initializes all states to the Vuex store library
*/
import Vue from 'vue'
import Vuex from 'vuex'
import { systemMode, systemPrivileges } from 'session-plugin'
import { alert, dialog } from 'maroon-vue-components'
import customDialog from '@/store/customDialog'
import confirmationDialog from '@/store/confirmationDialog'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    systemMode,
    systemPrivileges,
    customDialog,
    confirmationDialog,
    alert,
    dialog
  }
})

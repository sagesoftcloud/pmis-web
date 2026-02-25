import { createLocalVue, mount } from '@vue/test-utils'
import Vuex from 'vuex'
import VueRouter from 'vue-router'
import Login from '../../components/Login.vue'
import Vuetify from 'vuetify/lib'
import { alert, dialog } from 'maroon-vue-components'

describe('Login.vue', () => {
  let localVue
  let vuetify
  let store
  let router
  let wrapper

  beforeEach(() => {
    localVue = createLocalVue()
    localVue.use(Vuex)
    localVue.use(VueRouter)

    vuetify = new Vuetify()

    store = new Vuex.Store({
      modules: {
        alert,
        dialog
      }
    })

    router = new VueRouter({
      routes: [{
        path: '/passreset',
        name: 'PassReset',
        component: function () {
          return import(/* webpackChunkName: "pass-reset" */
            '../components/security/PassReset.vue')
        }
      }]
    })

    wrapper = mount(Login, {
      localVue,
      vuetify,
      store,
      router
    })
  })

  it('displays username error', async () => {
    const usernameField = wrapper.find('#username')
    await usernameField.trigger('focus')
    await usernameField.trigger('blur')

    const error = wrapper.find('.username-field .v-messages__message')
    expect(error.exists()).toBe(true)
  })

  it('displays password error', async () => {
    const passwordField = wrapper.find('#password')
    await passwordField.trigger('focus')
    await passwordField.trigger('blur')

    const error = wrapper.find('.password-field .v-messages__message')
    expect(error.exists()).toBe(true)
  })

  it('displays username and password errors on login button click', async () => {
    const loginButton = wrapper.find('#login-button')
    await loginButton.trigger('click')

    const errorUsername = wrapper.find('.username-field .v-messages__message')
    const errorPassword = wrapper.find('.password-field .v-messages__message')
    expect(errorUsername.exists()).toBe(true)
    expect(errorPassword.exists()).toBe(true)
  })

  it('no username and password errors on login button click',
    async () => {
      const loginButton = wrapper.find('#login-button')
      await loginButton.trigger('click')
      await wrapper.setData({ username: 'username@mail.com', password: 'password' })

      const errorUsername = wrapper.find('.username-field .v-messages__message')
      const errorPassword = wrapper.find('.password-field .v-messages__message')
      expect(errorUsername.exists()).toBe(false)
      expect(errorPassword.exists()).toBe(false)
    })

  it('displays password in text', async () => {
    const passwordIcon = wrapper.find('.password-field button')
    await passwordIcon.trigger('click')

    const passwordField = wrapper.find('input[type=password]')
    expect(passwordField.exists()).toBe(false)
  })

  it('displays password in asterisk', async () => {
    const passwordIcon = wrapper.find('.password-field button')
    await passwordIcon.trigger('click')
    await passwordIcon.trigger('click')

    const passwordField = wrapper.find('input[type=password]')
    expect(passwordField.exists()).toBe(true)
  })
})

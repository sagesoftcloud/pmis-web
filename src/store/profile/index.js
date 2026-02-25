/***
 * File name: index.js
 *
 * Program description:
 * State management for the User Profile
 *
 * Code details in specific:
 * getDefaultState: Initial state of the test item module
 * mutations: Changes the state value
 * set mutation: Sets the state of the passed parameters (e.g. If key is a
 * info state, the value will be the passed key value i.e. payload[key])
 * actions: Commits/calls a mutation
*/
import users from '@/utils/webapi/users'

import { getField, updateField } from 'vuex-map-fields'
const getDefaultState = () => {
  return {
    info: {
      _id: '',
      dateCreated: '',
      dateUpdated: '',
      department: '',
      email: '',
      employeeType: '',
      firstName: '',
      middleName: '',
      lastName: '',
      fullName: '',
      immediateSupervisor: '',
      createdBy: '',
      updatedBy: '',
      _status: 'active',
      userRole: ['admin'],
      userType: 'Internal',
      // For PMIS
      profilePicture: '',
      zoom: 100,
      profilePictureUrl: '',
      label: '',
      role: '',
      position: '',
      employeeId: '',
      dateOfEmployment: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10),
      dateOfBirth: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10),
      mobileNumber: ''
    }
  }
}

const state = getDefaultState()

const mutations = {
  updateField,
  set (state, payload) {
    for (const key in payload) {
      Object.prototype.hasOwnProperty.call(state.info, key) && (state.info[`${key}`] = payload[`${key}`])
    }
  },
  reset (state) {
    Object.assign(state, getDefaultState())
  }
}

const getters = {
  getField,
  getProfile: state => state.info
}

const actions = {
  async get ({ dispatch }) {
    const resp = await users.profile()
    const data = await resp.json()
    dispatch('set', data.entry)
  },
  async set ({ commit }, payload) {
    commit('set', payload)
  },
  async reset ({ commit }) {
    commit('reset')
  }
}

export default {
  state,
  mutations,
  getters,
  actions,
  namespaced: true
}

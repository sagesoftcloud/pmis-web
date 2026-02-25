/***
 * File name: index.js
 *
 * Program description:
 * State management of the test item module
 *
 * Code details in specific:
 * getDefaultState: Initial state of the test item module
 * mutations: Changes the state value
 * set mutation: Sets the state of the passed parameters (e.g. If key is a
 * address state, the value will be the passed key value i.e. payload[key])
 * reset mutation: Resets the states to the initial states
 * actions: Commits/calls a mutation
*/
import { getField, updateField } from 'vuex-map-fields'
const getDefaultState = () => {
  return {
    info: {
      fullName: '',
      firstName: '',
      middleName: '',
      lastName: '',
      suffix: '',
      email: '',
      createdBy: '',
      updatedBy: '',
      dateCreated: '',
      dateUpdated: '',
      _status: 'active',
      role: '',
      userRole: ['admin'],
      userType: 'Internal',
      profilePicture: '',
      department: '',
      position: '',
      immediateSupervisor: '',
      label: '',
      employeeType: '',
      employeeId: '',
      dateOfEmployment: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10),
      dateOfBirth: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10),
      mobileNumber: ''
    },
    shouldReloadTable: false,
    didPressEditButton: false,
    showProjectModal: false,
    action: {
      showDialog: false,
      showStatusDialog: false,
      isChanged: false
    }
  }
}

const state = getDefaultState()

const mutations = {
  updateField,
  set (state, payload) {
    for (const key in payload) {
      Object.prototype.hasOwnProperty.call(state.info, key) &&
      (state.info[`${key}`] = Array.isArray(payload[`${key}`])
        ? payload[`${key}`].toString() : payload[`${key}`])
    }
  },
  reset (state) {
    Object.assign(state, getDefaultState())
  }
}

const getters = {
  getField
}

const actions = {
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

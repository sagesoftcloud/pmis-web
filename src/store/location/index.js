/***
 * File name: index.js
 *
 * Program description:
 * State management for locations
 *
 * Code details in specific:
 * This module stores the location information to be accessible across
 * the system.
*/
import crud from '@/rest/crud'
import { getField, updateField } from 'vuex-map-fields'

const getDefaultState = () => {
  return {
    places: {
      region: [],
      province: [],
      town: [],
      barangay: []
    },
    status: {
      regionIsLoading: false,
      provinceIsLoading: false,
      townIsLoading: false,
      barangayIsLoading: false
    }
  }
}

const state = getDefaultState()

const mutations = {
  updateField,
  setType (state, { key, data }) {
    state.places[`${key}`] = data
  },
  reset (state) {
    Object.assign(state, getDefaultState())
  }
}

const getters = {
  getField
}

const actions = {
  async getLocations ({ state, commit }) {
    Object.keys(state.places).forEach(async (key) => {
      state.status[`${key}IsLoading`] = true
      const data = await crud('location').list({
        advancedQuery: {
          type: key
        }
      })
      commit('setType', {
        key,
        data: data.entries.map((entry) => {
          return {
            ...entry,
            text: entry.name,
            value: entry._id
          }
        })
      })
      state.status[`${key}IsLoading`] = false
    })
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

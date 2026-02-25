/***
 * File name: utils.js
 *
 * Program description:
 * State management functions used by modules(e.g. exam from exam/index)
 *
 * Code details in specific:
 * getDefaultState: accepts the passed initialState
 * mutations: Changes the state value
 * set mutation: Sets the state of the passed parameters (e.g. If key is a
 * test item state, the value will be the passed key value i.e. payload[key])
 * reset mutation: Resets the states to the initial states
 * actions: Commits/calls a mutation
*/
import { getField, updateField } from 'vuex-map-fields'
import _ from 'lodash'
import crud from '../rest/crud'

export default (initialState, extraActions, extraMutations, extraGetters) => {
  const getDefaultState = () => {
    return _.cloneDeep(initialState)
  }
  const state = getDefaultState()
  const mutations = {
    updateField,
    set (state, payload) {
      for (const key in payload) {
        Object.prototype.hasOwnProperty.call(state, key) && (state[`${key}`] = payload[`${key}`])
      }
    },
    reset (state, payload) {
      const defaultState = getDefaultState()

      if (payload.statesNotToReset) {
        for (const stateName in defaultState) {
          if (!payload.statesNotToReset.includes(stateName)) {
            state[`${stateName}`] = defaultState[`${stateName}`]
          }
        }
      } else {
        Object.assign(state, getDefaultState())
      }
    },
    setReadData (state, payload) {
      if (payload.data.ok) {
        const defaultState = getDefaultState()

        for (const prop in defaultState) {
          state[`${prop}`] = payload.data.entry[`${prop}`] || defaultState[`${prop}`]
        }
      }
    },
    ...extraMutations
  }

  const getters = {
    getField,
    getAllState: state => state,
    ...extraGetters
  }

  const actions = {
    async set ({ commit }, payload) {
      commit('set', payload)
    },
    async reset ({ commit }) {
      commit('reset')
    },
    async saveData ({ dispatch }, payload) {
      const {
        model, schema, successMessage,
        successCallback, rejectCallback = () => {}, isCreate, id
      } = payload
      let data = null

      if (isCreate) {
        data = await crud(model).create(schema)
      } else {
        data = await crud(model).update(id, schema)
      }

      const json = await data.json()

      dispatch('customDialog/showDialog', {
        isSuccess: data.ok,
        message: data.ok ? successMessage : json.error,
        callback: data.ok ? successCallback(json) : rejectCallback
      }, {
        root: true
      })
    },
    async getData ({ commit }, payload) {
      const { model, id } = payload
      const data = await crud(model).read(id)

      if (data.ok) {
        const defaultState = getDefaultState()
        const getStateValues = {}

        for (const state in defaultState) {
          getStateValues[`${state}`] = data.entry[`${state}`] || defaultState[`${state}`]
        }

        commit({
          type: 'set',
          ...getStateValues
        })
      }
    },
    ...extraActions
  }

  return {
    getDefaultState,
    state,
    mutations,
    getters,
    actions,
    namespaced: true
  }
}

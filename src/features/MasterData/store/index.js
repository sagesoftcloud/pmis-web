/***
 * File name: index.js
 *
 * Program description:
 * State management for master data
 *
*/

import initState from '../../../store/utils'
import crud from '../../../rest/crud'
import { camelCaseToWords, capitalize } from '../../../utils/helpers'

const state = {
  operation: '',
  showModal: false,
  modalHeader: '',
  doesNameExists: false,
  name: '',
  quantity: null,
  quantityInUse: 0,
  ownership: 'All',
  itemCategory: '',
  availability: '',
  notAvailableReason: '',
  description: '',
  code: '',
  fadChief: '',
  director: '',
  createdBy: '',
  isMapped: false,
  shouldReloadTable: false,
  _id: ''
}

const mutations = {
}

const actions = {
  async saveData ({ commit, dispatch }, payload) {
    const {
      model, schema, successMessage,
      successCallback, isCreate, id
    } = payload
    let data = null

    if (isCreate) {
      data = await crud(model).create(schema)
    } else {
      data = await crud(model).update(id, schema)
    }

    let json = {}

    if (!data.ok) {
      json = await data.json()
      if (json.error.includes('already exists')) {
        const formattedModel = camelCaseToWords(model)
          .split(' ')
          .map(word => capitalize(word))
          .join(' ')
        json.error = `${formattedModel} ${(formattedModel.includes('Name') && json.error.includes('Name')) ? 'already exists.' : json.error.toLowerCase()}`
      }
    }

    if (data.ok || (json.error !== 'Document already exists.')) {
      dispatch('customDialog/showDialog', {
        isSuccess: data.ok,
        message: data.ok ? successMessage : json.error,
        callback: data.ok ? successCallback : () => {}
      }, {
        root: true
      })
    } else if (json.error === 'Document already exists.') {
      commit({
        type: 'set',
        doesNameExists: true
      })
    }
  }
}

export default initState(state, actions, mutations)

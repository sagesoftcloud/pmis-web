import initState from '@/store/utils'
import crud from '@/rest/crud'

const state = {
  latestBilling: null,
  billingInformation: [],
  selected: null,
  fields: {
    checkOrReferenceNumber: null,
    billingNumber: null,
    dateOfBilling: null,
    DVNumber: null,
    datePaid: null,
    grossAmount: null,
    taxPercentageLabel: null,
    taxPercentage: null,
    taxAmount: null,
    amountOfLD: null,
    reasonForDelays: null,
    retention: null,
    otherDeductions: null,
    netAmountPaid: null,
    cumulativeAccomplishment: null,
    accomplishment: null,
    remarks: null
  }
}

const actions = {
  async getBillingInformation ({ state }, payload) {
    const resp = await crud('ipim/billingInformation').read(payload)
    resp.ok && (state.billingInformation = resp.entries)
    return resp
  },
  async setFields ({ state }, payload) {
    for (const key in state.fields) {
      state.fields[`${key}`] = Object.prototype.hasOwnProperty.call(payload, key) ? payload[`${key}`] : null
    }
  },
  async addUpdateBilling ({ state, dispatch }, { isUpdate, projectId, reportId }) {
    const payload = { ...state.fields, projectId }
    payload.taxAmount = payload.taxAmount ? parseFloat(payload.taxAmount) : 0
    const resp = isUpdate ? await crud('ipim/billingInformation').update(reportId, payload) : await crud('ipim/billingInformation').create(payload)
    if (resp.ok) {
      dispatch('getBillingInformation', projectId)
      dispatch('clearFields')
    }
    return resp
  },
  async clearFields ({ dispatch }) {
    dispatch('setFields', state.fields)
  }
}

export default initState(state, actions)

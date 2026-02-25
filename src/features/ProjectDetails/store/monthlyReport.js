import initState from '@/store/utils'
import crud from '@/rest/crud'
import moment from 'moment'

const state = {
  monthlyReport: [],
  selected: null,
  fields: {
    reportingMonth: null,
    year: null,
    month: null,
    cumulativePlanned: null,
    cumulativeActual: null,
    variance: null,
    revisedContractAmount: null,
    revisedContractDuration: null,
    revisedTargetCompletionDate: null,
    variationOrder: null,
    numberOfExtensionDays: null,
    extensionBasis: null,
    suspensionTime: null,
    problems: null,
    remarks: null
  },
  reportsDropdown: null
}
const mutations = {
  REFRESH_DROPDOWN_LIST (state, { reportingMonth }) {
    const reportingMonthIndex = state.reportsDropdown.findIndex((value) => value.reportingMonth === reportingMonth)
    if (reportingMonthIndex > -1) {
      state.reportsDropdown.splice(reportingMonthIndex, 1)
    }
  }
}

const actions = {
  async getReports ({ state, commit }, payload) {
    const resp = await crud('ipim/monthlyReport/latest').getReport(`${payload}`, { all: true })
    const filteredItems = resp.filter(value => {
      const currentMonth = moment()
      const hideFutureMonths = moment(value.reportingMonth, 'MMM-YYYY').isAfter(currentMonth)
      const itemWithReport = state.monthlyReport && state.monthlyReport.find(val => val.reportingMonth === value.reportingMonth)
      return !hideFutureMonths && !itemWithReport
    })
    if (resp.ok) {
      state.reportsDropdown = filteredItems
    }
    return resp
  },
  async getMonthlyReport ({ state }, payload) {
    const resp = await crud('ipim/monthlyReport/reports').read(payload)
    resp.ok && (state.monthlyReport = resp.entries)
    return resp
  },
  async setReports ({ state, dispatch }) {
    dispatch('setFields', state.reportsDropdown)
  },
  async setFields ({ state }, payload) {
    for (const key in state.fields) {
      state.fields[`${key}`] = Object.prototype.hasOwnProperty.call(payload, key) ? payload[`${key}`] : null
    }
  },
  async addUpdateReport ({ state, dispatch }, { isUpdate, projectId, reportId }) {
    const payload = { ...state.fields, projectId }
    const resp = isUpdate ? await crud('ipim/monthlyReport').update(reportId, payload) : await crud('ipim/monthlyReport').create(payload)
    if (resp.ok) {
      dispatch('getMonthlyReport', projectId)
      dispatch('clearFields')
    }
    return resp
  },
  async clearFields ({ dispatch }) {
    dispatch('setFields', state.fields)
  }
}

export default initState(state, actions, mutations)

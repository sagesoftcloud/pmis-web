/***
 * File name: index.js
 *
 * Program description:
 * State management for dashboard module
 *
*/

import crud from '../../../rest/crud'
import initState from '../../../store/utils'

const state = {
  assignedProjectsData: [],
  overdueData: {
    items: [],
    total: 0
  },
  statusOverview: {
    allProjects: {
      total: 0,
      percentage: 0
    },
    notYetStarted: {
      total: 0,
      percentage: 0
    },
    active: {
      total: 0,
      percentage: 0
    },
    onHold: {
      total: 0,
      percentage: 0
    },
    suspended: {
      total: 0,
      percentage: 0
    },
    terminated: {
      total: 0,
      percentage: 0
    },
    completed: {
      total: 0,
      percentage: 0
    },
    overdue: {
      total: 0,
      percentage: 0
    }
  },
  shouldReloadTable: false,
  shouldReloadOverdueTable: false
}

const getters = {
  getShouldReloadTable: state => state.shouldReloadTable,
  getAssignedProjectsData: state => state.assignedProjectsData,
  getStatusOverview: state => state.statusOverview,
  getShouldReloadOverdueTable: state => state.shouldReloadOverdueTable,
  getOverdueData: state => state.overdueData
}

const mutations = {
  SET_ASSIGNED_PROJECTS_DATA (state, payload) {
    const { entries = [] } = payload.data

    state.assignedProjectsData = entries.map(val => ({
      ...val,
      dateCreated: val.dateCreated ? val.dateCreated.slice(0, 10) : ''
    }))
  },
  SET_OVERDUE_DATA (state, payload) {
    const { entries = [], total } = payload.data
    state.overdueData.items = entries.map(val => ({
      ...val,
      dateCreated: val.dateCreated ? val.dateCreated.slice(0, 10) : ''
    }))
    state.overdueData.total = total
  },
  SET_STATUS_OVERVIEW_DATA (state, payload) {
    const { allProjects, notYetStarted, active, onHold, completed, overdue, suspended, terminated } = payload.data

    const getPercentage = (value) => {
      const percentage = parseFloat(value / allProjects) * 100

      return Math.round(percentage)
    }

    state.statusOverview = {
      allProjects: {
        total: allProjects,
        percentage: '100%'
      },
      notYetStarted: {
        total: notYetStarted || 0,
        percentage: getPercentage(notYetStarted)
      },
      active: {
        total: active || 0,
        percentage: getPercentage(active)
      },
      onHold: {
        total: onHold || 0,
        percentage: getPercentage(onHold)
      },
      completed: {
        total: completed || 0,
        percentage: getPercentage(completed)
      },
      suspended: {
        total: suspended || 0,
        percentage: getPercentage(suspended)
      },
      terminated: {
        total: terminated || 0,
        percentage: getPercentage(terminated)
      },
      overdue: {
        total: overdue || 0,
        percentage: getPercentage(overdue)
      }
    }
  }
}

const actions = {
  async getList ({ commit }, payload) {
    const data = await crud(payload.model).list({ search: payload.searchWord })

    if (data && payload.model === 'dashboard') {
      commit({
        type: 'SET_ASSIGNED_PROJECTS_DATA',
        data
      })

      commit({
        type: 'SET_STATUS_OVERVIEW_DATA',
        data
      })
    } else {
      commit({
        type: 'SET_OVERDUE_DATA',
        data
      })
    }
  }
}

export default initState(state, actions, mutations, getters)

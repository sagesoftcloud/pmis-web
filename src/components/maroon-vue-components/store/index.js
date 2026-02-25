import initState from '../../../store/utils'

const state = {
  isArchiveView: false,
  currentPage: 1,
  currentItemsPerPage: 10,
  shouldResetFilterFields: false,
  shouldResetSearchField: false
}

const actions = {}

const mutations = {}

const getters = {
  getShouldResetFilterFields: state => state.shouldResetFilterFields,
  getShouldResetSearchField: state => state.shouldResetSearchField
}

export default initState(state, actions, mutations, getters)

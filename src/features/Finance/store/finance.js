import initState from '../../../store/utils'

const defaultState = {
  isAddEditModalOpened: false,
  archiveView: false,
  shouldReloadTable: false,
  editId: '',
  editGroup: '',
  model: '',
  projectName: '',
  projectType: '',
  projectStatus: '',
  status: '',
  campus: '',
  approvedProposedBudget: 0,
  actualDisbursementTotal: 0,
  unpaidObligationTotal: 0,
  obligatedItem: [],
  obligateArray: [],
  lineItemBudgetArray: [],
  lineItemBudget: [],
  actualExpensesArray: [],
  actualExpenses: [],
  supplierItems: [],
  itemTypeItems: [],
  campusItems: [],
  documents: [],
  obligatedAmount: 0,
  date: '',
  projectId: '',
  remainingBudget: '',
  _id: ''

}
const actions = {
  async reset ({ commit }) {
    commit('set', defaultState)
  }
}

export default initState(defaultState, actions)

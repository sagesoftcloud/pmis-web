/***
 * File name: index.js
 *
 * Program description:
 * State management for the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/
import initState from '../../../store/utils'

const state = {
  operation: '',
  showProjectModal: false,
  showAssigneeModal: false,
  title: '',
  projectType: '',
  description: '',
  objective: '',
  expectedStartDate: '',
  expectedCompletionDate: '',
  actualStartDate: '',
  actualCompletionDate: '',
  status: '',
  termsOfReference: null,
  contract: null,
  noticeToProceed: null,
  billOfQuantity: null,
  departments: [],
  projectId: '',
  shouldReloadTable: false,
  createdBy: '',
  campus: '',
  fundingSource: '',
  suspensionDate: '',
  daysSuspended: '',
  nameOfContractor: '',
  location: '',
  gaaAmount: '',
  abc: '',
  contractCost: '',
  orNumber: '',
  orAmount: '',
  orList: [],
  billingSchedule: '',
  billingScheduleType: '',
  percentage: 'Percentage',
  numberOfExtensionDays: '',
  extensionBasis: '',
  dateOfInvitation: '',
  bidOpening: '',
  dateOfAward: '',
  dateOfNoticeToProceed: '',
  negotiatedProcurementDate: '',
  contractorProjectEngineer: '',
  members: [],
  documents: [],
  membersDropdown: [],
  dateCreated: '',
  tasks: [],
  creatorPictureUrl: '',
  statusColorsConfig: {
    'Not Yet Started': '#f1b24b',
    Active: '#469B4C',
    'On Hold': '#E42F45',
    Overdue: '#C83B4C',
    Completed: '#000'
  },
  projectTypeItems: [],
  departmentItems: [],
  shouldLoadGanttChart: false,
  shouldLoadGanttChartBOQ: false,
  shouldLoadBudgetChart: false,
  equipment: [],
  equipmentItems: [],
  campusItems: [],
  yearItems: [],
  equipmentCopy: [],
  remarks: [],
  remarksArray: [],
  ganttChartData: {
    tasks: [],
    headers: []
  },
  ganttChartValue: 'Expected and Actual',
  budgetOfficer: '',
  finance: '',
  biddingStatus: '',
  isSetStartDate: false
}

const addOrRemoveHeaderInMembers = (value, state, membersDropdown, isAdd) => {
  let headers = membersDropdown.filter(({ isHeader }) => isHeader)
  headers = headers.filter(({ memberIds }) => memberIds.includes(value._id))

  for (const header of headers) {
    const every = header.memberIds.every(id => {
      return state.members.some(({ _id }) => _id === id)
    })

    if (!isAdd && !every) {
      state.members = state.members.filter(({ _id }) => header._id !== _id)
    } else if (isAdd && every) {
      state.members = [...state.members, header]
    }
  }
}

const mutations = {
  SET_MEMBERS (state, { value, attrs, membersDropdown }) {
    if (value.department) {
      state.members = state.members.filter(({ _id }) => !value.memberIds.includes(_id) && (_id !== value._id))

      // deselected the department
      if (!attrs.inputValue) {
        state.members = [...state.members, ...value.members, value]
      }
    } else {
      // deselected the user
      if (attrs.inputValue) {
        state.members = state.members.filter(({ _id }) => _id !== value._id)
        addOrRemoveHeaderInMembers(value, state, state.members, false)
      } else {
        // selected the user
        state.members = [...state.members, value]
        addOrRemoveHeaderInMembers(value, state, membersDropdown, true)
      }
    }
  },
  SET_MEMBERS_ON_EDIT_BUTTON_CLICK (state, { membersDropdown }) {
    const headers = membersDropdown.filter(({ isHeader }) => isHeader)

    for (const header of headers) {
      const every = header.memberIds.every(id => {
        return state.members.some(({ _id }) => _id === id)
      })

      if (every) {
        state.members = [...state.members, header]
      }
    }
  }
}

const getters = {
  getHasExpectedProjectDates: state => (!!state.expectedStartDate && !!state.expectedCompletionDate),
  getGanttChartData: state => state.ganttChartData,
  getProjectTitle: state => state.title,
  getGanttChartValue: state => state.ganttChartValue
}

export default initState(state, {}, mutations, getters)

const getDefaultState = () => {
  return {
    show: false,
    isSuccess: false,
    title: 'Are you sure you want to delete?',
    message: 'This process cannot be undone.',
    proceedButtonName: 'Yes',
    cancelButtonName: 'No',
    callback: () => {}
  }
}

const state = getDefaultState()

const getters = {
  getState: state => state,
  getShow: state => state.show
}

const mutations = {
  SET_STATE (state, payload) {
    state.isSuccess = payload.isSuccess
    state.message = payload.message
    state.proceedButtonName = payload.proceedButtonName
    state.cancelButtonName = payload.cancelButtonName
    state.title = payload.title
    state.callback = payload.callback
    state.show = true
  },
  DEFAULT_CANCEL_DIALOG (state, payload) {
    state.isSuccess = false
    state.title = 'Are you sure you want to cancel?'
    state.message = 'Changes you made will not be saved'
    state.callback = payload.callback
    state.show = true
  },
  RESET_STATE (state) {
    Object.assign(state, getDefaultState())
  }
}

const actions = {
  showDialog ({ commit }, payload) {
    const {
      isSuccess,
      title = '',
      message = '',
      callback = () => {},
      proceedButtonName = 'Yes',
      cancelButtonName = 'No'
    } = payload

    commit({
      type: 'SET_STATE',
      isSuccess,
      title,
      proceedButtonName,
      cancelButtonName,
      message,
      callback
    })
  }
}

export default {
  state,
  actions,
  getters,
  mutations,
  namespaced: true
}

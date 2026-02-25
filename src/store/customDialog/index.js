const getDefaultState = () => {
  return {
    isSuccess: false,
    title: '',
    message: '',
    messageClass: '',
    additionalMessage: '',
    show: false,
    buttonText: 'Ok',
    buttonColor: '',
    buttonWidth: '',
    buttonHeight: '',
    dialogWidth: 400,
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
    state.messageClass = payload.messageClass || ''
    state.title = payload.title
    state.callback = payload.callback
    state.buttonText = payload.buttonText || 'Ok'
    state.additionalMessage = payload.additionalMessage
    state.buttonColor = payload.buttonColor
    state.buttonHeight = payload.buttonHeight
    state.buttonWidth = payload.buttonWidth
    state.dialogWidth = payload.dialogWidth || 400
    state.show = true
  },
  RESET_STATE (state) {
    Object.assign(state, getDefaultState())
  }
}

const actions = {
  showDialog ({ commit }, payload) {
    const { isSuccess, message = '', additionalMessage, callback = () => {} } = payload

    commit({
      type: 'SET_STATE',
      isSuccess,
      message,
      additionalMessage,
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

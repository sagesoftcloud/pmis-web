/***
 * File name: history.js
 *
 * Program description:
 * State management for the project history in
 * the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/

import initState from '../../../store/utils'

const state = {
  showHistoryDialog: false,
  shouldReloadTable: false
}

export default initState(state)

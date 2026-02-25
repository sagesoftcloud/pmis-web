/***
 * File name: documents.js
 *
 * Program description:
 * State management for the documents in
 * the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/

import initState from '../../../store/utils'

const state = {
  showDialog: false,
  showHistoryDialog: false,
  operation: '',
  shouldReloadTable: false,
  hasChanges: false
}

export default initState(state)

/***
 * File name: documents.js
 *
 * Program description:
 * State management for the tasks in
 * the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/

import initState from '../../../store/utils'

const state = {
  showDialog: false,
  projectTaskId: '',
  operation: '',
  title: '',
  expectedStartDate: '',
  actualStartDate: '',
  expectedCompletionDate: '',
  actualCompletionDate: '',
  description: '',
  documents: [],
  assignTo: [],
  status: '',
  remarks: '',
  remarksArray: []
}

export default initState(state)

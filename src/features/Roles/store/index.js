/***
 * File name: index.js
 *
 * Program description:
 * State management for the Master Data
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/
import initState from '../../../store/utils'

const masterState = initState({
  operation: '',
  showRolesModal: false,
  shouldReloadTable: false,
  featuresList: [],
  roleName: '',
  _configType: '',
  isMapped: false,
  createdBy: ''
})

export default masterState

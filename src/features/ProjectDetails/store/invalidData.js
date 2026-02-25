/***
 * File name: invalidData.js
 *
 * Program description:
 * State management for the invalid data in
 * the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/

import initState from '../../../store/utils'

const state = {
  errors: []
}

export default initState(state)

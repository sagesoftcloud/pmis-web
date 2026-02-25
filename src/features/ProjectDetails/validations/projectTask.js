/***
 * File name: projectTask.js
 *
 * Program description:
 * Field validations for the project task modal
 *
*/

import { required, maxLength } from 'vuelidate/lib/validators'

const fieldValidations = {
  title: {
    required,
    maxLength: maxLength(40)
  },
  description: {
    required
  },
  assignTo: {
  },
  status: {
    required
  },
  expectedStartDate: {
  },
  expectedCompletionDate: {
  },
  department: {
  }
}

export default fieldValidations

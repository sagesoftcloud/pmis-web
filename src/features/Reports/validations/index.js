/***
 * File name: index.js
 *
 * Program description:
 * Form validation for report
 *
*/

import { required } from 'vuelidate/lib/validators'

const validations = {
  dateRangeText: {
    required
  }
}

export default validations

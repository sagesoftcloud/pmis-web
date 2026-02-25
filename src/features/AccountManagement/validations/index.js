/***
 * File name: index.js
 *
 * Program description:
 * Form validation for password
 *
*/

import { required, minLength, maxLength, sameAs } from 'vuelidate/lib/validators'
import { password } from '../../../utils/validations/custom'

const validations = (vm) => ({
  currentPassword: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    required
  },
  newPassword: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    password,
    required
  },
  confirmPassword: {
    minLength: minLength(8),
    maxLength: maxLength(100),
    required,
    sameAs: sameAs('newPassword')
  }
})

export default validations

/***
 * File name: index.js
 *
 * Program description:
 * Form validation for master data
 *
*/

import { required, requiredIf, maxLength, integer, minLength } from 'vuelidate/lib/validators'

const validations = (vm) => ({
  name: {
    required,
    maxLength: maxLength(250)
  },
  quantity: {
    required: requiredIf(() => vm.modalHeader === 'Equipment'),
    maxLength: maxLength(6),
    integer
  },
  availability: {
    required: requiredIf(() => vm.modalHeader === 'Equipment')
  },
  notAvailableReason: {
    required: requiredIf(() => vm.modalHeader === 'Equipment' && vm.availability === 'Not Available'),
    maxLength: maxLength(250)
  },
  code: {
    required: requiredIf(() => vm.modalHeader === 'Campus'),
    maxLength: maxLength(250)
  },
  itemCategory: {
    required: requiredIf(() => vm.modalHeader === 'Item Type')
  },
  fadChief: {
    required: requiredIf(() => vm.modalHeader === 'Campus'),
    minLength: minLength(2),
    maxLength: maxLength(250)
  },
  director: {
    required: requiredIf(() => vm.modalHeader === 'Campus'),
    minLength: minLength(2),
    maxLength: maxLength(250)
  },
  description: {
    maxLength: maxLength(250)
  }
})

export default validations

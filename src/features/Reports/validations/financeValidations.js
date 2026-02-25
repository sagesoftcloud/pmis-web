/***
 * File name: financeValidations.js
 *
 * Program description:
 * Form validation for finance report
 *
*/

import { requiredIf } from 'vuelidate/lib/validators'

const validations = (vm) => ({
  dateRangeText: {
    required: requiredIf(() => vm.areFilterFieldsEmpty)
  },
  year: {
    required: requiredIf(() => vm.areFilterFieldsEmpty)
  },
  quarter: {
    required: requiredIf(() => vm.areFilterFieldsEmpty)
  },
  campus: {
    required: requiredIf(() => !vm.selectAll.campus)
  },
  financeStatus: {
    required: requiredIf(() => !vm.selectAll.financeStatus)
  },
  projectStatus: {
    required: requiredIf(() => !vm.selectAll.projectStatus)
  }
})

export default validations

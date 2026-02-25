import { maxLength } from 'vuelidate/lib/validators'
import { isValidAmount } from '../../../utils/validations/custom'

export default () => {
  return {
    monthlyReport: {
      fields: {
        reportingMonth: {
        },
        year: {
        },
        month: {
        },
        cumulativePlanned: {
        },
        cumulativeActual: {
        },
        variance: {
        },
        revisedContractAmount: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        revisedContractDuration: {
          maxLength: maxLength(4)
        },
        revisedTargetCompletionDate: {
        },
        variationOrder: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        numberOfExtensionDays: {
        },
        extensionBasis: {
        },
        suspensionTime: {
          maxLength: maxLength(4)
        },
        problems: {
          maxLength: maxLength(150)
        },
        remarks: {
          maxLength: maxLength(150)
        }
      }
    }
  }
}

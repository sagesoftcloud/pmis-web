import { maxLength, minValue, requiredIf } from 'vuelidate/lib/validators'
import { isValidAmount } from '../../../utils/validations/custom'

export default ({ model, editGroup }) => {
  const isObligation = model === 'obligate'
  const isDisbursement = model === 'addDisbursement'
  const isAddChecks = model === 'addChecks'
  return {
    itemType: {
      required: requiredIf(() => {
        return isObligation
      })
    },
    itemName: {
      required: requiredIf(() => {
        return isObligation
      }),
      maxLength: isObligation && maxLength(500)
    },
    quantity: {
      required: requiredIf(() => {
        return isObligation
      }),
      minValue: isObligation && minValue(0.01),
      isValidAmount: isObligation && isValidAmount(9999999999.99)
    },
    unit: {
      required: requiredIf(() => {
        return isObligation
      }),
      maxLength: isObligation && maxLength(36)
    },
    supplier: {
      required: requiredIf(() => {
        return isObligation
      })
    },
    obligationDate: {
      required: requiredIf(() => {
        return isObligation
      })
    },
    obligatedAmount: {
      required: requiredIf(() => {
        return isObligation
      }),
      minValue: isObligation && minValue(0.01),
      isValidAmount: isObligation && isValidAmount(9999999999.99)
    },
    ORNumber: {
      required: requiredIf(() => {
        return isObligation
      }),
      maxLength: isObligation && maxLength(50)
    },
    particulars: {
      required: requiredIf(() => {
        return isObligation
      })
    },
    payee: {
    },
    DVNumber: {
      required: requiredIf(({ model }) => {
        return editGroup && isDisbursement
      }),
      maxLength: editGroup && isDisbursement && maxLength(50)
    },
    taxPercentage: {

    },
    gross: {
      required: requiredIf(() => {
        return !editGroup && isDisbursement
      }),
      isValidAmount: !editGroup && isDisbursement && isValidAmount(9999999999.99),
      minValue: !editGroup && isDisbursement && minValue(0.01)
    },
    unpaidObligation: {

    },
    taxAmount: {

    },
    LDOtherDeduction: {
      isValidAmount: isValidAmount(9999999999.99)
    },
    checkOrADANumber: {
      required: requiredIf(() => {
        return editGroup && isAddChecks
      }),
      maxLength: editGroup && isAddChecks && maxLength(20)
    },
    date: {
      required: requiredIf(() => {
        return editGroup && isAddChecks
      })
    }
  }
}

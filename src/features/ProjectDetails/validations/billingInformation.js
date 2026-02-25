import { maxLength, maxValue, required, requiredIf } from 'vuelidate/lib/validators'
import { sameReference, isValidAmount } from '../../../utils/validations/custom'

export default ({ checkOrReferenceNumber, billingNumber }) => {
  return {
    billingInformation: {
      fields: {
        checkOrReferenceNumber: {
          required,
          sameReference: sameReference(billingNumber)
        },
        billingNumber: {
          sameReference: sameReference(checkOrReferenceNumber)
        },
        dateOfBilling: {
        },
        DVNumber: {
        },
        datePaid: {
        },
        grossAmount: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        taxAmount: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        amountOfLD: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        reasonForDelays: {
        },
        retention: {
        },
        otherDeductions: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        netAmountPaid: {
          isValidAmount: isValidAmount(9999999999.99)
        },
        cumulativeAccomplishment: {
          maxValue: maxValue(100)
        },
        accomplishment: {
        },
        remarks: {
          maxLength: maxLength(150),
          required: requiredIf(({ otherDeductions }) => {
            return otherDeductions && parseFloat(otherDeductions) > 0
          })
        }
      }
    }
  }
}

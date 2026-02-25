/***
 * File name: index.js
 *
 * Program description:
 * Field validations for the project modal
 *
*/

import { required, requiredIf, maxLength, numeric, maxValue } from 'vuelidate/lib/validators'
import { maxFileSize, fileType, isValidAmount } from '../../../utils/validations/custom'

const isBOQ = (vm) => {
  const type = vm.projectTypeItems.find(type => type._id === vm.projectType)
  return type && type.isBOQ
}

const fieldValidations = (vm) => ({
  title: {
    required,
    maxLength: maxLength(500)
  },
  projectType: {
    required
  },
  equipment: {

  },
  description: {
    required
  },
  objective: {
    required
  },
  campus: {
    required
  },
  fundingSource: {
    required: requiredIf(() => isBOQ(vm))
  },
  nameOfContractor: {
    required: requiredIf(() => isBOQ(vm) && vm.isSuccessfulBidding)
  },
  contractorProjectEngineer: {
    required: requiredIf(() => isBOQ(vm) && vm.isSuccessfulBidding)
  },
  location: {
    required: requiredIf(() => isBOQ(vm))
  },
  gaaAmount: {
    isValidAmount: isValidAmount(9999999999.99)
  },
  abc: {
    required: requiredIf(() => isBOQ(vm)),
    isValidAmount: isValidAmount(9999999999.99)
  },
  billingSchedule: {
    maxValue: vm.billingScheduleType === 'Progress' && maxValue(100),
    required: requiredIf(({ billingScheduleType }) => {
      return ['Progress', 'Other'].includes(billingScheduleType)
    })
  },
  billingScheduleType: {
  },
  numberOfExtensionDays: {
    numeric
  },
  extensionBasis: {
  },
  dateOfInvitation: {
  },
  bidOpening: {
  },
  dateOfAward: {
  },
  dateOfNoticeToProceed: {
  },
  negotiatedProcurementDate: {
  },
  status: {
    required
  },
  expectedStartDate: {
    required: requiredIf(() => isBOQ(vm))
  },
  expectedCompletionDate: {
    required: requiredIf(() => isBOQ(vm))
  },
  actualStartDate: {
    required: requiredIf(() => vm.isSetStartDate)
  },
  department: {
  },
  termsOfReference: {
    maxFileSize: maxFileSize(31457280),
    fileType
  },
  contract: {
    maxFileSize: maxFileSize(31457280),
    fileType
  },
  noticeToProceed: {
    maxFileSize: maxFileSize(31457280),
    fileType
  },
  billOfQuantity: {
    maxFileSize: maxFileSize(104857600),
    fileType
  },
  orNumber: {},
  orAmount: {
    isValidAmount: isValidAmount(9999999999.99)
  },
  orList: {},
  biddingStatus: {
    required
  }
})

export default fieldValidations

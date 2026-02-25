/***
 * File name: messages.js
 *
 * Program description:
 * This file returns the error message when the condition in the validations
 * file has not been met.
*/
import { bytesConverter } from '@/utils/helpers'
import _ from 'lodash'
const getNestedValue = (obj, key) => key.split('.').reduce((acc, curr) => acc[`${curr}`], obj)
const messages = {
  required: ({ fieldName }) => `Please enter ${fieldName}.`,
  alreadyListed: ({ fieldName }) => `${fieldName} already listed.`,
  integer: ({ fieldName }) => `${fieldName} must be an integer.`,
  minLength: ({ $v, field }) => {
    const val = getNestedValue($v, field)
    const n = val.$params.minLength.min

    return `Must be ${n} characters or longer.`
  },
  maxLength: ({ $v, field }) => {
    const val = getNestedValue($v, field)
    const n = val.$params.maxLength.max

    return `Must be ${n} characters or less.`
  },
  email: () => 'Must be a valid email address.',
  isNameLike: () => 'Must not include special characters.',
  oneOf: () => 'Must be a valid option.',
  alphaNum: () => 'Must be alpha-numeric.',
  numeric: () => 'Must be numeric.',
  decimal: () => 'Must be numbers.',
  $each: () => 'An provided value does not follow the proper format.',
  minValue: () => 'The amount is out of the minimum value required',
  minDate: () => 'The date is below minimum value required',
  maxDate: () => 'The date is out of maximum value required',
  isYear: () => 'Date must be year only',
  sameName: ({ fieldName }) => `${fieldName} must be unique.`,
  maxAmount: () => 'The amount is out of maximum value required',
  maxSize: () => 'Max file size exceeded',
  password: () => 'Must have one uppercase and one special character',
  initialOnly: () => 'Only up to two letters are allowed.',
  maxTime: () => 'Must be earlier than end time',
  charactersOnly: () => 'Must be alphabetic characters only',
  mobileNumber: () => 'Must be a valid mobile number',
  sameAs: ({ field = '' }) => {
    if (field.toLowerCase().includes('password')) {
      return 'Entered passwords don\'t match.'
    }
    return ''
  },
  isValidAmount: ({ $v, field }) => {
    let message = 'Invalid Amount'
    const inputMaxAmount = _.get($v, `${field}.$params.isValidAmount.max`)
    const fieldValue = _.get($v, `${field}.$model`)

    if (fieldValue > inputMaxAmount) {
      message = 'Amount exceeded the maximum value required.'
    }

    return message
  },
  maxFileSize: ({ $v, field }) => {
    const maxSize = bytesConverter($v[`${field}`].$params.maxFileSize.max)
    return `File exceeded max size (${maxSize})`
  },
  fileType: () => 'Invalid file type',
  maxValue: () => 'Must not exceed the maximum value required',
  sameReference: () => 'Billing No. and Check No./ Reference No. must not be the same'
}

export default messages

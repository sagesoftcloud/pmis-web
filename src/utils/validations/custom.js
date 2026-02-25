/***
 * File name: custom.js
 *
 * Program description:
 * This file sets all conditions or validations that most text fields use
*/
/* eslint-disable security/detect-unsafe-regex */
import { helpers } from 'vuelidate/lib/validators'

export const oneOf = (options) => (val) => options.includes(val)
export const isNameLike = helpers.regex('nameLike', /^[[0-9,a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' ']+(([ ][0-9,a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' '])?[0-9,a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' ']*)*$/)
export const charactersOnly = helpers.regex('charactersOnly', /^[[a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' ']+(([ ][a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' '])?[a-z,A-Z,á,é,í,ó,ú,â,ê,ô,ã,õ,ç,Á,É,Í,Ó,Ú,Â,Ê,Ô,Ã,Õ,Ç,ü,ñ,Ü,Ñ,' ']*)*$/)
export const minDate = (date) => helpers.withParams({ type: 'minDate', min: date }, value => !helpers.req(value) || value >= date)
export const maxDate = (date) => helpers.withParams({ type: 'maxDate', max: date }, value => !helpers.req(value) || value <= date)
export const maxTime = (time) => helpers.withParams({ type: 'maxTime', max: time }, value => !helpers.req(value) || value < time)
export const isYear = helpers.regex('dateLike', /^[12]\d{3}$/)
export const phone = helpers.regex('phone', /^[^a-zA-Z]*$/)
export const mobileNumber = helpers.regex('mobileNumber', /^[(]\+63[)]\d{10}$/)
export const initialOnly = helpers.regex('initialOnly', /^[a-zA-Z]{0,2}[.]?$/)
export const password = helpers.regex('password', /^(?=.*[A-Z])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,100}$/)
export const maxSize = size => val => {
  return val.size < size * 1000000
}
export const sameName = (name, arr, field, id) => (value) => {
  if (arr) {
    const filtered = arr.filter((value) => {
      return value._id !== id
    })
    return !helpers.req(value) || !filtered.some((i) => {
      if (i[`${field}`]) {
        return i[`${field}`].toLowerCase().replace(/\s/g, '') === name.replace(/\s/g, '')
      }
    })
  }
}

export const isValidAmount = (amount) => helpers.withParams(
  { type: 'isValidAmount', max: amount },
  (inputValue) => {
    if (!inputValue) return true

    const testValidNumber = /^(?:^-?\d*\.\d{1,2}|^-?\d+)$/.test(inputValue.toString())
    const testInputValueAmount = !helpers.req(amount) || inputValue <= amount

    return testValidNumber && testInputValueAmount
  })

export const fileType = (val) => {
  if (!val) return true
  const mimeTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/vnd.ms-excel',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
  return mimeTypes.includes(val.type || val.mimetype)
}

export const maxAmount = (amount) => helpers.withParams({ type: 'maxAmount', max: amount }, value => !helpers.req(value) || value <= amount || value.replace(/,/g, '') <= amount)
export const maxFileSize = (fileSize) => helpers.withParams({ type: 'maxFileSize', max: fileSize }, value => !helpers.req(value && value.size) || value.size <= fileSize)
export const sameReference = (val1) => (val2) => {
  if (!val1 || !val2) return true
  return val1 !== val2
}

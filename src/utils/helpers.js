/***
 * File name: helpers.js
 *
 * Program description:
 * This file exports all generic helper functions that can be used within the
    components.
*/

export const capitalize = (value) => {
  if (value) return `${value.charAt(0).toUpperCase()}${value.slice(1)}`
  return ''
}

export const downloadFile = (blob, name) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.style.display = 'none'
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  window.URL.revokeObjectURL(url)
  link.parentNode.removeChild(link)
}

export const fileUploadForm = (keys, data, arrayList = []) => {
  const form = new FormData()
  keys.forEach((key) => {
    const val = data[`${key}`]
    if (Array.isArray(val) && !arrayList.includes(key)) {
      val.forEach((entry) => {
        form.append(key, entry)
      })
    }
    if (val && arrayList.includes(key)) {
      form.append(key, JSON.stringify(val))
    } else {
      form.append(key, val)
    }
  })
  return form
}

export const documentsFormData = (files, fieldName = 'documents') => {
  const form = new FormData()
  for (let i = 0; i < files.length; i++) {
    form.append(fieldName, files[`${i}`])
  }
  return form
}

export function encodeReqQuery (query) {
  const keys = Object.keys(query)
  const req = keys
    .filter((k) => query[`${k}`])
    .reduce((acc, curr, i) => curr ? `${acc}${curr}=${query[`${curr}`]}&` : acc, '?')
  return encodeURI(req)
}

export const stringEllipsis = (string, count) => (string.length > count) ? `${string.slice(0, count - 1)}...` : string

export const fileNameEllipsis = (string, count) => {
  if (!string) return
  const extensionName = string.split(/\.(?=[^\\.]+$)/).slice(-1)[0]
  return (string.length > count) ? `${string.slice(0, count - 1).trimEnd()}...${extensionName}` : string
}

export const removeWhiteSpace = (words) => words.replace(/ +/g, '')

export const toBase64 = file => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => resolve(reader.result)
  reader.onerror = error => reject(error)
})

export const camelCaseToWords = (value) => {
  const toWords = /([A-Z])([A-Z])([a-z])|([a-z])([A-Z])/g
  return value.replace(toWords, '$1$4 $2$3$5').toLowerCase()
}

export const bytesConverter = (bytes) => {
  if (bytes >= 1073741824) {
    bytes = `${(bytes / 1073741824).toFixed(2)} GB`
  } else if (bytes >= 1048576) {
    bytes = `${(bytes / 1048576).toFixed(2)} MB`
  } else if (bytes >= 1024) {
    bytes = `${(bytes / 1024).toFixed(2)} KB`
  } else if (bytes > 1) {
    bytes = `${bytes} bytes`
  } else if (bytes === 1) {
    bytes = `${bytes} byte`
  } else { bytes = '0 byte' }
  return bytes
}

// accepts decimal value and convert to percent
export const toPercentage = (value, minFraction = 0, maxFraction = 2) => {
  const options = {
    style: 'percent',
    minimumFractionDigits: minFraction,
    maximumFractionDigits: maxFraction
  }
  var formatter = new Intl.NumberFormat('en-US', options)
  return formatter.format(value)
}

export function isNumber (evt) {
  const { charCode } = evt
  if ((charCode > 31 && (charCode < 48 || charCode > 57))) {
    evt.preventDefault()
  } else {
    return true
  }
}

export function formatNumberWithCommas (value, showDigits = true, maxDecimalPoints = 2) {
  if (!value) {
    return '0.00'
  }
  return parseFloat(value).toLocaleString('en-US', {
    minimumFractionDigits: showDigits ? 2 : 0,
    maximumFractionDigits: maxDecimalPoints
  }
  )
}

export function toDateString (dt) {
  let date = new Date()
  if (dt && dt !== '') date = new Date(dt)
  return `${monthName(date.getMonth())} ${date.getDate()}, ${date.getFullYear()}`
}

export function monthName (i) {
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']
  return monthNames[`${i}`]
}

export function onKeydownDecimal ($event, acceptNegative = false) {
  const charCode = ($event.which) ? $event.which : $event.keyCode
  if (charCode === 46) {
    const arr = $event.target.value.toString().split('')
    if (arr.indexOf('.') === -1) {
      return true
    } else {
      return $event.preventDefault()
    }
  } else {
    if (charCode > 31 && (charCode < 48 || charCode > 57) &&
    (acceptNegative ? charCode !== 45 : true)) {
      return $event.preventDefault()
    }
  }
  return true
}

export function stripCommas (value) {
  return value.replace(/,/g, '')
}

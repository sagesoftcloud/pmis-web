/***
 * File name: lineItemBudget.js
 *
 * Program description:
 * Field validations for the line item budget modal
 *
*/

import { required, requiredIf, minValue, maxLength } from 'vuelidate/lib/validators'

const alreadyListed = (vm) => (currentValue = '') => {
  const isAlreadyListed = vm.budgetArray.some((budget, budgetIndex) => {
    let itemType = budget.itemType ? budget.itemType.name : ''
    let itemName = budget.itemName || ''

    itemType = itemType.toLowerCase()
    itemName = itemName.toLowerCase()

    let addingItemType = vm.itemType ? vm.itemType.name : ''
    addingItemType = addingItemType.toLowerCase()

    return (itemName === currentValue.toLowerCase()) &&
      (itemType === addingItemType) &&
      budgetIndex !== vm.editIndex
  })

  return !isAlreadyListed
}

const fieldValidations = (vm) => ({
  itemType: {
    required
  },
  itemName: {
    required,
    alreadyListed: alreadyListed(vm),
    maxLength: maxLength(500)
  },
  quantity: {
    required,
    minValue: minValue(0.01)
  },
  unit: {
    maxLength: maxLength(36)
  },
  pshsFund: {
    required: requiredIf(() => {
      return !vm.otherFund && (vm.isLineItemBudget && !vm.isBOQ)
    }),
    minValue: minValue(vm.otherFund > 0 ? 0 : 1)
  },
  otherFund: {
    required: requiredIf(() => {
      return !vm.pshsFund && (vm.isLineItemBudget && !vm.isBOQ)
    }),
    minValue: minValue(vm.pshsFund > 0 ? 0 : 1)
  },
  amount: {
    required: requiredIf(() => {
      return !vm.amount && (vm.isLineItemBudget && vm.isBOQ)
    }),
    minValue: minValue(vm.amount > 0 ? 0 : 1)
  },
  actualExpenses: {
    required: requiredIf(() => {
      return !vm.actualExpenses && !vm.isLineItemBudget
    }),
    minValue: minValue(0.01)
  },
  remarks: {
    maxLength: maxLength(150)
  },
  expectedStartDate: {
    required: requiredIf(() => vm.isBOQ)
  },
  expectedCompletionDate: {
    required: requiredIf(() => vm.isBOQ)
  }
})

export default fieldValidations

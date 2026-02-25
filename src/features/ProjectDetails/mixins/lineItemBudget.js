/***
 * File name: lineItemBudget.js
 *
 * Program Description:
 * This file contains all the reusable functions for the
 * line item budget, bill of quantity, and
 * actual expenses
 *
 */

export default {
  methods: {
    $_lineItemBudget_sortArray (budgetArray = []) {
      budgetArray.sort((a, b) => {
        const aItemTypeName = a.itemType.name.toUpperCase()
        const bItemTypeName = b.itemType.name.toUpperCase()

        const aItemName = a.itemName.toUpperCase()
        const bItemName = b.itemName.toUpperCase()

        return aItemTypeName.localeCompare(bItemTypeName) || aItemName.localeCompare(bItemName)
      })
    },
    $_lineItemBudget_addItemTypeHeaders (budgetArray = [], isLineItemBudget, isBOQ) {
      const newBudgetArray = []

      budgetArray.forEach((val, index) => {
        const prevVal = (index - 1 > -1) ? budgetArray[`${index - 1}`] : null
        const currentVal = budgetArray[`${index}`]

        if (prevVal && (prevVal.itemType.name === currentVal.itemType.name)) {
          const findIndexHeader = newBudgetArray.findIndex(i => {
            return i.isHeader && i.itemTypeName === currentVal.itemType.name
          })
          const currentHeaderTotal = newBudgetArray[`${findIndexHeader}`].total
          const newHeader = getItemTypeHeader(val, currentHeaderTotal, isLineItemBudget, isBOQ)

          newBudgetArray.splice(findIndexHeader, 1, newHeader)

          newBudgetArray.push(currentVal)
        } else {
          const headerObj = getItemTypeHeader(val, 0, isLineItemBudget, isBOQ)

          newBudgetArray.push(headerObj)
          newBudgetArray.push(val)
        }
      })

      return newBudgetArray
    },
    $_lineItemBudget_getLineItemBudgetSchema (projectId, budgetArray = [], isLineItemBudget = true, isBOQ = false) {
      const reduced = budgetArray.reduce((acc, val) => {
        if (val.isHeader) {
          acc.push({
            itemType: val.itemTypeName,
            items: []
          })
        } else {
          const foundIndexItemType = acc.findIndex(i => i.itemType === (val.itemType && val.itemType.name))
          let data = {
            name: val.itemName,
            previousQuantity: val.previousQuantity,
            quantity: val.quantity,
            unit: val.unit,
            pshsFund: val.pshsFund || 0,
            otherFund: val.otherFund || 0,
            amount: val.amount || 0,
            actualExpenses: val.actualExpenses,
            remarks: val.remarks
          }

          if (isBOQ) {
            const startDatePropName = isLineItemBudget ? 'expectedStartDate' : 'actualStartDate'
            const completionDatePropName = isLineItemBudget ? 'expectedCompletionDate' : 'actualCompletionDate'

            data = {
              ...data,
              weightEquivalent: val.weightEquivalent,
              [`${startDatePropName}`]: val.expectedStartDate,
              [`${completionDatePropName}`]: val.expectedCompletionDate
            }
          }

          if (foundIndexItemType > -1) {
            acc[`${foundIndexItemType}`].items.push(data)
          }
        }

        return acc
      }, [])

      return isLineItemBudget ? {
        project: projectId,
        budgets: reduced
      } : {
        project: projectId,
        expenses: reduced
      }
    },
    $_lineItemBudget_checkIfValidCsv (item, isItemTypeInList) {
      const hasSameTypeAndName = i => {
        return this.budgetArray.some(budgetItem => {
          return budgetItem.itemType.name.toLowerCase() === i['Item Type'].toLowerCase().trim() &&
          budgetItem.itemName.toLowerCase() === i['Item Name'].toLowerCase().trim()
        })
      }

      const isInvalidDate = i => {
        const startDate = new Date(i['Expected Starting Date'])
        const completionDate = new Date(i['Expected Completion Date'])
        return startDate.getTime() > completionDate.getTime()
      }

      const hasExceededMaxChar = i => {
        return i.Remarks.length > 30 || i.Unit.length > 36
      }

      const isInvalidNumber = i => {
        const parsedNumber = parseFloat(i)
        const isValueInt = Number.isInteger(parsedNumber)
        if (isValueInt) {
          return (parsedNumber === 0) || !(/^\s*-?\d{1,7}\s*$/u).test(i)
        }
        return !(/^\d{1,7}\.?\d{0,2}?$/u).test(i)
      }

      const errorsArray = []

      if (!isItemTypeInList) {
        errorsArray.push({ error: 'Item type does not exist', itemName: item['Item Name'] })
      }

      if (hasSameTypeAndName(item)) {
        errorsArray.push({ error: 'Duplicate Item with same Item Type and Item Name', itemName: item['Item Name'] })
      }

      const checkedForCompleteValue = ['Enter Amount', 'Item Type', 'Quantity', 'Item Name', 'Expected Starting Date', 'Expected Completion Date']
      const isIncompleteValue = checkedForCompleteValue.some(colName => !item[`${colName}`])

      if (isIncompleteValue) {
        errorsArray.push({ error: 'Incomplete Value', itemName: item['Item Name'] || 'No item name' })
      }

      const checkedForNumValue = ['Quantity', 'Enter Amount']
      const isInvalidNumValue = checkedForNumValue.some(colName => isNaN(item[`${colName}`]) || isInvalidNumber(item[`${colName}`]))

      if (isInvalidDate(item) || hasExceededMaxChar(item) || isInvalidNumValue) {
        errorsArray.push({ error: 'Invalid Value', itemName: item['Item Name'] })
      }

      if (errorsArray.length) {
        this.errors = [...this.errors, ...errorsArray]
        return false
      }

      return true
    }
  }
}

const getItemTypeHeader = (val = {}, total = 0, isLineItemBudget, isBOQ) => {
  return {
    isHeader: true,
    itemTypeId: val.itemType._id,
    itemTypeName: val.itemType.name,
    total: computeTotal(total, val, isLineItemBudget, isBOQ) || 0
  }
}

const computeTotal = (currentTotal = 0, val = {}, isLineItemBudget = true, isBOQ = false) => {
  const quantity = parseFloat(val.quantity)
  const actualExpenses = parseFloat(val.actualExpenses || 0)

  if (isBOQ) {
    if (isLineItemBudget) {
      const amount = parseFloat(val.amount) || 0
      return currentTotal + (amount * quantity)
    } else {
      return currentTotal + (actualExpenses * quantity)
    }
  } else {
    if (isLineItemBudget) {
      const pshsFund = parseFloat(val.pshsFund) || 0
      const otherFund = parseFloat(val.otherFund) || 0
      return currentTotal + (pshsFund + otherFund)
    } else {
      return currentTotal + actualExpenses
    }
  }
}

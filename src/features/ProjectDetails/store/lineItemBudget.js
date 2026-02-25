/***
 * File name: lineItemBudget.js
 *
 * Program description:
 * State management for the line item budget in
 * the project module
 *
 * Code details in specific:
 * Initial state of the desired data to store is passed to initState
*/

import initState from '../../../store/utils'
import crud from '../../../rest/crud'

const state = {
  isAddEditModalOpened: false,
  isViewModalOpened: false,
  itemTypeItems: [],
  lineItemBudgetArray: [],
  lineItemBudgetId: '',
  isLineItemBudget: true,
  actualExpensesArray: [],
  budgetArray: [],
  actualExpensesId: '',
  isViewingInitialVersion: false,
  initialLineItemBudgetArray: [],
  isLineItemBudgetEdited: false,
  isBOQ: false,
  reloadGanttChart: false,
  infraLineItemBudgetArray: [],
  infraActualExpensesArray: [],
  showSCurve: false,
  infraGanttChartHeaders: []
}

const mutations = {
  ARRANGE_LINE_ITEM_BUDGET (state, { budgetArray = [], arrayName, isBOQ = false, isLineItemBudget }) {
    const newBudgetArray = []
    for (const budget of budgetArray) {
      newBudgetArray.push({
        isHeader: true,
        itemTypeName: budget.itemType,
        itemTypeId: budget._id,
        total: budget.subTotal
      })

      for (const item of budget.items) {
        let data = {
          itemType: { _id: budget._id, name: budget.itemType },
          itemName: item.name,
          quantity: item.quantity,
          unit: item.unit,
          pshsFund: item.pshsFund,
          otherFund: item.otherFund,
          previousQuantity: item.previousQuantity,
          amount: item.amount,
          actualExpenses: item.actualExpenses,
          total: item.total,
          remarks: item.remarks
        }

        if (isBOQ) {
          const startDate = isLineItemBudget ? item.expectedStartDate : item.actualStartDate
          const completionDate = isLineItemBudget ? item.expectedCompletionDate : item.actualCompletionDate

          data = {
            ...data,
            expectedStartDate: startDate,
            expectedCompletionDate: completionDate,
            weightEquivalent: item.weightEquivalent
          }
        }

        newBudgetArray.push(data)
      }
    }

    state[`${arrayName}`] = newBudgetArray
  },
  ADD_DATES_TO_INFRA_ARRAY (state, { arrayName, rowHeaderDates }) {
    state[`${arrayName}`] = state[`${arrayName}`].map(val => {
      const found = rowHeaderDates.find(({ _id }) => _id === val._id)
      const dates = found || {}

      return {
        ...val,
        ...dates
      }
    })
  },
  ADD_WEIGHT_EQUIVALENT_AND_PLAN_PERIODIC (state, payload) {
    const {
      arrayName,
      grandTotalAmount,
      headers,
      monthWidth,
      weekWidth,
      dateName
    } = payload
    const setBudgetArrayState = (budgetArrayName, date) => {
      state[`${budgetArrayName}`] = state[`${budgetArrayName}`].map(val => {
        let weightEquivalent = parseFloat(val.subTotal / grandTotalAmount)
        weightEquivalent *= 100
        weightEquivalent = parseFloat(weightEquivalent.toFixed(2))

        return {
          ...val,
          weightEquivalent,
          items:
            getItemsWithWeightEquivalentAndPlanPeriodic(
              val,
              weightEquivalent,
              headers,
              monthWidth,
              weekWidth,
              date
            )
        }
      })
    }
    if (Array.isArray(arrayName)) {
      arrayName.forEach((name, index) => {
        setBudgetArrayState(name, dateName[`${index}`])
      })
    } else {
      setBudgetArrayState(arrayName, dateName)
    }
  }
}

const actions = {
  async saveActualExpenses ({ dispatch, commit, state }, payload) {
    let data = null

    if (state.actualExpensesId) {
      const schema = { expenses: payload.schema.expenses }
      data = await crud('actualExpenses').update(state.actualExpensesId, schema)
    } else {
      data = await crud('actualExpenses').create(payload.schema)
    }
    const json = await data.json()

    if (data.ok) {
      const jsonExpenses = json.entry || json.updatedResult

      commit({
        type: 'ARRANGE_LINE_ITEM_BUDGET',
        arrayName: 'actualExpensesArray',
        budgetArray: jsonExpenses.expenses
      })

      commit({
        type: 'set',
        actualExpensesId: jsonExpenses._id
      })
    }

    dispatch('customDialog/showDialog', {
      isSuccess: data.ok,
      message: data.ok ? 'Actual expenses items added successfully.' : json.error,
      callback: data.ok ? payload.successCallback : () => {}
    }, { root: true })
  }
}

const getters = {
  getInfraLineItemBudgetArray: state => state.infraLineItemBudgetArray,
  getInfraActualExpensesArray: state => state.infraActualExpensesArray,
  getShowSCurve: state => state.showSCurve
}

const getItemsWithWeightEquivalentAndPlanPeriodic = (
  val, headerWeightEquivalent, headers = [], monthWidth = 200, weekWidth = 50,
  dateName = 'expected'
) => {
  const { items, subTotal, itemType } = val

  return items.map(item => {
    let weightEquivalent = item.total / subTotal
    weightEquivalent *= headerWeightEquivalent
    weightEquivalent = parseFloat(weightEquivalent.toFixed(2))

    const numberOfWeeks = getNumberOfWeeks(item, dateName)
    const offset = getOffset(item, headers, dateName)
    const offsetValue = (offset.beforeStartMonth * monthWidth) + (offset.startMonth * weekWidth)

    let planPeriodic = weightEquivalent / numberOfWeeks
    planPeriodic = parseFloat(planPeriodic.toFixed(2))

    const planPeriodicArray = getPlanPeriodicArray(numberOfWeeks, offsetValue, planPeriodic, weekWidth)

    return {
      ...item,
      weightEquivalent,
      numberOfWeeks,
      planPeriodic,
      planPeriodicArray,
      offset: offsetValue,
      itemType
    }
  })
}

const getNumberOfWeeks = (val, dateName = 'expected') => {
  const weekStartDates = [1, 8, 15, 22]
  const numberOfWeeksInAMonth = 4
  const monthsInAYear = 12

  let startDateArray = val[`${dateName}StartDate`] || ''
  startDateArray = startDateArray.split('-')

  let completionDateArray = val[`${dateName}CompletionDate`] || ''
  completionDateArray = completionDateArray.split('-')

  const sameYear = startDateArray[0] === completionDateArray[0]
  const sameMonth = startDateArray[1] === completionDateArray[1]
  const intStartDate = parseInt(startDateArray[2])
  const intCompletionDate = parseInt(completionDateArray[2])

  if (!startDateArray[0]) {
    return 0
  }

  if (sameYear && sameMonth) {
    const start = weekStartDates.findLastIndex(date => intStartDate >= date) + 1
    const completion = weekStartDates.findLastIndex(date => intCompletionDate >= date) + 1

    return completion - start + 1
  } else if (sameYear && !sameMonth) {
    const monthDifference = parseInt(completionDateArray[1]) - parseInt(startDateArray[1])

    let startMonthWeeks = weekStartDates.findLastIndex(date => intStartDate >= date)
    startMonthWeeks = startMonthWeeks === 3 ? 1 : numberOfWeeksInAMonth - startMonthWeeks
    const betweenMonthsWeeks = (monthDifference - 1) * numberOfWeeksInAMonth
    const lastMonthWeeks = weekStartDates.findLastIndex(date => intCompletionDate >= date) + 1

    return startMonthWeeks + betweenMonthsWeeks + lastMonthWeeks
  } else {
    // Not same year
    const yearDifference = parseInt(completionDateArray[0]) - parseInt(startDateArray[0])
    let betweenMonths = 0

    // Start month is less than completion month
    // Example: start month is October completion month is November
    if (startDateArray[1] < completionDateArray[1]) {
      betweenMonths = monthsInAYear * yearDifference
      betweenMonths += parseInt(completionDateArray[1] - startDateArray[1] - 1)
    } else if (startDateArray[1] === completionDateArray[1]) {
      // Start month is equal to completion month
      // Example: start month is October and completion month is October
      betweenMonths = monthsInAYear * (yearDifference - 1)
    } else {
      // Start month is greater than completion month
      // Example: start month is October completion month is February
      let startMonthWeeks = weekStartDates.findLastIndex(date => intStartDate >= date)
      startMonthWeeks = startMonthWeeks === 3 ? 1 : numberOfWeeksInAMonth - startMonthWeeks
      const lastMonthWeeks = weekStartDates.findLastIndex(date => intCompletionDate >= date) + 1
      const firstYearRemainingMonths = monthsInAYear - parseInt(startDateArray[1])
      const betweenYearRemainingMonths = monthsInAYear * (yearDifference - 1)
      const lastYearRemainingMonths = parseInt(completionDateArray[1]) - 1
      const sumOfRemainingMonths = firstYearRemainingMonths + betweenYearRemainingMonths + lastYearRemainingMonths

      return (sumOfRemainingMonths * numberOfWeeksInAMonth) + startMonthWeeks + lastMonthWeeks
    }

    return betweenMonths
  }
}

const getOffset = (val, headers = [], dateName = 'expected') => {
  const weekStartDates = [1, 8, 15, 22]

  let startDate = val[`${dateName}StartDate`]

  if (startDate) {
    startDate = startDate.split('-')
  } else {
    startDate = []
  }

  const foundIndex = headers.findIndex(header => {
    return (header.year === parseInt(startDate[0])) && header.number === startDate[1]
  })

  const startMonthOffset = weekStartDates.findLastIndex(date => date <= parseInt(startDate[2]))

  return {
    beforeStartMonth: foundIndex < 0 ? 0 : foundIndex,
    startMonth: startMonthOffset < 0 ? 0 : startMonthOffset
  }
}

const getPlanPeriodicArray = (numberOfWeeks, offset, planPeriodic, weekWidth) => {
  const offsetArray = []

  for (let i = 0; i < offset / weekWidth; i++) {
    offsetArray.push(0)
  }

  const periodicArray = []

  for (let i = 0; i < numberOfWeeks; i++) {
    periodicArray.push(planPeriodic)
  }

  return [...offsetArray, ...periodicArray]
}

export default initState(state, actions, mutations, getters)

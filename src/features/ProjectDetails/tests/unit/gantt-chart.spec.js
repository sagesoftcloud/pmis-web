import { createLocalVue, shallowMount } from '@vue/test-utils'
import Vuex from 'vuex'
import Vuetify from 'vuetify/lib'
import projectStore from '../../store/index'

import GanttChart from '../../components/GanttChart.vue'

let localVue
let vuetify
let store
let wrapper

beforeEach(() => {
  localVue = createLocalVue()
  localVue.use(Vuex)

  vuetify = new Vuetify()

  store = new Vuex.Store({
    modules: {
      project: {
        state: {
          ...projectStore.state,
          expectedStartDate: '2022-08-21',
          expectedCompletionDate: '2023-02-05',
          actualStartDate: null,
          actualCompletionDate: null,
          tasks: [
            {
              expectedStartDate: '2022-08-28',
              expectedCompletionDate: '2022-10-05',
              actualStartDate: null,
              actualCompletionDate: null
            },
            {
              expectedStartDate: '2022-08-18',
              expectedCompletionDate: '2022-09-21',
              actualStartDate: '2022-08-22',
              actualCompletionDate: '2022-08-22'
            },
            {
              expectedStartDate: '2022-08-27',
              expectedCompletionDate: '2023-01-10',
              actualStartDate: '2022-08-22',
              actualCompletionDate: null
            }
          ]
        },
        actions: projectStore.actions,
        getters: projectStore.getters,
        mutations: projectStore.mutations,
        namespaced: true
      }
    }
  })

  wrapper = shallowMount(GanttChart, {
    localVue,
    vuetify,
    store
  })
})

describe('Change ganttChartValue state', () => {
  it('displays Expected and Actual Timeline', () => {
    const ganttChartValue = wrapper.find('#gantt-chart-value')
    expect(ganttChartValue.text()).toEqual('Expected and Actual Timeline')
  })

  it('displays Expected Timeline', async () => {
    const ganttChartValue = wrapper.find('#gantt-chart-value')
    await wrapper.vm.onGanttChartChange('Expected')

    expect(ganttChartValue.text()).toEqual('Expected Timeline')
  })

  it('displays Actual Timeline', async () => {
    const ganttChartValue = wrapper.find('#gantt-chart-value')
    await wrapper.vm.onGanttChartChange('Actual')

    expect(ganttChartValue.text()).toBe('Actual Timeline')
  })
})

describe('Expected gantt chart', () => {
  beforeEach(async () => {
    await wrapper.vm.onGanttChartChange('Expected')
  })

  it('has correct Expected Task 0 gantt chart', async () => {
    // task expected start date: 2022-08-28
    // task expected completion date: 2022-10-05

    const ganttChart = wrapper.find('#task-0')
    const style = ganttChart.element.style

    expect(style._values['margin-left']).toEqual('180px')
    expect(style._values.width).toContain('255.71')
  })

  it('has correct Expected Task 1 gantt chart', async () => {
    // Expected start date: 2022-08-18
    // Expected completion date: 2022-09-21

    const ganttChart = wrapper.find('#task-1')
    const style = ganttChart.element.style

    expect(style._values['margin-left']).toContain('121.42')
    expect(style._values.width).toContain('228.57')
  })

  it('has correct Expected Task 2 gantt chart', async () => {
    // Expected start date: 2022-08-27
    // Expected completion date: 2023-01-10

    const ganttChart = wrapper.find('#task-2')
    const style = ganttChart.element.style

    expect(style._values['margin-left']).toEqual('175px')
    expect(style._values.width).toContain('896.42')
  })
})

describe('Actual gantt chart', () => {
  beforeEach(async () => {
    await wrapper.vm.onGanttChartChange('Actual')
  })

  it('has correct Actual task 0 gantt chart', async () => {
    // Actual start date: null
    // Actual completion date: null

    const ganttChart = wrapper.find('#task-0')
    const style = ganttChart.element.style

    expect(style._values['margin-left']).toEqual('0px')
    expect(style._values.width).toEqual('0px')
  })

  it('has correct Actual task 1 gantt chart', async () => {
    // Actual start date: 2022-08-22
    // Actual completion date: 2022-08-22

    const ganttChart = wrapper.find('#task-1')
    const style = ganttChart.element.style

    expect(style._values['margin-left']).toEqual('150px')
    expect(style._values.width).toEqual('5px')
  })

  it('has approximately correct Actual task 2 gantt chart', async () => {
    // Actual start date: 2022-08-22
    // Actual completion date: null

    function monthDiff (d1, d2) {
      let months = (d2.getFullYear() - d1.getFullYear()) * 12
      months -= d1.getMonth()
      months += d2.getMonth() - 1
      return months <= 0 ? 0 : months
    }

    const startDateValue = 50
    const actualStartDate = wrapper.vm.$store.state.project.tasks[2].actualStartDate

    // Actual completion date is null so it uses the current date
    const actualCompletionDate = new Date()
    const isoActualCompletionDate = actualCompletionDate.toISOString().slice(0, 10)
    const isoArr = isoActualCompletionDate.split('-')

    let monthDifference = monthDiff(new Date(actualStartDate), actualCompletionDate)
    monthDifference = monthDifference * wrapper.vm.$data.headerWidth

    // Doesn't include the value of the actual completion date week
    let completionDateMonthValue = wrapper.vm.getWeek(isoArr[2])
    completionDateMonthValue = (completionDateMonthValue - 1) * wrapper.vm.$data.weekWidth

    const ganttChart = wrapper.find('#task-2')
    const style = ganttChart.element.style

    const minWidth = startDateValue + monthDifference + completionDateMonthValue
    const width = parseFloat(style._values.width.slice(0, -2))

    const correctWidth =
      width > minWidth && width <= minWidth + wrapper.vm.$data.weekWidth

    expect(style._values['margin-left']).toEqual('150px')
    expect(correctWidth).toBe(true)
  })
})

describe('Expected and Actual gantt chart', () => {
  beforeEach(async () => {
    await wrapper.vm.$store.commit({
      type: 'project/set',
      shouldLoadGanttChart: true
    })
  })

  it('has correct Task 0 gantt chart', () => {
    // task expected start date: 2022-08-28
    // task expected completion date: 2022-10-05
    // task actual start date: null
    // task actual completion date: null

    const task0 = wrapper.find('#task-0-0')
    const style0 = task0.element.style

    expect(style0._values['margin-left']).toEqual('180px')
    expect(style0._values['min-width']).toContain('255.71')
    expect(style0._values['max-width']).toContain('255.71')
    expect(style0._values['background-color']).toEqual('rgb(218, 236, 255)') // Expected color
  })

  it('has correct Task 1 gantt chart', () => {
    // task expected start date: 2022-08-18
    // task expected completion date: 2022-09-21
    // task actual start date: 2022-08-22
    // task actual completion date: 2022-08-22

    const task0 = wrapper.find('#task-1-0')
    const style0 = task0.element.style

    // Expected
    expect(style0._values['margin-left']).toContain('121.42')
    expect(style0._values['min-width']).toContain('28.57')
    expect(style0._values['max-width']).toContain('28.57')
    expect(style0._values['background-color']).toEqual('rgb(218, 236, 255)') // Expected color

    const task1 = wrapper.find('#task-1-1')
    const style1 = task1.element.style

    // Overlapping dates
    expect(style1._values['margin-left']).toEqual('0px')
    expect(style1._values['min-width']).toEqual('5px')
    expect(style1._values['max-width']).toEqual('5px')
    expect(style1._values['background-color']).toEqual('rgb(227, 201, 242)') // Overlapping color

    const task2 = wrapper.find('#task-1-2')
    const style2 = task2.element.style

    // Expected again
    expect(style2._values['margin-left']).toEqual('0px')
    expect(style2._values['min-width']).toEqual('195px')
    expect(style2._values['max-width']).toEqual('195px')
    expect(style2._values['background-color']).toEqual('rgb(218, 236, 255)') // Expected color
  })
})

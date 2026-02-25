<!--
- File name: RemainingBudgetChart.vue
-
- Program description:
- Component for displaying the remaining budget
- doughnut chart in the view project page
-->

<template>
  <v-row
    class="mt-2"
    align="center"
    justify="center"
  >
    <v-col
      cols="6"
      class="d-flex justify-end"
    >
      <div :class="`chartBox ${$vuetify.breakpoint.name === 'xl' ? 'pa-5' : 'pa-0'}`">
        <canvas
          id="budgetChart"
        />
      </div>
    </v-col>
    <v-col
      cols="6"
      class="px-0 ml-n-5"
    >
      <v-card
        class="overflow-visible"
        flat
      >
        <v-card-text
          style="width: 150%"
          class="px-0"
        >
          <v-list-item
            v-if="chartExpenses"
            class="pa-0 ml-4"
          >
            <v-list-item-content>
              <v-list-item-title class="text-caption mb-1">
                <v-icon color="#B6E9FF">
                  mdi-circle
                </v-icon>
                {{ chartListInfo.totalExpensesPercent }} Actual Expenses
              </v-list-item-title>
              <v-list-item-title class="text-caption mb-1">
                <v-icon color="#017EFA">
                  mdi-circle
                </v-icon>
                {{ parseFloat(chartListInfo.remainingBudgetPercent).toFixed(2) }} Remaining Budget
              </v-list-item-title>
              <v-list-item-title class="font-weight-medium mb-1 mt-4">
                Contract Amount: {{ formatNumberWithCommas(chartListInfo.totalBudget) }}
              </v-list-item-title>
              <v-list-item-title class="font-weight-medium mb-1">
                Total Expenses: {{ formatNumberWithCommas(chartListInfo.totalExpenses) }}
              </v-list-item-title>
              <v-list-item-title class="text-h6 mb-1 text-wrap">
                Remaining Budget: {{ formatNumberWithCommas(chartListInfo.remainingBudget) }}
              </v-list-item-title>
              <v-list-item-title
                v-if="chartListInfo.isExpensesExceededBudget"
                class="text-h6 mb-1 text-wrap"
              >
                <span class="red--text">Exceed Expenses:</span> {{ formatNumberWithCommas(chartListInfo.exceedExpenses) }}
              </v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import Chart from 'chart.js/auto'
import crud from '../../../rest/crud'
import { mapFields } from 'vuex-map-fields'
import { formatNumberWithCommas } from '@/utils/helpers'

export default {
  name: 'RemainingBudgetChart',
  props: { },
  data: () => ({
    chartContainer: null,
    chartExpenses: null,

    chartData: {
      labels: ['Actual Expenses', 'Remaining Budget'],
      datasets: [{
        label: '',
        data: [0, 100],
        backgroundColor: [
          '#B6E9FF',
          '#017EFA'
        ],
        borderWidth: 0,
        cutout: '70%',
        rotation: 90
      }]
    }
  }),
  computed: {
    ...mapFields('project', ['shouldLoadBudgetChart']),
    chartListInfo () {
      const {
        totalBudget, totalExpenses, remainingBudget,
        isExpensesExceededBudget, exceedExpenses,
        remainingBudgetPercent, totalExpensesPercent
      } = this.chartExpenses
      return {
        totalBudget: totalBudget || 0,
        totalExpenses: totalExpenses || 0,
        remainingBudget: remainingBudget || 0,
        remainingBudgetPercent: `${totalBudget ? remainingBudgetPercent : 0}%`,
        totalExpensesPercent: `${totalExpensesPercent || 0}%`,
        isExpensesExceededBudget,
        exceedExpenses
      }
    },
    chartCenterText () {
      const {
        chartData: { datasets: [dataset], labels },
        chartExpenses: { totalExpensesPercent, remainingBudgetPercent, totalBudget }
      } = this
      dataset.data = [totalExpensesPercent, parseFloat(remainingBudgetPercent).toFixed(2)]
      return {
        id: 'chartCenterText',
        beforeDraw (chart, args, options) {
          const { ctx, chartArea: { width, height } } = chart
          const horizontalPosition = width / 2
          const percentageVerticalPosition = height / 2
          const labelVerticalPosition = percentageVerticalPosition + 16
          const chartNumber = `${totalBudget ? dataset.data[1] : 0}%`
          const chartLabel = `${totalBudget ? labels[1] : 'No Budget'}`
          const percentageFontSize = horizontalPosition / 4
          const percentageLabelFontSize = horizontalPosition / 8

          ctx.save()
          ctx.font = `bold ${percentageFontSize}px ${options.fontFamily}`
          ctx.textAlign = 'center'
          ctx.fillStyle = options.fontColor
          ctx.fillText(chartNumber, horizontalPosition, percentageVerticalPosition)
          ctx.font = `bold ${percentageLabelFontSize}px ${options.fontFamily}`
          ctx.fillText(chartLabel, horizontalPosition, labelVerticalPosition)
        }
      }
    },
    chartConfig () {
      const {
        chartExpenses: { totalBudget, remainingBudgetPercent },
        chartData: { datasets: [dataset] }
      } = this

      if (!totalBudget) {
        dataset.backgroundColor[1] = '#B6E9FF'
      }

      return {
        type: 'doughnut',
        data: this.chartData,
        options: {
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: false,
              callbacks: {
                label: function (tooltipItem) {
                  const label = `${tooltipItem.label} ${tooltipItem.parsed}%`
                  return label
                }
              }
            },
            chartCenterText: {
              fontColor: (remainingBudgetPercent && totalBudget) ? 'black' : 'rgba(224, 12, 48, 0.8)',
              fontFamily: 'sans-serif'
            }
          }
        },
        plugins: [this.chartCenterText]
      }
    },
    id () {
      return this.$route.params.id
    }
  },
  watch: {
    async shouldLoadBudgetChart (newVal) {
      if (newVal) {
        await this.getData()
        this.$store.commit({
          type: 'project/set',
          shouldLoadBudgetChart: false
        })
      }
    },
    chartExpenses (newValue) {
      if (newValue) {
        this.mountChart()
      }
    }
  },
  async created () {
    await this.getData()
  },
  methods: {
    formatNumberWithCommas,
    async getData () {
      const data = await crud('project').read(this.id, 'remainingBudget')
      if (data.ok) {
        this.chartExpenses = data.entry
      } else {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: data.ok,
          message: data.error,
          callback: () => {}
        })
      }
    },
    mountChart () {
      if (this.chartContainer) {
        this.chartContainer.destroy()
      }
      const chart = new Chart(
        document.getElementById('budgetChart'),
        this.chartConfig
      )
      this.chartContainer = chart
    }
  }
}
</script>

<style scoped>
.chartBox {
  width: 80%;
  aspect-ratio: 1 / 1;
}
</style>

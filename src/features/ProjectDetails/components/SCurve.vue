<!--
- File name: SCurve.vue
-
- Program description:
- Component for displaying a
- S-Curve in a project's
- Gantt Chart
-->

<template>
  <v-container
    class="container-curve pa-0 mr-0 overflow-x"
    :style="{
      position: 'relative',
      marginLeft: `${sCurveProperties.offsetWidth}px`
    }"
  >
    <div
      :style="{
        'z-index': 3,
        position: 'absolute',
        minWidth: `${sCurveProperties.width}px`,
        maxWidth: `${sCurveProperties.width}px`,
        minHeight: `${sCurveProperties.height}px !important`,
        maxHeight: `${sCurveProperties.height}px !important`
      }"
    >
      <canvas id="myChart" />
    </div>
  </v-container>
</template>

<script>
import { Chart } from 'chart.js'

import { mapGetters } from 'vuex'

export default {
  name: 'SCurve',
  props: {
    cumulative: {
      type: Array,
      default: () => []
    },
    actualCumulative: {
      type: Array,
      default: () => []
    },
    sCurveProperties: {
      type: Object,
      default: () => {}
    }
  },
  data: () => ({
    myChart: null
  }),
  computed: {
    ...mapGetters('lineItemBudget', {
      showSCurve: 'getShowSCurve'
    }),
    lineColor () {
      const color = !this.actualCumulative.length ? 'rgba(45, 169, 240, 0.9)' : 'rgba(84, 142, 135, 0.9)'
      return color
    }
  },
  watch: {
    showSCurve (newVal) {
      if (newVal) {
        this.displaySCurve()
        this.$store.commit({
          type: 'lineItemBudget/set',
          showSCurve: false
        })
      }
    }
  },
  methods: {
    displaySCurve () {
      if (this.myChart) {
        this.myChart.destroy()
      }

      const ctx = document.getElementById('myChart').getContext('2d')
      this.myChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.cumulative,
          datasets: [
            {
              label: '',
              data: this.cumulative,
              backgroundColor: this.lineColor,
              fill: false,
              borderWidth: 1,
              borderColor: this.lineColor
            },
            {
              label: '',
              data: this.actualCumulative,
              backgroundColor: 'rgba(99, 156, 217, 0.9)',
              fill: false,
              borderWidth: 1,
              borderColor: 'rgba(99, 156, 217, 0.9)'
            }
          ]
        },
        options: {
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: true,
              displayColors: false,
              callbacks: {
                title: () => {},
                label: (tooltipItem) => `${tooltipItem.parsed.y.toFixed(2)}%`
              }
            }
          },
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              grid: {
                display: false,
                drawBorder: false
              },
              ticks: {
                display: false
              }
            },
            y: {
              grid: {
                beginAtZero: true,
                display: false,
                drawBorder: false
              },
              ticks: {
                display: false
              }
            }
          }
        }
      })
    }
  }
}
</script>

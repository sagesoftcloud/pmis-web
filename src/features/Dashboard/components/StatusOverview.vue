<!--
- File name: StatusOverview.vue
-
- Program description:
- This component displays a bar chart
- and a count of projects that are
- not yet started, active, suspended, on-hold
- completed, terminated, and overdue
-->

<template>
  <v-container>
    <v-card
      class="pa-10"
      elevation="0"
    >
      <v-card-title class="px-0">
        Status Overview
      </v-card-title>
      <v-row>
        <v-col cols="8">
          <div
            class="chart-box"
            :style="chartHeight"
          >
            <canvas
              id="myChart"
            />
          </div>
        </v-col>
        <v-col
          class="caption"
          cols="4"
        >
          <v-container
            fill-height
            fluid
          >
            <v-row
              dense
              class="d-flex flex-column align-end"
            >
              <v-col
                v-for="count in dashboardCount"
                :key="count.name"
                cols="12"
                xl="8"
                class="py-lg-2 py-xl-4 mr-12 d-flex flex-column align-end"
              >
                <v-card
                  :min-width="dashboardCountWidth"
                  :max-width="dashboardCountWidth"
                  elevation="5"
                >
                  <v-card-title class="pa-0">
                    <div class="px-lg-2 px-xl-4">
                      <v-avatar
                        :color="count.color"
                        :size="avatarSize"
                      >
                        <v-icon dark>
                          {{ count.icon }}
                        </v-icon>
                      </v-avatar>
                    </div>
                    <div class="d-flex flex-column py-lg-1 py-xl-2">
                      <span class="text-h5 font-weight-black">
                        {{ statusOverview[`${count.value}`].total }}
                      </span>
                      <span class="text-caption grey--text text-capitalize">
                        {{ count.name }}
                      </span>
                    </div>
                  </v-card-title>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script>
import { Chart, BarController, BarElement, CategoryScale, LinearScale } from 'chart.js'
import { mapGetters } from 'vuex'

export default {
  name: 'StatusOverview',
  data: () => ({
    myChart: null,
    dashboardCount: [
      { name: 'Not Yet Started', value: 'notYetStarted', icon: 'mdi-timer-remove-outline', color: 'blue' },
      { name: 'Active', value: 'active', icon: 'mdi-progress-clock', color: 'green' },
      { name: 'Suspended', value: 'suspended', icon: 'mdi-hand-back-right', color: 'yellow' },
      { name: 'On-hold', value: 'onHold', icon: 'mdi-alert-octagon-outline', color: 'yellow darken-2' },
      { name: 'Completed', value: 'completed', icon: 'mdi-checkbox-marked-circle-outline', color: 'cyan' },
      { name: 'Terminated', value: 'terminated', icon: 'mdi-close-octagon-outline', color: 'red' },
      { name: 'Overdue', value: 'overdue', icon: 'mdi-clock-alert-outline', color: 'red darken-1' }
    ]
  }),
  computed: {
    ...mapGetters('dashboard', {
      statusOverview: 'getStatusOverview'
    }),
    avatarSize () {
      return 35
    },
    dashboardCountWidth () {
      return this.$vuetify.breakpoint.name !== 'xl' ? '150px' : '180px'
    },
    chartHeight () {
      return `height: ${this.$vuetify.breakpoint.name !== 'xl' ? '500px' : '750px'}`
    }
  },
  watch: {
    statusOverview (newVal) {
      const { notYetStarted, active, onHold, completed, suspended, terminated, overdue } = newVal

      if (this.myChart) {
        this.myChart.destroy()
      }

      const ctx = document.getElementById('myChart').getContext('2d')
      this.myChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Not Yet Started', 'Active', 'On-hold', 'Completed', 'Suspended', 'Terminated', 'Overdue'],
          datasets: [{
            label: '',
            data: [
              notYetStarted.percentage,
              active.percentage,
              onHold.percentage,
              completed.percentage,
              suspended.percentage,
              terminated.percentage,
              overdue.percentage
            ],
            backgroundColor: '#5BAAEC',
            borderColor: '#5BAAEC',
            borderWidth: 1,
            borderRadius: 5,
            borderSkipped: false,
            barPercentage: 0.7
          }]
        },
        options: {
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: false
            }
          },
          layout: {
            padding: {
              top: 15
            }
          },
          maintainAspectRatio: false,
          scales: {
            x: {
              grid: {
                display: false,
                drawBorder: false
              },
              ticks: {
                color: 'black'
              }
            },
            y: {
              grid: {
                beginAtZero: true,
                display: false,
                drawBorder: false
              },
              ticks: {
                color: 'black',
                font: {
                  weight: 'bold'
                }
              },
              suggestedMin: 0,
              suggestedMax: 100
            }
          },
          transitions: {
            active: {
              animation: {
                duration: 0
              }
            }
          },
          animation: {
            onComplete: function () {
              const chartInstance = this
              const ctx = chartInstance.ctx

              this.data.datasets.forEach(function (dataset, i) {
                const meta = chartInstance._metasets[0]

                meta.data.forEach(function ({ x, y }, index) {
                  if (dataset.data[`${index}`] > 0) {
                    var data = dataset.data[`${index}`]
                    ctx.textAlign = 'center'
                    ctx.fillText(`${data}%`, x, y - 5)
                  }
                })
              })
            }
          }
        }
      })
    }
  },
  beforeCreate () {
    Chart.register(BarController, BarElement, CategoryScale, LinearScale)
  }
}
</script>
<style scoped>
.chart-box {
  width: 100%;
  padding: 20px;
}
</style>

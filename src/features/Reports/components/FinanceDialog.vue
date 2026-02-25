<!--
- File name: FinanceDialog.vue
- Program description:
- this modal allows the user to
- download a table of finance
- of projects in both PDF and CSV format
-
-->

<template>
  <v-row justify="center">
    <v-dialog
      v-model="showDialog"
      persistent
      max-width="800px"
    >
      <v-card
        min-height="300px"
        :loading="loading"
      >
        <v-toolbar
          dense
          flat
        >
          <v-spacer />
          <v-btn
            icon
            @click="resetFilter(), showDialog = false"
          >
            <v-icon>
              mdi-close
            </v-icon>
          </v-btn>
        </v-toolbar>
        <v-container class="px-10 pt-0">
          <v-toolbar
            width="500"
            flat
            class="mt-n8"
          >
            <v-toolbar-title class="text-h5 font-weight-black text-capitalize">
              {{ reportType }}
            </v-toolbar-title>
            <v-spacer />
          </v-toolbar>
          <v-row class="px-10">
            <v-col
              class="pt-0"
              cols="8"
            >
              <DateRangePicker
                ref="dates"
                v-model="dates"
                :error-messages="genericError('dateRangeText','range of dates')"
                placeholder="Select date range."
                :has-range-limit="false"
                :disabled="isYearQuarterFilter"
                @blur="$v.$reset()"
                @menu="(menuState) => menu = menuState"
              />
            </v-col>
            <v-col cols="4">
              <v-menu offset-y>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                    :disabled="disableDownload"
                    color="green"
                    width="100%"
                    class="white--text"
                    v-bind="attrs"
                    v-on="on"
                  >
                    DOWNLOAD
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item
                    link
                    @click="download('pdf')"
                  >
                    <v-list-item-title>
                      Export to PDF
                    </v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    link
                    @click="download('csv')"
                  >
                    <v-list-item-title>
                      Export to CSV
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </v-col>
            <v-col
              class="pt-0"
              cols="12"
            >
              <p class="font-weight-medium">
                Filter by year and quarter only.
              </p>
            </v-col>
            <v-col
              class="pt-0"
              cols="6"
            >
              <v-select
                v-model="year"
                label="Year"
                :items="years"
                outlined
                :disabled="isDateRangeFilter"
                :loading="isYearsLoading"
                clearable
                :error-messages="genericError('year','year')"
                @change="$v.year.$touch()"
                @click:clear="quarter = null"
              />
            </v-col>
            <v-col
              class="pt-0"
              cols="6"
            >
              <v-select
                v-model="quarter"
                label="Quarter"
                :items="quarters"
                outlined
                :disabled="isDateRangeFilter || !year"
                clearable
                :error-messages="genericError('quarter','quarter')"
                @change="$v.quarter.$reset()"
              />
            </v-col>
            <v-col
              class="pt-0"
              cols="12"
            >
              <v-select
                label="Campus"
                multiple
                clearable
                item-text="name"
                :items="campusItems"
                :value="campus"
                :menu-props="{
                  offsetY: true
                }"
                :error-messages="genericError('campus','Campus')"
                @click:clear="onClearFilter('campus')"
              >
                <template #item="{ item }">
                  <v-checkbox
                    class="checkbox ma-0 py-2"
                    :value="item.isSelectAll ? selectAll.campus : campus.includes(item._id)"
                    :label="item.name"
                    :ripple="false"
                    @change="onChangeFilter('campus', item, $event)"
                  />
                </template>
                <template #selection>
                  {{ getFilterValue('campus') }}
                </template>
              </v-select>
            </v-col>
            <v-col
              class="pt-0"
              cols="12"
            >
              <v-select
                label="Project Status"
                multiple
                clearable
                :items="projectStatusItems"
                :value="projectStatus"
                :menu-props="{
                  offsetY: true
                }"
                :error-messages="genericError('projectStatus','Project Status')"
                @click:clear="onClearFilter('projectStatus')"
              >
                <template #item="{ item }">
                  <v-checkbox
                    class="checkbox ma-0 py-2"
                    :value="item.isSelectAll ? selectAll.projectStatus : projectStatus.includes(item._id)"
                    :label="item.name"
                    @change="onChangeFilter('projectStatus', item, $event)"
                  />
                </template>
                <template #selection>
                  {{ getFilterValue('projectStatus') }}
                </template>
              </v-select>
            </v-col>
            <v-col
              class="pt-0"
              cols="12"
            >
              <v-select
                label="Finance Status"
                multiple
                clearable
                :items="financeStatusItems"
                :value="financeStatus"
                :menu-props="{
                  offsetY: true
                }"
                :error-messages="genericError('financeStatus','Finance Status')"
                @click:clear="onClearFilter('financeStatus')"
              >
                <template #item="{ item }">
                  <v-checkbox
                    class="checkbox ma-0 py-2"
                    :value="item.isSelectAll ? selectAll.financeStatus : financeStatus.includes(item._id)"
                    :label="item.name"
                    @change="onChangeFilter('financeStatus', item, $event)"
                  />
                </template>
                <template #selection>
                  {{ getFilterValue('financeStatus') }}
                </template>
              </v-select>
            </v-col>
          </v-row>
        </v-container>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import crud from '../../../rest/crud'
import { validationMixin, validationErrors } from '@/utils/validations'
import financeValidations from '../validations/financeValidations'
import DateRangePicker from './DateRangePicker.vue'
import { downloadCsv, downloadPdfTable } from '../reportHelper'
import { capitalize, formatNumberWithCommas } from '@/utils/helpers'
import moment from 'moment'

moment.defaultFormat = 'YYYY-MM-DD'

export default {
  name: 'FinanceDialog',
  components: { DateRangePicker },
  mixins: [
    validationMixin
  ],
  props: {
    value: {
      type: Boolean,
      default: false
    },
    reportType: {
      type: String,
      default: undefined
    }
  },
  data: () => ({
    loading: false,
    isYearsLoading: true,
    menu: false,
    columns: [
      { title: 'Project Name', dataKey: 'projectTitle' },
      { title: 'Project Type', dataKey: 'projectType' },
      { title: 'Date Created', dataKey: 'dateCreated' },
      { title: 'Campus', dataKey: 'campus' },
      { title: 'Project Status', dataKey: 'projectStatus' },
      { title: 'Finance Status', dataKey: 'financeStatus' },
      { title: 'Approved Proposed Budget', dataKey: 'approvedProposedBudget' },
      { title: 'Obligated Amount', dataKey: 'obligatedAmount' },
      { title: 'Actual Disbursement', dataKey: 'actualDisbursement' },
      { title: 'Unpaid Obligation', dataKey: 'unpaidObligation' }
    ],
    dates: [],
    years: [],
    year: null,
    quarter: null,
    campus: [],
    projectStatus: [],
    financeStatus: [],
    campusItems: [],
    selectAll: {
      campus: false,
      projectStatus: false
    },
    selectAllItem: { name: 'Select All', isSelectAll: true }
  }),
  computed: {
    ...validationErrors,
    showDialog: {
      get () {
        return this.value
      },
      set (val) {
        this.$emit('input', val)
      }
    },
    dateRangeText: {
      get () {
        return this.dates.join(' to ')
      },
      set (val) {
        return val
      }
    },
    quarters () {
      return [
        'Quarter One',
        'Quarter Two',
        'Quarter Three',
        'Quarter Four'
      ]
    },
    projectStatusItems () {
      const items = [
        'Not Yet Started',
        'Active',
        'On Hold',
        'Overdue',
        'Suspended',
        'Terminated',
        'Completed'
      ]
      return [this.selectAllItem, ...items.map(item => { return { _id: item, name: item, isSelectAll: false } })]
    },
    financeStatusItems () {
      const items = [
        'For Budget',
        'For Accounting',
        'For Cashier',
        'Completed'
      ]
      return [this.selectAllItem, ...items.map(item => { return { _id: item, name: item, isSelectAll: false } })]
    },
    isDateRangeFilter () {
      return this.dates.length > 0
    },
    isYearQuarterFilter () {
      return this.year !== null || this.quarter !== null
    },
    areFilterFieldsEmpty () {
      return this.year === null && this.quarter === null && this.dates.length === 0
    },
    disableDownload () {
      return this.menu
    }
  },
  watch: {
    showDialog (val) {
      if (val) this.setYears()
      else this.resetFilter()
    }
  },
  created () {
    this.getCampusItems()
  },
  methods: {
    formatNumberWithCommas,
    capitalize,
    calculateTotal (items, field) {
      return items.reduce((total, itemGroup) => {
        return total + itemGroup.items.reduce((groupTotal, item) => {
          return groupTotal + parseFloat(item[`${field}`] || 0)
        }, 0)
      }, 0)
    },
    async download (type) {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const payload = this.isDateRangeFilter ? {
          dateFrom: this.dates[0],
          dateTo: this.dates[1]
        } : {
          year: this.year,
          quarter: this.quarter ? (this.quarters.findIndex(item => item === this.quarter) + 1).toString() : ''
        }
        payload.campus = this.selectAll.campus ? [] : this.campus
        payload.projectStatus = this.selectAll.projectStatus ? [] : this.projectStatus
        payload.financeStatus = this.selectAll.financeStatus ? [] : this.financeStatus

        const resp = await crud('report/finance').create(payload)
        const reports = (await resp.json()).result

        if (reports && reports.length) {
          const reportTitle = this.capitalize(this.reportType)
          const filterTitle = this.isDateRangeFilter ? this.dates.join('_to_')
            : this.quarter ? `${this.quarter}_of_${this.year}`
              : this.year
          const container = {
            csv: () => {
              const fileName = `[PSHS_PMIS]${reportTitle}_Report_${filterTitle}`
              const contents = (data) => ([
                data.projectTitle,
                data.projectType,
                data.dateCreated,
                data.campus,
                data.projectStatus,
                data.financeStatus,
                this.formatNumberWithCommas(data.approvedProposedBudget, true),
                this.formatNumberWithCommas(data.obligatedAmount, true),
                this.formatNumberWithCommas(this.calculateTotal(data.obligatedItem, 'gross'), true),
                this.formatNumberWithCommas(this.calculateTotal(data.obligatedItem, 'unpaidObligation'), true)
              ])

              const headers = [
                this.columns.map(({ title }) => title)
              ]
              const options = {
                fileName,
                headers,
                contents
              }
              downloadCsv(reports, options)
            },
            pdf: () => {
              const columns = this.columns
              const fileName = `[PSHS_PMIS]${reportTitle}_Report_${filterTitle}`
              const options = {
                jspdfOptions: { orientation: 'landscape', unit: 'pt', format: [612, 1008] }
              }
              const title = {
                label: `${reportTitle} Report`,
                x: 40,
                y: 50
              }
              const columnStyles = {
                finance: {
                  0: { cellWidth: 100 },
                  9: { cellWidth: 100 }
                }
              }
              const fontSize = 12

              const updatedReportData = reports.map(data => ({
                projectTitle: data.projectTitle,
                dateCreated: data.dateCreated,
                campus: data.campus,
                projectStatus: data.projectStatus,
                projectType: data.projectType,
                financeStatus: data.financeStatus,
                approvedProposedBudget: this.formatNumberWithCommas(data.approvedProposedBudget, true),
                obligatedAmount: this.formatNumberWithCommas(data.obligatedAmount, true),
                actualDisbursement: this.formatNumberWithCommas(this.calculateTotal(data.obligatedItem, 'gross'), true),
                unpaidObligation: this.formatNumberWithCommas(this.calculateTotal(data.obligatedItem, 'unpaidObligation'), true)
              }))
              downloadPdfTable(options, columns, updatedReportData, fileName, title, columnStyles, fontSize)
            }
          }
          this.loading = false
          container[`${type}`]()
        }

        const hasReport = reports && reports.length
        const successCallback = () => {
          this.resetFilter()
          this.showDialog = false
        }
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: hasReport,
          message: hasReport ? 'The file has been downloaded successfully.' : resp.error || 'No reports found.',
          callback: hasReport ? successCallback : () => {
            this.loading = false
          }
        })
      }
    },
    async setYears () {
      const resp = await crud('finance/years/active').read()
      this.years = resp
      this.isYearsLoading = false
    },
    resetFilter () {
      this.dates = []
      this.year = null
      this.quarter = null
      this.status = null
      this.years = []
      this.$v.$reset()
    },
    async getCampusItems () {
      const { entries } = await crud('campus').list({ count: 1000000, extQuery: 'sortBy=name' })
      this.campusItems = [this.selectAllItem, ...entries.map(item => { return { ...item, isSelectAll: false } })]
    },
    onChangeFilter (field, item, value) {
      const { isSelectAll, _id } = item
      if (isSelectAll) {
        if (value) {
          this[`${field}`] = this[`${field}Items`].filter(item => !item.isSelectAll).map(item => item._id)
        } else {
          this[`${field}`] = []
        }
        this.selectAll[`${field}`] = value
      } else {
        let selected = [...this[`${field}`]]
        if (value) {
          selected.push(_id)
        } else {
          selected = selected.filter(item => item !== _id)
        }
        this[`${field}`] = selected
        this.selectAll[`${field}`] = this[`${field}Items`].length - 1 === this[`${field}`].length
      }
      this.$v[`${field}`].$touch()
    },
    getFilterValue (field) {
      return this.selectAll[`${field}`] ? 'Select All' : this[`${field}Items`].filter(item => this[`${field}`].includes(item._id)).map(item => item.name).join(', ')
    },
    onClearFilter (field) {
      this[`${field}`] = []
      this.selectAll[`${field}`] = false
      this.$v[`${field}`].$touch()
    }
  },
  validations () {
    return financeValidations(this)
  }
}
</script>

<style scoped>
.scroll {
  overflow-y: auto; overflow-x: hidden
}
.checkbox {
  width: 100%;
  height: 40px;
}
</style>

<!--
- File name: ProjectMonitoringDialog.vue
- Program description:
- this modal allows the user to
- download a table of projects in both PDF and
- CSV format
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
            @click="resetSelections(), showDialog = false"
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
            <v-toolbar-title class="text-h5 font-weight-black">
              Project Monitoring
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
                :range-limit="365"
                :error-messages="genericError('dateRangeText','range of dates')"
                placeholder="Select date range."
                @blur="$v.dateRangeText.$touch()"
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
          </v-row>
        </v-container>
        <v-divider />
        <v-container
          class="px-10 mt-5"
          fill-height
          fluid
        >
          <v-row
            align="center"
            justify="center"
            class="px-10"
          >
            <v-col
              class="d-flex flex-column"
              cols="12"
            >
              <v-select
                v-model="selectedReportName"
                multiple
                label="Filter by:"
                :items="reportName"
                item-text="label"
                item-value="value"
                clearable
                @click.close="resetSelections(true)"
                @change="resetReportNameTreeView()"
              >
                <template v-slot:selection="{ attrs, item, select, selected }">
                  <v-chip
                    outlined
                    color="primary"
                    v-bind="attrs"
                    :input-value="selected"
                    close
                    @click="select"
                    @click:close="removeSelectedChip(item.value), resetReportNameTreeView()"
                  >
                    {{ item.label }}
                  </v-chip>
                </template>
              </v-select>
              <v-card
                v-if="selectedReportName.length > 0"
                flat
                min-height="100"
                max-height="400px"
                class="scroll"
              >
                <DataTreeView
                  v-model="selectedReportFilters"
                  :items="[...reportItems]"
                  :disabled="selectedReportName.length > 0"
                  tree-class="text-capitalize"
                  :show-search="true"
                />
              </v-card>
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
import reportValidations from '../validations'
import DateRangePicker from './DateRangePicker.vue'
import { downloadCsv, downloadPdfTable } from '../reportHelper'
import DataTreeView from './DataTreeView.vue'
import moment from 'moment'

moment.defaultFormat = 'YYYY-MM-DD'

export default {
  name: 'ProjectMonitoringDialog',
  components: { DateRangePicker, DataTreeView },
  mixins: [
    validationMixin
  ],
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    loading: false,
    dates: [
      moment().startOf('month').format(),
      moment(new Date()).format()
    ],
    open: [],
    menu: false,
    status: ['Not Yet Started', 'Active', 'On Hold', 'Suspended', 'Terminated', 'Completed'],
    biddingStatus: ['Successful Bidding', 'Failed Bidding', 'Negotiated Procurement'],
    reportName: [
      { label: 'Project Status', value: 'status' },
      { label: 'Bidding Status', value: 'biddingStatus' },
      { label: 'Project Type', value: 'projectType' },
      { label: 'Division', value: 'department' },
      { label: 'Campus', value: 'campus' },
      { label: 'Users', value: 'users' }
    ],
    reportNameChildren: {
      status: [],
      biddingStatus: [],
      projectType: [],
      department: [],
      campus: [],
      users: []
    },
    selectedReportName: [],
    reportNameItems: [],
    selectedReportFilters: [],
    users: [],
    selectedUsers: [],
    userList: [],
    columns: [
      { title: 'Project Title', dataKey: 'projectTitle' },
      { title: 'Project Type', dataKey: 'projectType' },
      { title: 'Created By', dataKey: 'createdBy' },
      { title: 'Division', dataKey: 'department' },
      { title: 'Campus', dataKey: 'campus' },
      { title: 'Date Created', dataKey: 'dateCreated' },
      { title: 'Start Date', dataKey: 'dateStarted' },
      { title: 'Estimated Date', dataKey: 'dateEstimated' },
      { title: 'Bidding Status', dataKey: 'biddingStatus' },
      { title: 'Project Status', dataKey: 'status' }
    ]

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
    disableDownload () {
      return this.menu
    },
    reportItems () {
      const container = []
      this.reportName.forEach(({ value, label }) => {
        if (this.reportNameChildren[`${value}`].length) {
          container.push({
            id: `${value}`,
            name: `Select all ${label}`,
            children: this.reportNameChildren[`${value}`]
          })
        }
      })
      return container
    }
  },
  methods: {
    removeSelectedChip (id) {
      const idx = this.selectedReportName.indexOf(id)
      this.selectedReportName.splice(idx, 1)
      this.selectedReportName = [...this.selectedReportName]
    },
    async download (type) {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const report = await this.getReport()
        if (report && report.length) {
          const container = {
            csv: () => {
              const fileName = `[PSHS_PMIS]Project_Report_${this.dates.join('_to_')}`
              const contents = (data) => ([
                data.projectTitle || 'N/A',
                data.projectType || 'N/A',
                data.createdBy || 'N/A',
                data.department || 'N/A',
                data.campus || 'N/A',
                data.dateCreated ? moment(data.dateCreated).format() : 'N/A',
                data.dateStarted ? moment(data.dateStarted).format() : 'N/A',
                data.dateEstimated ? moment(data.dateEstimated).format() : 'N/A',
                data.biddingStatus,
                data.status
              ])
              const headers = [
                this.columns.map(({ title }) => title)
              ]
              const options = {
                fileName,
                headers,
                contents,
                sortByDate: {
                  dateColumnName: 'dateCreated'
                }
              }
              downloadCsv(report, options)
            },
            pdf: () => {
              const columns = this.columns
              const fileName = `[PSHS_PMIS]Project Monitoring Report_${this.dates.join('_to_')}`
              const options = {
                jspdfOptions: { orientation: 'landscape', unit: 'pt' },
                sortByDate: {
                  dateColumnName: 'dateCreated'
                }
              }
              const title = {
                label: 'Project Monitoring Report',
                x: 40,
                y: 50
              }
              const columnStyles = {
                0: { cellWidth: 120 }
              }

              const updatedReportData = report.map(data => ({
                projectTitle: data.projectTitle || 'N/A',
                projectType: data.projectType || 'N/A',
                createdBy: data.createdBy || 'N/A',
                department: data.department || 'N/A',
                campus: data.campus || 'N/A',
                dateCreated: data.dateCreated ? moment(data.dateCreated).format() : 'N/A',
                dateStarted: data.dateStarted ? moment(data.dateStarted).format() : 'N/A',
                dateEstimated: data.dateEstimated ? moment(data.dateEstimated).format() : 'N/A',
                biddingStatus: data.biddingStatus,
                status: data.status
              }))
              downloadPdfTable(options, columns, updatedReportData, fileName, title, columnStyles)
            }
          }
          this.loading = false
          container[`${type}`]()
        }
        const successCallback = () => {
          this.resetSelections()
          this.selectedUsers = []
          this.$v.$reset()
          this.showDialog = false
        }
        const hasReport = report && report.length
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: hasReport,
          message: hasReport ? 'The file has been downloaded successfully.' : report.error || 'No reports found.',
          callback: hasReport ? successCallback : () => {
            this.loading = false
          }
        })
      }
    },
    async getReport () {
      const arrangedDate = this.dates.sort()
      const dateFrom = new Date(arrangedDate[0]).toISOString()
      const dateTo = new Date(arrangedDate[1]).toISOString()
      const mapIds = (val, type) => val.filter(({ module }) => module === type).map(({ id }) => id)
      const additionalPayload = {
        status: { projectStatus: this.selectedReportFilters.filter(({ module }) => !module).map(({ name }) => name) },
        biddingStatus: { biddingStatus: this.selectedReportFilters.filter(({ module }) => !module).map(({ name }) => name) },
        projectType: { projectType: mapIds(this.selectedReportFilters, 'projectType') },
        department: { department: mapIds(this.selectedReportFilters, 'department') },
        campus: { campus: mapIds(this.selectedReportFilters, 'campus') },
        users: { assignedTo: mapIds(this.selectedReportFilters, 'users') }
      }
      let payload = { dateFrom, dateTo }

      this.selectedReportName && this.selectedReportName.forEach(val => {
        payload = { ...payload, ...additionalPayload[`${val}`] }
      })

      this.loading = true
      const resp = await crud('report/project').create(payload)
      if (!resp.ok) {
        const { error } = (await resp.json())
        return { error }
      } else {
        const { result } = await resp.json()
        return result
      }
    },
    async getReportNameData (module, query) {
      const { entries } = module === 'users'
        ? await crud('projectTask').list({ dataview: 'projectAssignees' })
        : await crud(`${module}`).list(query)
      return module === 'users'
        ? entries.map(({ _id, fullName }) => ({ id: _id, name: fullName, module }))
        : entries.map(({ _id, name }) => ({ id: _id, name, module }))
    },
    async setReportNameTree () {
      this.selectedReportName && this.selectedReportName.forEach(async val => {
        if (['status', 'biddingStatus'].includes(val)) {
          this.reportNameChildren[`${val}`] = this[`${val}`].map((value, index) => ({ id: crypto.randomUUID(), value, name: `${value}` }))
        } else this.reportNameChildren[`${val}`] = await this.getReportNameData(val)
      })
    },
    resetReportNameTreeView () {
      if (this.selectedReportName.length) {
        this.setReportNameTree()
      }

      this.reportName.forEach(({ value }) => {
        if (!this.selectedReportName.includes(value)) {
          this.reportNameChildren[`${value}`] = []
        }
      })
    },

    resetSelections (retainValue = false) {
      if (!retainValue) {
        this.selectedReportName = []
        this.selectedReportFilters = []
        this.dates = [
          moment().startOf('month').format(),
          moment(new Date()).format()
        ]
      }
    }
  },
  validations () {
    return reportValidations
  }
}
</script>

<style scoped>
.scroll {
  overflow-y: auto; overflow-x: hidden
}
</style>

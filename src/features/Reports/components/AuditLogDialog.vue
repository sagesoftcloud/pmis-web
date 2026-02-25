<!--
- File name: AuditLogDialog.vue
- Program description:
- this modal allows the user to
- download a table of audit logs in both PDF and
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
        min-height="400px"
        :loading="loading"
      >
        <v-toolbar
          dense
          flat
        >
          <v-spacer />
          <v-btn
            icon
            @click="resetSelections(),showDialog = false"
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
              Export Audit Log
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
                @blur="$v.dateRangeText.$touch()"
                @menu="(menuState) => menu = menuState"
              />
            </v-col>
            <v-col cols="4">
              <v-btn
                :disabled="disableDownload"
                color="green"
                width="100%"
                class="white--text"
                @click="download"
              >
                DOWNLOAD CSV
              </v-btn>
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
                v-model="selectedRole"
                label="User Role"
                :items="roleItems"
                item-text="label"
                item-value="_configType"
                clearable
                @change="resetUserTreeView()"
              />
              <v-card
                v-if="selectedRole"
                flat
                min-height="100"
                max-height="400px"
                class="scroll"
              >
                <DataTreeView
                  v-model="selectedUsers"
                  :items="[...userItems]"
                  :disabled="selectedRole.length > 0"
                  :show-search="true"
                  search-label="Search Users"
                />
              </v-card>
            </v-col>
          </v-row>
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
                v-model="selectedModule"
                :items="modules"
                label="Module"
                item-text="label"
                item-value="value"
                clearable
                @change="resetModuleTreeView()"
              />
              <v-card
                v-if="selectedModule"
                flat
                min-height="100"
                max-height="400px"
                class="scroll"
              >
                <DataTreeView
                  v-model="selectedOperation"
                  :items="[...moduleItems]"
                  :disabled="selectedModule.length > 0"
                  tree-class="text-capitalize"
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
import userApi from '@/utils/webapi/users'
import crud from '../../../rest/crud'
import reportValidations from '../validations'
import { validationMixin, validationErrors } from '@/utils/validations'
import DateRangePicker from './DateRangePicker.vue'
import DataTreeView from './DataTreeView.vue'
import { downloadCsv } from '../reportHelper'
import moment from 'moment'
moment.defaultFormat = 'YYYY-MM-DD'
export default {
  name: 'AuditLogDialog',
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
      moment(new Date()).subtract(6, 'days').format(),
      moment(new Date()).format()
    ],
    open: [],
    users: [],
    selectedUsers: [],
    roleItems: [],
    selectedRole: '',
    modules: [
      { label: 'User Management', value: 'user' },
      { label: 'Project Listing', value: 'project' },
      { label: 'Project Task', value: 'projecttask' },
      { label: 'Account Management', value: 'authentication' },
      { label: 'Role Management', value: 'authorization' },
      { label: 'Project Type', value: 'projecttype' },
      { label: 'Division', value: 'department' },
      { label: 'Deactivation Reason', value: 'appconfiguration' },
      { label: 'Line Item Budget', value: 'lineitembudget' },
      { label: 'Actual Expenses', value: 'actualexpenses' },
      { label: 'Item Type', value: 'itemtype' },
      { label: 'Equipment', value: 'equipment' },
      { label: 'Finance', value: 'finance' }
    ],
    selectedModule: '',
    moduleSelection: [],
    selectedOperation: [],
    menu: false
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
    userItems () {
      return {
        name: 'Select all',
        children: this.users
      }
    },
    moduleItems () {
      return {
        name: 'Select all',
        children: this.moduleSelection
      }
    },
    disableDownload () {
      return this.menu
    }
  },
  watch: {
    async value () {
      if (this.value) {
        await this.getAllRoles()
      }
    }
  },
  methods: {
    async download () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const report = await this.getReport()
        if (report.length) {
          this.loading = false
          const fileName = `[PSHS_PMIS]Audit Log_${this.dates.join('_to_')}`
          const contents = (data) => {
            const projectTitle = data.projectTitle ? ` Project Title: ${data.projectTitle}.` : ''
            const taskTitle = data.taskTitle ? ` Task Title: ${data.taskTitle}` : ''
            return [
              data.author,
              data.email,
              data.collection.replace('department', 'division'),
              data.date,
              data.userRole && data.userRole.toString(),
              data.description.replace('Department', 'Division') + projectTitle + taskTitle
            ]
          }
          const headers = [
            ['Audit Logs'],
            ['Author', 'Email', 'Module', 'Date', 'User Role', 'Actions']
          ]
          const options = {
            fileName,
            headers,
            contents,
            sortByDate: {
              dateColumnName: 'date'
            }
          }
          downloadCsv(report, options)
        }
        const successCallback = () => {
          this.resetSelections()
          this.selectedUsers = []
          this.selectedOperation = []
          this.$v.$reset()
          this.showDialog = false
        }
        const hasReport = report.length
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: hasReport,
          message: hasReport ? 'The file has been downloaded successfully.' : 'No reports found.',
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
      const email = this.selectedUsers.map(({ name }) => name)
      const actions = this.selectedOperation.map(({ value }) => value)
      const payload = {
        dateFrom,
        dateTo,
        module: this.selectedModule,
        email,
        actions
      }
      this.loading = true
      const resp = await crud('report/auditLogs').create(payload)
      const { result } = await resp.json()
      return result
    },
    async fetchUsers (item) {
      if (!this.selectedRole) return
      const { entries } = await crud(`admin/users/${this.selectedRole}`).list()
      const alignedNodes = entries.map(({ _id, email, ...rest }) => {
        return {
          id: _id,
          name: email,
          ...rest
        }
      })
      return item.children.push(...alignedNodes)
    },
    setModulesTree (item) {
      const createAndEdit = ['create', 'edit']
      const crudOperations = [...createAndEdit, 'delete']
      const activateOperations = ['activate', 'deactivate']
      const authenticationActions = ['login', 'logout', 'change password']
      const uploadAndDownload = ['upload', 'download']
      const fileActions = [...uploadAndDownload, 'archive attachment', 'recover attachment']
      const managementFileActions = [...uploadAndDownload, 'archive document', 'recover document', 'delete attachment']
      /**
       * actionsArray()
       *  - this function will return arranged items that is compatible
       *    with the data needed for tree view
       */
      const actionsArray = (module) => {
        const additionalLabel = {
          user: 'user',
          project: 'project',
          projecttask: 'project task'
        }
        /**
         * treeItems([array], 'string')
         *  - this function will map the items
         *    to be used in tree view
         */

        const updateAdditionalLabel = (value) => {
          if (['upload', 'download'].includes(value) && module === 'project') {
            additionalLabel[`${module}`] = 'attachment'
          }
          if (['upload', 'download'].includes(value) && module === 'projecttask') {
            additionalLabel[`${module}`] = 'attachment'
          } else if (
            ['archive attachment', 'recover attachment'].includes(value) &&
            module === 'projecttask'
          ) {
            additionalLabel[`${module}`] = ''
          }
        }

        const treeItems = (operations) => operations && operations.map((value, index) => {
          updateAdditionalLabel(value)

          return {
            id: index,
            value,
            name: `${value} ${additionalLabel[`${module}`] || ''}`
          }
        })
        const actionContainer = {
          user: [...crudOperations, ...activateOperations],
          project: [...crudOperations, ...uploadAndDownload],
          projecttask: [...crudOperations, ...fileActions],
          authentication: authenticationActions,
          authorization: [...crudOperations, 'activate'],
          projecttype: crudOperations,
          department: crudOperations,
          appconfiguration: createAndEdit,
          lineitembudget: createAndEdit,
          actualexpenses: createAndEdit,
          itemtype: crudOperations,
          equipment: crudOperations,
          finance: [...createAndEdit, ...managementFileActions]
        }
        return treeItems(actionContainer[`${module}`])
      }

      item.children.push(...actionsArray(this.selectedModule) || [])
    },
    async getAllRoles () {
      const resp = await userApi.roles.get('?sortBy=label')
      const { entries } = await resp.json()
      const entriesNoGuest = entries.filter(item => item._configType !== 'guest')
      this.roleItems = entriesNoGuest
    },
    async resetUserTreeView () {
      this.users = []
      this.selectedUsers = []
      this.open = []
      await this.fetchUsers(this.userItems)
    },
    resetModuleTreeView () {
      this.moduleSelection = []
      this.selectedOperation = []
      this.setModulesTree(this.moduleItems)
    },
    resetSelections () {
      this.selectedRole = ''
      this.selectedModule = ''
      this.dates = [
        moment(new Date()).subtract(6, 'days').format(),
        moment(new Date()).format()
      ]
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

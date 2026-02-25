<!--
- File name: ProjectDetailsView.vue
-
- Program description:
- Component for displaying the
- view page for one specific project
-->

<template>
  <v-container>
    <v-card
      class="pa-5"
      elevation="0"
    >
      <v-row>
        <v-col
          cols="6"
        >
          <p
            class="text-h5 font-weight-bold px-0 pt-0 mb-n1"
          >
            {{ state.title }}
          </p>
          <v-card-subtitle class="px-0 font-size-18 font-weight-bold">
            {{ state.projectType && state.projectType.name }}
          </v-card-subtitle>
        </v-col>
        <v-col cols="6">
          <v-container class="pa-0 d-flex justify-end">
            <v-card-subtitle class="font-weight-bold font-size-18 pa-0 d-flex align-center mr-5">
              Status:
              <span class="font-weight-regular ml-2 font-size-18">
                {{ state.status }}
              </span>
            </v-card-subtitle>
            <div class="pa-0 d-flex align-content-center">
              <v-btn
                v-if="showLabel('canPatchProject')"
                class="text-capitalize align-content-center mr-5"
                color="primary"
                :style="{ borderRadius: '7px' }"
                @click="onEditProject()"
              >
                {{ getLabel('canPatchProject', 'Edit Project') }}
              </v-btn>
              <UpdateBiddingModal
                v-if="isFailedBidding"
                :is-infrastructure-type="isInfrastructureType"
                :get-project="getProject"
              />
              <BackButtonIcon
                @back="onBack()"
              />
            </div>
          </v-container>
        </v-col>
      </v-row>
      <v-row class="px-3 mt-n5">
        <template v-if="isBOQ">
          <ExportProjectBtn :display-one-timeline="$refs.ganttChartBOQ && $refs.ganttChartBOQ.displayOneTimeline" />
          <IPIMModal />
        </template>
        <v-tooltip
          v-for="button in fabButtons"
          :key="button.icon"
          bottom
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              color="primary"
              small
              fab
              dark
              v-bind="attrs"
              v-on="on"
              @click="onFabButtonClick(button.methodName)"
            >
              <v-icon>
                {{ button.icon }}
              </v-icon>
            </v-btn>
          </template>
          <span>{{ button.name.toUpperCase() }}</span>
        </v-tooltip>
      </v-row>
      <v-row>
        <v-col cols="5">
          <v-container
            v-for="(col, leftColumnIndex) in updatedLeftColumns"
            :key="`${col.label}-left-column-${leftColumnIndex}`"
            class="pa-0 d-flex"
          >
            <p
              class="font-weight-bold mb-0"
              :style="{ width: '35%' }"
            >
              {{ col.label }}:
            </p>
            <p
              :style="{ width: '65%' }"
            >
              {{ getLeftColumnValue(col) }}
              <v-progress-linear
                v-if="loading"
                indeterminate
                color="primary"
              />
            </p>
          </v-container>
          <RemainingBudgetChart />
        </v-col>
        <v-spacer />
        <v-col cols="5">
          <v-container
            v-for="(col, rightColumnIndex) in rightColumns"
            :key="`${col.label}-right-column-${rightColumnIndex}`"
            class=" px-0 pt-0 d-flex"
          >
            <p
              class="font-weight-bold mr-2 mb-0"
              :style="{ width: '35%' }"
            >
              {{ col.label }}:
            </p>
            <p
              class="mb-0"
              :style="{ width: '65%' }"
            >
              {{ getDateValue(col) }}
              <v-progress-linear
                v-if="loading"
                indeterminate
                color="primary"
              />
            </p>
          </v-container>
          <v-container
            v-if="isBOQ"
            class=" px-0 pt-0 d-flex"
          >
            <p
              class="font-weight-bold mr-2 mb-0"
              :style="{ width: '35%' }"
            >
              ORS List:
            </p>
            <v-list
              two-line
              color="#f8f8f8"
            >
              <v-list-item
                v-for="(or, index) in state.orList"
                :key="`ors-${index}`"
              >
                <v-list-item-content>
                  <v-list-item-subtitle>
                    OR Number: {{ or.orNumber }}
                  </v-list-item-subtitle>
                  <v-list-item-title>
                    OR Amount: {{ formatNumberWithCommas(or.orAmount) }}
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-container>
          <br>
          <v-container class=" pa-0 d-flex">
            <DisplayAvatarField
              field-name="Created By"
              :members="createdByMembers"
            />
            <DisplayAvatarField
              field-name="Members"
              :members="membersWithoutHeaders"
            />
          </v-container>
          <v-list
            v-if="isBOQ && docsArray.length"
            class="mt-5"
          >
            <p class="font-weight-bold mb-0">
              Uploaded Documents
            </p>
            <v-list-item
              v-for="(item, i) in docsArray"
              :key="i"
              two-line
              class="ml-n5 mb-n8"
            >
              <v-list-item-icon>
                <v-btn
                  small
                  fab
                  text
                  :disabled="isDownloading && downloadingFieldName === item.fieldname"
                  @click="downloadFile(item)"
                >
                  <v-icon>
                    mdi-download
                  </v-icon>
                </v-btn>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title v-text="item.label" />
                <v-list-item-subtitle v-text="fileNameEllipsis(item.originalname, 30)" />
                <v-progress-linear
                  v-if="isDownloading && downloadingFieldName === item.fieldname"
                  indeterminate
                  color="primary"
                />
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-col>
      </v-row>
      <ProjectDetailsViewButtons
        :display-one-timeline="$refs.ganttChartBOQ && $refs.ganttChartBOQ.displayOneTimeline"
        @add-project-task="onAddProjectTask()"
        @view-task-document="onViewDocument('task')"
        @view-tagged-document="onViewDocument(isBOQ ? 'financeDocument' : 'tagged')"
      />
      <v-row>
        <v-col>
          <ProjectTaskTable
            @reload-page="getProject()"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <GanttChartBOQ
            v-if="isBOQ"
            ref="ganttChartBOQ"
          />
          <GanttChart v-else />
        </v-col>
      </v-row>
    </v-card>
    <AddProjectTaskModal
      @reload-page="getProject()"
    />
    <AddProjectModal
      :value="state.showProjectModal"
      :members-dropdown="membersDropdown"
      @reset="onResetPage"
      @cancel="onCancelEdit()"
    />
    <ProjectHistoryModal
      @reload-page="getProject()"
    />
    <ViewDocumentsModal
      @reload-page="getProject()"
    />
  </v-container>
</template>

<script>
import projectStore from '../store'
import projectTaskStore from '../store/projectTask'
import documentStore from '../store/documents'
import historyStore from '../store/history'
import lineItemBudgetStore from '../store/lineItemBudget'
import invalidDataStore from '../store/invalidData'
import monthlyReport from '../store/monthlyReport'
import billingInformation from '../store/billingInformation'

import { mapGetters } from 'vuex'
import { mapFields } from 'vuex-map-fields'
import { capitalize, fileNameEllipsis, formatNumberWithCommas } from '../../../utils/helpers'
import { privilegeMixin } from 'session-plugin'
import AddProjectModal from './modals/AddProjectModal.vue'
import DisplayAvatarField from './fields/DisplayAvatarField.vue'
import AddProjectTaskModal from './modals/AddProjectTaskModal.vue'
import ViewDocumentsModal from './modals/ViewDocumentsModal.vue'
import ProjectHistoryModal from './modals/ProjectHistoryModal.vue'
import UpdateBiddingModal from './modals/UpdateBiddingModal.vue'

import projectMixin from '../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'
import ProjectTaskTable from './ProjectTaskTable.vue'
import crud from '../../../rest/crud'
import BackButtonIcon from '@/components/etc/BackButtonIcon.vue'
import GanttChart from './GanttChart.vue'
import GanttChartBOQ from './GanttChartBOQ.vue'
import RemainingBudgetChart from './RemainingBudgetChart.vue'

import ProjectDetailsViewButtons from './buttons/ProjectDetailsViewButtons.vue'
import ExportProjectBtn from './buttons/ExportProjectBtn.vue'
import IPIMModal from './modals/IPIMModal.vue'

export default {
  name: 'ProjectDetailsView',
  components: {
    DisplayAvatarField,
    AddProjectModal,
    AddProjectTaskModal,
    ViewDocumentsModal,
    ProjectHistoryModal,
    ProjectTaskTable,
    BackButtonIcon,
    GanttChart,
    GanttChartBOQ,
    RemainingBudgetChart,
    ProjectDetailsViewButtons,
    ExportProjectBtn,
    IPIMModal,
    UpdateBiddingModal
  },
  mixins: [
    privilegeMixin,
    projectMixin,
    fileInputMixin
  ],
  data: () => ({
    fabButtons: [
      {
        name: 'Project History',
        icon: 'mdi-history',
        methodName: 'onViewProjectHistory'
      }
    ],
    docItemButton: {
      icon: 'mdi-file-download-outline',
      method: 'download'
    },
    membersDropdown: [],
    isDownloading: false,
    downloadingFieldName: null,
    loading: false,
    shouldRemoveProjectStore: false
  }),
  computed: {
    ...mapGetters('project', {
      state: 'getAllState'
    }),
    ...mapGetters('profile', {
      profile: 'getProfile'
    }),
    ...mapFields('lineItemBudget', {
      isBOQ: 'isBOQ',
      lineItemBudgetArray: 'lineItemBudgetArray',
      isLineItemBudget: 'isLineItemBudget',
      initialLineItemBudgetArray: 'initialLineItemBudgetArray',
      isLineItemBudgetEdited: 'isLineItemBudgetEdited'
    }),
    id () {
      return this.$route.params.id
    },
    createdByMembers () {
      const { createdBy, createdBy: { name } } = this.state
      const profilePictureUrl = this.$_getImageDetails(createdBy, 'picture')
      return [
        {
          name,
          profilePictureUrl
        }
      ]
    },
    rightColumns () {
      let defaultColumn = [
        { label: 'Start Date', value: 'expectedStartDate' },
        { label: 'Expected Completion Date', value: 'expectedCompletionDate' },
        { label: 'Actual Start Date', value: 'actualStartDate' },
        { label: 'Actual Completion Date', value: 'actualCompletionDate' }
      ]
      if (this.isBOQ) {
        const boqColumns = [
          { label: 'Date Created', value: 'dateCreated' }
        ]
        defaultColumn = [
          ...defaultColumn,
          ...boqColumns
        ]
      }

      return defaultColumn
    },
    leftColumns () {
      const departmentData = { label: 'Divisions', value: 'departments', nestedValue: 'name', isArray: true }
      const defaultColumn = [
        { label: 'Description', value: 'description' },
        { label: 'Objective', value: 'objective' },
        { label: 'Campus', value: 'campus', nestedValue: 'name' },
        { label: 'Equipment', value: 'equipment', nestedValue: 'name', isArray: true },
        { label: 'Original Contract Cost', value: 'contractCost' },
        { label: 'Bidding Status', value: 'biddingStatus' }
      ]
      if (this.isLineItemBudgetEdited) {
        defaultColumn.splice(4, 1,
          { label: 'Original Contract Cost', value: 'originalContractCost' },
          { label: 'Revised Contract Cost', value: 'contractCost' }
        )
      }
      if (this.isSuccessfulBidding && this.isBOQ) {
        defaultColumn.push(
          { label: 'Name of Contractor', value: 'nameOfContractor' },
          { label: 'Contractor\'s Project Engineer', value: 'contractorProjectEngineer' }
        )
      }
      defaultColumn.push(
        { label: 'Date of Invitation to Bid', value: 'dateOfInvitation' },
        { label: 'Bid Opening', value: 'bidOpening' }
      )
      if (this.isSuccessfulBidding) {
        defaultColumn.push(
          { label: 'Date of Award', value: 'dateOfAward' },
          { label: 'Date of Notice to Proceed', value: 'dateOfNoticeToProceed' }
        )
      }
      if (this.isNegotiatedProcurement) {
        defaultColumn.push({ label: 'Negotiated Procurement Date', value: 'negotiatedProcurementDate' })
      }
      if (!this.isBOQ) {
        defaultColumn.splice(3, 0, departmentData)
      }

      return defaultColumn
    },
    docsArray () {
      if (this.isBOQ) {
        const docs = []
        const docsFields = [
          { value: 'termsOfReference', label: 'Terms of Reference' },
          { value: 'contract', label: 'Contract' },
          { value: 'noticeToProceed', label: 'Notice To Proceed' },
          { value: 'billOfQuantity', label: 'Bill Of Quantity' }
        ]
        docsFields.forEach(({ value, label }) => {
          if (this.state[`${value}`]) {
            docs.push({ ...this.state[`${value}`], label })
          }
        })
        return docs
      }

      return []
    },
    membersWithoutHeaders () {
      if (!this.state.members) {
        return []
      }

      return this.state.members.filter(({ isHeader }) => !isHeader)
    },
    updatedLeftColumns () {
      const itemContainer = this.leftColumns
      if (this.isBOQ) {
        const boqItems = [
          { label: 'Funding Source', value: 'fundingSource' },
          { label: 'Location', value: 'location' },
          { label: 'Number of Extension Days', value: 'numberOfExtensionDays' },
          { label: 'Extension Basis', value: 'extensionBasis' },
          { label: 'GAA Amount', value: 'gaaAmount' },
          { label: 'ABC', value: 'abc' },
          { label: 'Original Contract Cost', value: 'contractCost' },
          { label: 'Billing Schedule', value: 'billingSchedule' }
        ]

        if (this.isLineItemBudgetEdited) {
          boqItems.splice(6, 1,
            { label: 'Original Contract Cost', value: 'originalContractCost' },
            { label: 'Revised Contract Cost', value: 'contractCost' }
          )
        }

        const billingSchedule = this.state.billingSchedule
        if (billingSchedule && !['Monthly', 'Quarterly'].includes(billingSchedule) && !isNaN(billingSchedule)) {
          boqItems.pop()
          boqItems.push(
            { label: 'Billing Schedule', value: 'percentage' },
            { label: 'Percentage', value: 'billingSchedule' }
          )
        }

        itemContainer.splice(3, 0, ...boqItems)
      }

      return itemContainer
    },
    isSuccessfulBidding () {
      return this.state.biddingStatus === 'Successful Bidding'
    },
    isFailedBidding () {
      return this.state.biddingStatus === 'Failed Bidding'
    },
    isNegotiatedProcurement () {
      return this.state.biddingStatus === 'Negotiated Procurement'
    },
    isInfrastructureType () {
      const type = this.state.projectTypeItems.find(type => type._id === this.state.projectType._id)
      return type && type.isBOQ
    }
  },
  watch: {
    async 'state.shouldLoadGanttChartBOQ' (newVal) {
      if (newVal && this.state.isBOQ) {
        const ganttChartBoq = this.$refs.ganttChartBOQ
        await this.getProject()

        if (ganttChartBoq && ganttChartBoq.ganttChartValue === 'Expected and Actual') {
          ganttChartBoq.displayOneTimeline('Expected')
        }

        if (ganttChartBoq) {
          ganttChartBoq.displayOneTimeline(ganttChartBoq.ganttChartValue)
        }

        this.$store.commit({
          type: 'project/set',
          shouldLoadGanttChartBOQ: false
        })
      }
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('project')) {
      this.$store.registerModule('project', projectStore)
    }

    if (!this.$store.hasModule('projectTask')) {
      this.$store.registerModule('projectTask', projectTaskStore)
    }

    if (!this.$store.hasModule('documents')) {
      this.$store.registerModule('documents', documentStore)
    }

    if (!this.$store.hasModule('history')) {
      this.$store.registerModule('history', historyStore)
    }

    if (!this.$store.hasModule('lineItemBudget')) {
      this.$store.registerModule('lineItemBudget', lineItemBudgetStore)
    }

    if (!this.$store.hasModule('invalidData')) {
      this.$store.registerModule('invalidData', invalidDataStore)
    }

    if (!this.$store.hasModule('monthlyReport')) {
      this.$store.registerModule('monthlyReport', monthlyReport)
    }

    if (!this.$store.hasModule('billingInformation')) {
      this.$store.registerModule('billingInformation', billingInformation)
    }
  },
  async created () {
    await this.getProject()
  },
  beforeRouteLeave (to, from, next) {
    this.$store.commit({
      type: 'project/reset'
    })

    if (!to.name.includes('ProjectDetails')) {
      this.shouldRemoveProjectStore = true
    }

    next()
  },
  destroyed () {
    this.$store.commit({
      type: 'lineItemBudget/reset',
      statesNotToReset: ['itemType']
    })

    if (this.shouldRemoveProjectStore) {
      this.$store.unregisterModule('project')
      this.$store.unregisterModule('lineItemBudget')
    }

    this.$store.commit({
      type: 'projectTask/reset'
    })

    this.$store.commit({
      type: 'page/reset'
    })

    this.$store.unregisterModule('projectTask')

    this.$store.commit({
      type: 'documents/reset'
    })

    this.$store.commit({
      type: 'history/reset'
    })

    this.$store.commit({
      type: 'monthlyReport/reset'
    })

    this.$store.commit({
      type: 'billingInformation/reset'
    })

    this.$store.unregisterModule('documents')
    this.$store.unregisterModule('history')
    this.$store.unregisterModule('invalidData')
    this.$store.unregisterModule('monthlyReport')
    this.$store.unregisterModule('billingInformation')
  },
  methods: {
    capitalize,
    fileNameEllipsis,
    formatNumberWithCommas,
    onFabButtonClick (methodName) {
      this[`${methodName}`]()
    },
    downloadFile (file) {
      if (file.originalname) {
        this.setDownloading(file.fieldname, true)
        this.$_download(`attachment/project/${this.state.projectId}`, [file], () => {
          this.setDownloading(file.fieldname, false)
        })
      }
    },
    setDownloading (fieldName, value) {
      this.downloadingFieldName = fieldName
      this.isDownloading = value
    },
    getLeftColumnValue (col) {
      const toFormatNumber = ['gaaAmount', 'abc']
      const toGetTotal = ['originalContractCost', 'contractCost']
      if (toFormatNumber.includes(col.value)) {
        return this.formatNumberWithCommas(this.state[`${col.value}`])
      }
      if (toGetTotal.includes(col.value)) {
        const fieldArray = col.value === 'originalContractCost' ? 'initialLineItemBudgetArray' : 'lineItemBudgetArray'
        const total = this[`${fieldArray}`].reduce((acc, curr) => {
          if (curr.isHeader) {
            acc += curr.total
          }
          return acc
        }, 0)
        return this.formatNumberWithCommas(total)
      }
      if (col.isArray) {
        const valuesList = this.state[`${col.value}`] && this.state[`${col.value}`]
          .map(item => item[`${col.nestedValue}`])
          .join(', ')
        return valuesList
      }
      if (col.nestedValue) {
        return this.state[`${col.value}`] ? this.state[`${col.value}`][`${col.nestedValue}`] : ''
      }

      return this.state ? this.state[`${col.value}`] : ''
    },
    onDownloadItem (e) {
      this.$_download(`attachment/project/${this.state.projectId}`, [e])
    },
    async getProjectAndDropdownItems () {
      const data = await Promise.all([
        crud('project').read(this.id),
        crud('projectType').list({ count: 1000000 }),
        crud('admin/users').list({ count: 1000000, dataview: 'projectUsers' }),
        crud('itemType').list({ count: 1000000 }),
        crud('campus').list({ count: 1000000 }),
        crud('equipment').list({ count: 1000000 })
      ])

      return data
    },
    setProjectStates (data) {
      const projectData = { ...data }

      projectData.entry = {
        ...projectData.entry,
        projectId: data.entry ? data.entry._id : '',
        equipment: data.entry ? data.entry.equipments : [],
        isSetStartDate: Boolean(projectData.entry.actualStartDate)
      }

      this.$store.commit({
        type: 'project/setReadData',
        data: projectData
      })

      this.$store.commit({
        type: 'project/set',
        equipmentCopy: data.entry ? data.entry.equipments : []
      })
    },
    arrangeLineItemBudgetArray (budgetArray, arrayName, isBOQ, isLineItemBudget = false) {
      this.$store.commit({
        type: 'lineItemBudget/ARRANGE_LINE_ITEM_BUDGET',
        budgetArray: budgetArray || [],
        arrayName,
        isBOQ,
        isLineItemBudget
      })
    },
    addBackendLineItemBudgetArray (arrayName, budgetArray) {
      // Only used for the gantt chart of infrastructure (BOQ)
      // backend has better arrangement of the line item budget array and
      //   the actual expenses array
      this.$store.commit({
        type: 'lineItemBudget/set',
        [`${arrayName}`]: budgetArray
      })
    },
    setLineItemBudgetStates (data = {}) {
      const lineItemBudget = data.entry.lineItemBudget || {}

      this.arrangeLineItemBudgetArray(
        lineItemBudget.budgets,
        'lineItemBudgetArray',
        lineItemBudget.isBOQ,
        true
      )
      this.addBackendLineItemBudgetArray('infraLineItemBudgetArray', lineItemBudget.budgets)

      this.arrangeLineItemBudgetArray(
        lineItemBudget.initialVersion,
        'initialLineItemBudgetArray',
        lineItemBudget.isBOQ,
        true
      )

      const actualExpenses = data.entry.actualExpenses || {}

      this.arrangeLineItemBudgetArray(
        actualExpenses.expenses,
        'actualExpensesArray',
        lineItemBudget.isBOQ,
        false
      )

      this.addBackendLineItemBudgetArray('infraActualExpensesArray', actualExpenses.expenses)

      this.$store.commit({
        type: 'lineItemBudget/set',
        lineItemBudgetId: lineItemBudget._id,
        actualExpensesId: actualExpenses._id,
        isLineItemBudgetEdited: lineItemBudget.isEdited || false
      })
    },
    onAddProjectTask () {
      const addTaskDisabledStatus = ['Completed', 'Suspended', 'Terminated']
      if (addTaskDisabledStatus.includes(this.state.status)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: `Cannot add task. Project status is ${this.state.status.toLowerCase()}.`
        })
        return
      }
      this.$store.commit({
        type: 'projectTask/set',
        operation: 'add',
        showDialog: true
      })
    },
    onViewDocument (mode) {
      this.$store.commit({
        type: 'documents/set',
        operation: mode,
        showDialog: true
      })
    },
    onViewProjectHistory () {
      this.$store.commit({
        type: 'history/set',
        showHistoryDialog: true
      })
    },
    async getProject () {
      this.loading = true
      const data = await this.getProjectAndDropdownItems()

      this.setProjectStates(data[0])
      this.setLineItemBudgetStates(data[0])
      this.$_setDropdownItems(data[1], 'projectTypeItems')
      this.$_setDropdownItems(data[4], 'campusItems')
      this.$_setDropdownItems(data[5], 'equipmentItems')
      this.$_setDepartmentHasFetchedProfilePictures(data[2])

      this.$store.commit({
        type: 'lineItemBudget/set',
        itemTypeItems: data[3].entries
      })

      this.loading = false
      this.$store.commit({
        type: 'project/set',
        shouldLoadGanttChart: true
      })

      this.getIpimDetails()
    },
    async onResetPage () {
      await this.getProject()
    },
    onBack () {
      this.$router.push({
        name: 'ProjectDetailsMain'
      })
    },
    async onEditProject () {
      const editProjectDisabledStatus = ['Completed', 'Terminated']
      if (editProjectDisabledStatus.includes(this.state.status)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: `${this.state.status} project cannot be edited.`
        })
        return
      }

      const departmentId = this.state.department && this.state.department._id
      const foundDepartment = this.state.departmentItems.find(({ _id }) => _id === departmentId)

      this.$store.commit({
        type: 'project/set',
        showProjectModal: true,
        membersDropdown: foundDepartment ? foundDepartment.members : [],
        operation: 'edit'
      })
    },
    getDateValue ({ label, value }) {
      if (!this.state) {
        return ''
      }

      let stateValue = ''

      switch (label) {
        case 'ORS Amount':
          stateValue = this.formatNumberWithCommas(this.state[`${value}`])
          break
        default:
          stateValue = this.state[`${value}`] || ''
      }

      return stateValue.length > 35 ? stateValue.slice(0, 35) : stateValue
    },
    async onCancelEdit () {
      await this.getProject()
    },
    getIpimDetails () {
      const { projectId } = this.state
      this.$store.dispatch('monthlyReport/getMonthlyReport', projectId)
      this.$store.dispatch('billingInformation/getBillingInformation', projectId)
    }
  }
}
</script>

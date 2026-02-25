<!--
- File name: ProjectDetailsMain.vue
-
- Program description:
- Component for displaying the
- main project details page
-->

<template>
  <v-card
    class="pa-5 d-flex flex-column"
    elevation="0"
    color="transparent"
  >
    <v-container pa-0>
      <v-card-title class="text-h4 font-weight-bold pl-0">
        Project List
      </v-card-title>
    </v-container>
    <CustomCrudTable
      :headers="headers"
      sort-descending
      sort-default="id"
      :right-buttons="rightButtons"
      dataview="table"
      :filter-year-items="yearItems"
      model="project"
      :top-buttons-cols-values="topButtonsColsValues"
      :slot-columns="slotColumns"
      delete-privilege="canDeleteProject"
      update-privilege="canPatchProject"
      :should-reload-table="shouldReloadTable"
      show-filter
      @edit="onEdit($event)"
      @add-project="onAddProject($event)"
    >
      <template #customTitleColumn="{ item }">
        <td
          class="table__title"
          @click="onViewProject(item)"
        >
          {{ stringEllipsis(item.title, 30) }}
        </td>
      </template>
      <template #customStatusColumn="{ item }">
        <p
          class="font-weight-bold mb-0"
          :style="{color: getStatusTextColor(item.status) }"
        >
          {{ item.status }}
        </p>
      </template>
    </CustomCrudTable>
    <AddProjectModal
      v-model="showProjectModal"
      :members-dropdown="membersDropdown"
    />
  </v-card>
</template>

<script>
import AddProjectModal from './modals/AddProjectModal.vue'
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'
import { mapFields } from 'vuex-map-fields'
import projectMixin from '../mixins'
import crud from '../../../rest/crud'
import { stringEllipsis } from '@/utils/helpers'

import store from '../store'
import lineItemBudgetStore from '../store/lineItemBudget'
import invalidDataStore from '../store/invalidData'
import billingInformation from '../store/billingInformation'

export default {
  name: 'ProjectDetailsMain',
  components: {
    AddProjectModal,
    CustomCrudTable
  },
  mixins: [
    projectMixin
  ],
  data: () => ({
    headers: [
      {
        sortable: true,
        text: 'id',
        value: 'id',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'Project Title',
        value: 'title',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Project Type',
        value: 'projectType',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Status',
        value: 'status',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'Expected Completion Date',
        value: 'expectedCompletionDate',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'Start Date',
        value: 'expectedStartDate',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Action',
        value: 'actions',
        align: 'center',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      }
    ],
    slotColumns: [
      'title',
      'status'
    ],
    rightButtons: [
      {
        icon: 'mdi-plus',
        text: 'Add Project',
        emitName: 'add-project',
        privilege: 'canPostProject'
      }
    ],
    topButtonsColsValues: {
      firstCols: 7,
      secondCols: 5
    },
    membersDropdown: [],
    shouldFetchDropdown: true,
    shouldRemoveStores: false
  }),
  computed: {
    startAt () {
      return (this.options.page - 1) * this.options.itemsPerPage
    },
    ...mapFields('project', {
      shouldReloadTable: 'shouldReloadTable',
      statusColorsConfig: 'statusColorsConfig',
      yearItems: 'yearItems'
    }),
    ...mapFields('project', {
      showProjectModal: 'showProjectModal'
    })
  },
  async created () {
    const data = await this.getDropdownItems()
    this.$_setDropdownItems(data[0], 'projectTypeItems')
    this.$_setDropdownItems(data[3], 'campusItems')
    this.$_setDropdownItems(data[4], 'equipmentItems')
    this.$store.commit({
      type: 'project/set',
      yearItems: data[5] || []
    })
    this.$_setDepartmentHasFetchedProfilePictures(data[1])
    this.$store.commit({
      type: 'lineItemBudget/set',
      itemTypeItems: data[2].entries || []
    })
  },
  beforeCreate () {
    if (!this.$store.hasModule('project')) {
      this.$store.registerModule('project', store)
    }

    if (!this.$store.hasModule('lineItemBudget')) {
      this.$store.registerModule('lineItemBudget', lineItemBudgetStore)
    }

    if (!this.$store.hasModule('billingInformation')) {
      this.$store.registerModule('billingInformation', billingInformation)
    }

    if (!this.$store.hasModule('invalidData')) {
      this.$store.registerModule('invalidData', invalidDataStore)
    }
  },
  beforeRouteLeave (to, from, next) {
    if (!to.name.includes('ProjectDetails')) {
      this.shouldRemoveStores = true
    }

    next()
  },
  destroyed () {
    if (this.shouldRemoveStores) {
      this.$store.unregisterModule('project')
      this.$store.unregisterModule('lineItemBudget')
      this.$store.unregisterModule('invalidData')
      this.$store.unregisterModule('billingInformation')
      this.$store.commit({
        type: 'page/reset'
      })
    }
  },
  methods: {
    stringEllipsis,
    async getDropdownItems () {
      // get the projectTypes, departmentItems, and itemTypes
      const data = await Promise.all([
        crud('projectType').list({ count: 1000000 }),
        crud('admin/users').list({ count: 1000000, dataview: 'projectUsers' }),
        crud('itemType').list({ count: 1000000 }),
        crud('campus').list({ count: 1000000 }),
        crud('equipment').list({ count: 1000000 }),
        crud('project/years/active').get({}, true)
      ])

      return data
    },
    async fetchMembersDropdown () {
      if (this.shouldFetchDropdown) {
        await this.$_getAllMembers()
        this.shouldFetchDropdown = false
      }
    },
    async onEdit (data) {
      const closedStatus = ['Completed', 'Terminated']
      if (closedStatus.includes(data.status)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: `${data.status} project cannot be edited.`
        })
        return
      }
      this.setProjectStates(data, 'edit')
    },
    setProjectStates (data, operation) {
      this.$store.commit({
        type: 'project/set',
        showProjectModal: true,
        title: data.title,
        projectCategory: data.projectCategory,
        description: data.description,
        objective: data.objective,
        status: data.status,
        expectedStartDate: data.expectedStartDate,
        expectedCompletionDate: data.expectedCompletionDate,
        department: data.department,
        projectId: data._id,
        operation
      })
    },
    getDate (value) {
      return value ? value.slice(0, 10) : ''
    },
    getStatusTextColor (value) {
      if (!value) {
        return 'black'
      }

      return this.statusColorsConfig[[`${value}`]] || 'black'
    },
    async onAddProject () {
      // await this.fetchMembersDropdown()

      this.$store.commit({
        type: 'project/set',
        showProjectModal: true,
        operation: 'create'
      })
    },
    onViewProject (item) {
      this.$router.push({
        name: 'ProjectDetailsView',
        params: {
          operation: 'view',
          id: item._id
        }
      })
    }
  }
}
</script>

<style scoped>
  .table__title {
    cursor: pointer;
  }

  .table__title:hover {
    color: #517A87;
    text-decoration: underline;
  }
</style>

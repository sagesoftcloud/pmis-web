<!--
- File name: ProjectTaskTable.vue
-
- Program description:
- Component for displaying the
- tasks inside a project
- in tabular form
-->

<template>
  <v-container pa-0>
    <CustomCrudTable
      :headers="headers"
      model="projectTask"
      delete-privilege="canDeleteProjectTask"
      :show-top-buttons="false"
      :show-edit-icon="false"
      :slot-headers="slotHeaders"
      :slot-columns="slotColumns"
      :is-custom-deletion="true"
      :show-select="false"
      :all-table-items="tasksWithProfilePictures"
      @custom-delete-function="customDelete"
      @deleted="onSuccessDelete($event)"
    >
      <template #customOpenHeader />
      <template #customViewColumn="slotData">
        <td>
          <v-btn
            :color="getViewIconColor(slotData)"
            elevation="0"
            fab
            height="24"
            width="24"
            @click="onViewProjectTask(slotData)"
          >
            <v-icon
              class="white--text"
            >
              {{ getViewIcon(slotData) }}
            </v-icon>
          </v-btn>
        </td>
      </template>
      <template #customStatusColumn="{ item }">
        <td
          class="font-weight-bold"
          :style="{ color: statusColorsConfig[`${item.status}`] }"
        >
          {{ item.status }}
        </td>
      </template>
      <template #customAssigneeColumn="{ item }">
        <td>
          <DisplayAvatarField
            :members="item.assignTo.map(val => val)"
          />
        </td>
      </template>
      <template #expanded-item="{ headers, item }">
        <td
          class="view-td"
          :colspan="headers.length"
        >
          <ProjectTaskView
            :item="item"
            @edit="onEdit(item)"
            @reload-page="reloadPage"
          />
        </td>
      </template>
    </CustomCrudTable>
  </v-container>
</template>

<script>
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'
import ProjectTaskView from './ProjectTaskView.vue'
import DisplayAvatarField from './fields/DisplayAvatarField.vue'
import crud from '@/rest/crud'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'ProjectTaskTable',
  components: {
    CustomCrudTable,
    ProjectTaskView,
    DisplayAvatarField
  },
  data: () => ({
    headers: [
      {
        sortable: false,
        text: 'none',
        value: 'view',
        width: '5%'
      },
      {
        sortable: false,
        class: 'font-weight-bold black--text text-body-1',
        text: 'TASK TITLE',
        value: 'title',
        width: '35%'
      },
      {
        sortable: false,
        class: 'font-weight-bold black--text text-body-1',
        text: 'STATUS',
        value: 'status'
      },
      {
        sortable: false,
        class: 'font-weight-bold black--text text-body-1',
        text: 'ASSIGNEE',
        value: 'assignee'
      },
      {
        sortable: true,
        class: 'font-weight-bold black--text text-body-1',
        text: 'DATE CREATED',
        value: 'dateCreated'
      },
      {
        sortable: false,
        class: 'font-weight-bold black--text text-body-1',
        text: 'ACTIONS',
        value: 'actions',
        width: '8%'
      }
    ],
    slotHeaders: [
      'view'
    ],
    slotColumns: [
      'view',
      'status',
      'assignee'
    ],
    tasksWithProfilePictures: []
  }),
  computed: {
    ...mapFields('project', {
      tasks: 'tasks',
      statusColorsConfig: 'statusColorsConfig',
      members: 'members',
      departmentItems: 'departmentItems',
      departments: 'departments'
    }),
    ...mapFields('profile', { userId: 'info._id' })
  },
  watch: {
    members (newVal) {
      this.setTaskWithProfilePictures(newVal)
    }
  },
  methods: {
    setTaskWithProfilePictures (members = []) {
      const departmentIds = this.departments && this.departments.map(({ _id }) => _id)
      const foundDepartments = this.departmentItems.filter(({ _id }) => departmentIds.includes(_id))

      // if (foundDepartment) {
      const foundMembers = foundDepartments.reduce((acc, department) => ([...acc, ...department.members]), [])
      const departmentMembers = foundDepartments ? foundMembers : []

      this.tasksWithProfilePictures = this.tasks.map(task => {
        for (const member of task.assignTo) {
          const foundMember = departmentMembers.find(({ _id }) => _id === member._id)
          member.profilePictureUrl = foundMember && foundMember.profilePictureUrl
        }

        return task
      })
      // }
    },
    onSuccessDelete ($event) {
      this.$store.commit({
        type: 'project/set',
        tasks: this.tasks.filter(({ _id }) => _id !== $event)
      })
    },
    expandedValue (slotData) {
      const { expanded, item } = slotData
      const indexToExpand = expanded.findIndex(i => i._id === item._id)

      return {
        bool: indexToExpand > -1,
        index: indexToExpand,
        icon: indexToExpand > -1 ? 'mdi-minus' : 'mdi-plus'
      }
    },
    async customDelete (items) {
      const id = items[0] && items[0]._id
      const { entry } = await crud('projectTask').read(id)
      if (!this.canEditTask(this.userId, entry)) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Only task members can delete a task.'
        })
        return null
      }
      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        title: 'Are you sure you want to delete?',
        message: 'This process cannot be undone.',
        callback: () => this.deleteTask([id]),
        show: true
      })
    },
    async deleteTask (ids) {
      const resp = await crud('projectTask').deleteMultiple(ids)
      const data = await resp.json()
      const successCallback = () => {
        this.reloadPage()
      }
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? 'Your project task was successfully deleted.' : data.error,
        callback: resp.ok ? successCallback() : () => {}
      })
    },
    canEditTask (id, task) {
      const assignedTo = task.assignTo ? task.assignTo.map(val => val) : []

      const editors = [...assignedTo.map(({ _id }) => _id), task.createdBy._id]
      return this.$s.userRole.includes('superadmin') || editors.includes(id)
    },
    getViewIcon (slotData) {
      const expandedValue = this.expandedValue(slotData)

      return expandedValue.icon
    },
    getViewIconColor (slotData) {
      const expandedValue = this.expandedValue(slotData)

      return expandedValue.bool ? 'error' : 'pshs-green'
    },
    onViewProjectTask (slotData) {
      const { item, expanded } = slotData
      const expandedValue = this.expandedValue(slotData)

      if (expandedValue.index > -1) {
        expanded.splice(expandedValue.index, 1)
      } else {
        expanded.push(item)
      }
    },
    reloadPage () {
      this.$emit('reload-page')
    },
    onEdit (item) {
      // Edit
    }
  }
}
</script>

<!--
- File name: ProjectTaskView.vue
-
- Program description:
- Component for displaying the
- details of an individual task
-->

<template>
  <v-container
    class="pa-0"
  >
    <v-row>
      <v-col
        class="pr-0"
        cols="5"
      >
        <v-container
          ref="left-container"
          class="px-0 pb-5"
        >
          <v-row
            v-for="row in leftRows"
            :key="row.value"
          >
            <v-col
              class="pb-0 pr-0"
              sm="6"
              lg="5"
              xl="3"
            >
              <p class="mb-0 font-weight-bold">
                {{ row.text }}:
              </p>
            </v-col>
            <v-col
              class="pb-0 px-0"
              sm="6"
              lg="7"
              xl="9"
            >
              <MembersWithTooltip
                v-if="row.value === 'assignedTo'"
                :members="getAssignTo"
                @view-members="onViewMembers()"
              />
              <p
                v-else
                class="mb-0"
              >
                {{ item[`${row.value}`] }}
              </p>
            </v-col>
          </v-row>
          <p class="mt-10 mb-1 font-weight-bold">
            UPLOADED FILES
          </p>
          <DocumentsList
            :documents="item.documents"
            :item-button="docItemButton"
            @download="onDownloadItem($event)"
          />
        </v-container>
      </v-col>
      <v-col cols="2" />
      <v-col
        class="px-0"
        cols="4"
      >
        <v-container class="px-0">
          <p class="font-weight-bold">
            Remarks:
          </p>
          <v-container
            class="overflow-y-auto pl-5"
            :style="getRemarksContainerStyle"
          >
            <Remarks
              :remarks="remarksArray"
            />
          </v-container>
          <v-container
            style="backgroundColor: rgba(196, 205, 213, 0.15)"
          >
            <v-text-field
              v-model="remark"
              class="mb-n5 required-field"
              outlined
              dense
              :disabled="loading"
              :loading="loading"
              label="Add Remarks"
              @keydown.enter="remarksHandler"
            />
          </v-container>
        </v-container>
      </v-col>
      <v-col cols="1">
        <v-container class="d-flex justify-center">
          <v-btn
            color="black"
            icon
            height="24"
            width="24"
            @click="onEdit()"
          >
            <v-icon>
              mdi-pencil-box-outline
            </v-icon>
          </v-btn>
        </v-container>
      </v-col>
    </v-row>
    <AssigneeModal
      :assigned-to="item.assignTo"
    />
  </v-container>
</template>

<script>
import Remarks from './Remarks.vue'
import AssigneeModal from './modals/AssigneeModal.vue'
import MembersWithTooltip from './MembersWithTooltip.vue'
import DocumentsList from '../../../components/etc/DocumentsList.vue'
import fileInputMixin from '@/mixins/fileInputMixin'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'ProjectTaskView',
  components: {
    Remarks,
    AssigneeModal,
    MembersWithTooltip,
    DocumentsList
  },
  mixins: [
    fileInputMixin
  ],
  props: {
    item: {
      type: Object,
      default: () => {}
    }
  },
  data: () => ({
    remark: '',
    loading: false,
    docItemButton: {
      icon: 'mdi-file-download-outline',
      method: 'download'
    },
    leftRows: [
      {
        text: 'Title',
        value: 'title'
      },
      {
        text: 'Description',
        value: 'description'
      },
      {
        text: 'Assigned To',
        value: 'assignedTo'
      },
      {
        text: 'Start Date',
        value: 'expectedStartDate'
      },
      {
        text: 'Expected Completion Date',
        value: 'expectedCompletionDate'
      },
      {
        text: 'Actual Start Date',
        value: 'actualStartDate'
      },
      {
        text: 'Actual Completion Date',
        value: 'actualCompletionDate'
      }
    ],
    leftContainer: null
  }),
  computed: {
    ...mapFields('project', {
      members: 'members',
      departmentItems: 'departmentItems',
      department: 'department',
      createdBy: 'createdBy',
      creatorPictureUrl: 'creatorPictureUrl'
    }),
    ...mapFields('profile', { userId: 'info._id' }),
    getAssignTo () {
      const assignTo = this.item.assignTo || []

      return assignTo.map(val => val)
    },
    remarksHandler () {
      return !this.loading ? this.onRemarkSave() : () => {}
    },
    remarksArray () {
      const remarks = this.item.remarks

      return remarks.map(remark => {
        const author = remark.author || {}

        return {
          _id: author._id,
          name: author.name,
          message: remark.message,
          date: remark.date,
          picture: author.picture
        }
      })
    },
    canEditTask () {
      const editors = [...this.getAssignTo.map(({ _id }) => _id), this.item.createdBy._id]
      return this.$s.userRole.includes('superadmin') || editors.includes(this.userId)
    },
    getRemarksContainerStyle () {
      return {
        minHeight: '200px',
        maxHeight: this.leftContainer ? `${this.leftContainer.clientHeight}px` : '200px',
        backgroundColor: 'rgba(196, 205, 213, 0.15)'
      }
    }
  },
  mounted () {
    this.leftContainer = this.$refs['left-container']
  },
  methods: {
    getProfilePicture (author) {
      const members = this.members || []
      const found = members.find(({ _id }) => _id === author._id)

      return found && found.url
    },
    onDownloadItem (e) {
      this.$_download(`attachment/projectTask/${this.item._id}`, [e])
    },
    onEdit () {
      if (this.canEditTask) {
        if (this.item.status === 'Completed') {
          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: false,
            message: 'Completed project task cannot be edited.'
          })
          return
        }
        this.$store.commit({
          type: 'projectTask/set',
          showDialog: true,
          operation: 'edit',
          title: this.item.title,
          description: this.item.description,
          expectedStartDate: this.item.expectedStartDate,
          documents: this.item.documents,
          expectedCompletionDate: this.item.expectedCompletionDate,
          status: this.item.status,
          assignTo: this.item.assignTo,
          remarksArray: this.remarksArray,
          projectTaskId: this.item._id
        })
        return null
      }
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: false,
        message: 'Only task members can edit a task.',
        callback: () => {}
      })
    },
    onRemarkSave () {
      if (!this.remark) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Please add remarks.',
          callback: () => {}
        })
        return
      }

      this.loading = true

      const schema = {
        remarks: [{ message: this.remark }]
      }
      this.$store.dispatch({
        type: 'projectTask/saveData',
        model: 'projectTask',
        schema,
        isCreate: false,
        id: this.item._id,
        successMessage: 'Remark added successfully',
        successCallback: () => {
          this.remark = ''
          this.loading = false
          this.$emit('reload-page')
        },
        rejectCallback: () => {
          this.remark = ''
          this.loading = false
        }
      })
    },
    onViewMembers () {
      this.$store.commit({
        type: 'project/set',
        showAssigneeModal: true
      })
    }
  }
}
</script>

<style scoped>
  .overflow-container {
    max-height: 250px;
    overflow-y: auto;
  }
</style>

<!--
- File name: AddProjectTaskModal.vue
-
- Program description:
- Modal used for editing and creating Project Tasks
-->

<template>
  <v-dialog
    v-model="showDialog"
    persistent
    width="900"
  >
    <v-card
      class="px-10 py-5"
      min-height="800"
    >
      <v-card-title class="px-0">
        {{ modalHeader }}
      </v-card-title>
      <v-row class="pt-10">
        <v-col class="py-0">
          <v-text-field
            v-model="title"
            class="required-field"
            label="Title"
            :disabled="loading || isCompleted || isOverdue"
            :loading="loading"
            outlined
            :error-messages="genericError('title', 'Title')"
            @input="onVuelidate('title')"
            @blur="onVuelidate('title')"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col class="py-0">
          <v-textarea
            v-model="description"
            class="required-field"
            label="Description"
            :disabled="loading || isCompleted || isOverdue"
            :loading="loading"
            outlined
            :error-messages="genericError('description', 'Description')"
            @input="onVuelidate('description')"
            @blur="onVuelidate('description')"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col
          class="py-0"
        >
          <DateField
            :date-value="expectedStartDate"
            date-class=""
            label="Start Date"
            is-clearable
            :loading="loading"
            :disabled="loading || operation === 'view' || isCompleted || isOverdue"
            :error-messages="genericError('expectedStartDate', 'Start Date')"
            @input="onInput($event, 'expectedStartDate')"
            @blur="onVuelidate('expectedStartDate')"
          />
        </v-col>
        <v-col
          class="py-0"
        >
          <DateField
            :date-value="expectedCompletionDate"
            date-class=""
            label="Expected Completion Date"
            is-clearable
            :loading="loading"
            :disabled="loading || operation === 'view' || isCompleted || isOverdue"
            use-min-date
            :min-date-value="expectedStartDate"
            :error-messages="genericError('expectedCompletionDate', 'Expected Completion Date')"
            @input="onInput($event, 'expectedCompletionDate')"
            @blur="onVuelidate('expectedCompletionDate')"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col class="py-0">
          <MembersField
            :member-values="assignTo"
            :members-dropdown="members"
            :loading="loading"
            :disabled="loading || isCompleted || isOverdue"
            @member-select="onMemberSelect($event)"
          />
        </v-col>
        <v-col class="py-0">
          <v-select
            v-model="status"
            class="required-field"
            label="Status"
            :items="statusItems"
            :loading="loading"
            :disabled="loading || isCompleted"
            outlined
            :error-messages="genericError('status', 'Status')"
            @input="onVuelidate('status')"
            @blur="onVuelidate('status')"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col class="py-0">
          <v-text-field
            v-model="remarks"
            label="Add Remarks"
            :disabled="loading || isCompleted || isOverdue"
            :loading="loading"
            outlined
            hint="Optional"
            persistent-hint
          />
          <v-container class="d-flex justify-end pa-0">
            <v-btn
              v-if="remarks"
              class="text-capitalize"
              :disabled="loading || isCompleted || isOverdue"
              :loading="loading"
              color="primary"
              @click="onRemarkSubmit()"
            >
              Submit
            </v-btn>
          </v-container>
        </v-col>
      </v-row>
      <v-row>
        <v-col class="py-0">
          <Remarks
            :remarks="remarksArray"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col
          md="5"
        >
          <DocumentPicker
            :disabled="isCompleted || isOverdue"
            hint="Supported formats: Word, PDF, Excel, JPG, and PNG"
            @file-picked="$_addFilesToList"
          />
        </v-col>
        <v-col
          md="7"
        >
          <DocumentsList
            :documents="newDocs"
            :disabled="isCompleted"
            @archive="$_removeFileFromList($event)"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-container
          class="pa-0 container__buttons"
        >
          <SaveCancelButtons
            :disabled="saveButtonIsDisabled"
            @save="onSaveClick()"
            @cancel="onCancelClick()"
          />
        </v-container>
      </v-row>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { validationErrors, validationMixin } from '@/utils/validations'

import fieldValidations from '../../validations/projectTask'
import DateField from '../../../../components/etc/DateField.vue'
import DocumentsList from '../../../../components/etc/DocumentsList.vue'
import DocumentPicker from '../../../../components/etc/DocumentPicker.vue'
import SaveCancelButtons from '../buttons/SaveCancelButtons.vue'
import MembersField from '../fields/MembersField.vue'
import { fileUploadForm } from '@/utils/helpers'
import fileInputMixin from '@/mixins/fileInputMixin'
import projectMixin from '../../mixins'
import crud from '@/rest/crud'
import Remarks from '../Remarks.vue'

export default {
  name: 'AddProjectTaskModal',
  components: {
    SaveCancelButtons,
    DateField,
    MembersField,
    DocumentPicker,
    DocumentsList,
    Remarks
  },
  mixins: [
    validationMixin,
    projectMixin,
    fileInputMixin
  ],
  data: () => ({
    newDocs: [],
    statusItems: [],
    isStatusChanged: false,
    loading: false
  }),
  computed: {
    ...validationErrors,
    ...mapFields('project', {
      members: 'members'
    }),
    ...mapFields('projectTask', {
      showDialog: 'showDialog',
      operation: 'operation',
      title: 'title',
      description: 'description',
      expectedStartDate: 'expectedStartDate',
      actualStartDate: 'actualStartDate',
      expectedCompletionDate: 'expectedCompletionDate',
      actualCompletionDate: 'actualCompletionDate',
      assignTo: 'assignTo',
      documents: 'documents',
      status: 'status',
      remarks: 'remarks',
      remarksArray: 'remarksArray',
      projectTaskId: 'projectTaskId'
    }),
    ...mapFields('profile', {
      profilePictureUrl: 'info.profilePictureUrl',
      fullName: 'info.fullName'
    }),
    isCompleted () {
      return !this.isStatusChanged && this.status === 'Completed'
    },
    isOverdue () {
      return !this.isStatusChanged && this.status === 'Overdue'
    },
    saveButtonIsDisabled () {
      return this.status === 'Overdue'
    },
    documentsArray () {
      return [...this.documents, ...this.newDocs]
    },
    modalHeader () {
      const config = {
        add: 'Add New Task',
        edit: 'Edit Task'
      }

      return config[`${this.operation}`] || ''
    },
    id () {
      return this.$route.params.id
    }
  },
  watch: {
    showDialog (newVal) {
      if (newVal) {
        this.setStatusItems()
      }
    }
  },
  methods: {
    onInput ($event, name) {
      this.$store.commit({
        type: 'projectTask/set',
        [`${name}`]: $event
      })
      this.onVuelidate(name)
    },
    setStatusItems () {
      const statusArray = ['Not Yet Started', 'Active', 'On Hold', 'Completed']
      if (this.operation === 'add') this.statusItems = statusArray.splice(0, 2)
      if (this.operation === 'edit') this.statusItems = this.status === 'Not Yet Started' ? statusArray : statusArray.splice(1)
      if (this.expectedCompletionDate && this.expectedCompletionDate < this.getCurrentDate()) this.statusItems = [...this.statusItems.filter(status => status !== 'Completed'), 'Overdue']
    },
    onAddProjectTask () {
      this.$store.commit({
        type: 'projectTask/set',
        operation: 'add'
      })
    },
    onMemberSelect ({ $event, attrs }) {
      let assignTo = []

      if (!attrs.inputValue) {
        assignTo = [...this.assignTo, $event]
      } else {
        assignTo = this.assignTo.filter(({ _id }) => _id !== $event._id)
      }

      this.$store.commit({
        type: 'projectTask/set',
        assignTo
      })
    },
    async uploadDocument (files, id) {
      const body = { ...this.getSchema(), documents: files }
      const filesForm = fileUploadForm(['documents'], body)
      const resp = await crud('attachment/projectTask').createForm(filesForm, {}, id || this.projectTaskId, 'documents')
      const { entry } = await resp.json()
      if (!resp.ok) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: `File upload error: ${resp.error || resp.message}`,
          callback: () => {
          }
        })
        return
      }
      this.$store.commit({
        type: 'documents/set',
        shouldReloadTable: true
      })
      this.documents = entry.documents
    },
    async onSaveClick () {
      this.$v.$touch()

      if (!this.$v.$invalid) {
        this.loading = true

        const hasInvalid = this.newDocs.some(doc => doc.isInvalid)

        if (hasInvalid) {
          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: false,
            message: 'Upload Failed',
            additionalMessage: 'We are unable to upload your files as an error has occurred.',
            callback: () => {
              this.loading = false
            }
          })
          return
        }

        const successCallback = async ({ entry }) => {
          await this.uploadDocument(this.newDocs, entry && entry._id)
          this.reset()
          this.$emit('reload-page')
        }

        await this.$store.dispatch({
          type: 'projectTask/saveData',
          model: 'projectTask',
          schema: this.getSchema(),
          isCreate: this.operation === 'add',
          id: this.projectTaskId,
          successMessage: `Task has been ${this.operation === 'add' ? 'created' : 'saved'} successfully`,
          successCallback
        })

        this.loading = false
      }
    },
    getAssignTo () {
      if (Array.isArray(this.assignTo) && this.assignTo.length > 0) {
        return this.assignTo.map(({ _id }) => _id)
      }

      return null
    },
    getRemarks () {
      const reduced = this.remarksArray.reduce((acc, val) => {
        if (val.justAdded) {
          acc.push({ message: val.message })
        }

        return acc
      }, [])

      return reduced
    },
    getCurrentDate () {
      const date = new Date()

      return date.toISOString().slice(0, 10)
    },
    getSchema () {
      const dateCompleted = this.status === 'Completed' ? this.getCurrentDate() : null

      return {
        title: this.title,
        description: this.description,
        status: this.status,
        expectedStartDate: this.expectedStartDate,
        expectedCompletionDate: this.expectedCompletionDate,
        project: this.id,
        dateCompleted,
        assignTo: this.getAssignTo(),
        remarks: this.getRemarks()
      }
    },
    onCancelClick () {
      this.$store.commit({
        type: 'confirmationDialog/DEFAULT_CANCEL_DIALOG',
        callback: this.reset
      })
    },
    onVuelidate (name) {
      if (name === 'status') {
        this.setExpectedDates()
        this.isStatusChanged = true
      }
      this.$v[`${name}`].$touch()
    },
    onRemarkSubmit () {
      const remark = {
        name: this.fullName,
        message: this.remarks,
        profilePictureUrl: this.profilePictureUrl,
        date: this.getCurrentDate(),
        justAdded: true
      }

      this.$store.commit({
        type: 'projectTask/set',
        remarksArray: [remark, ...this.remarksArray],
        remarks: ''
      })
    },
    setExpectedDates () {
      if (this.status === 'Active' && !this.expectedStartDate) this.expectedStartDate = this.getCurrentDate()
      if (this.status === 'Completed' && !this.expectedCompletionDate) {
        this.expectedStartDate = this.getCurrentDate()
        this.expectedCompletionDate = this.getCurrentDate()
      }
    },
    reset () {
      this.$store.commit({
        type: 'projectTask/reset'
      })
      this.newDocs = []
      this.isStatusChanged = false

      this.$v.$reset()
    }
  },
  validations () {
    return fieldValidations
  }
}
</script>

<style scoped>
  .container__buttons {
    right: 40px;
    bottom: 5%;
  }
</style>

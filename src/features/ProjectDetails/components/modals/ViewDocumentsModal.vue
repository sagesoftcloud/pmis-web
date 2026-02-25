<!--
- File name: ViewDocumentsModal.vue
-
- Program description:
- Modal for displaying a
- list of uploaded documents
- for tasks, budget, accounting, and
- cash management
-->

<template>
  <v-dialog
    v-model="showDialog"
    persistent
    width="75%"
  >
    <v-card
      elevation="0"
    >
      <v-toolbar
        dense
        flat
      >
        <v-spacer />
        <v-btn
          icon
          @click="onCloseDialog"
        >
          <v-icon>
            mdi-close
          </v-icon>
        </v-btn>
      </v-toolbar>
      <v-container class="px-10 pb-5">
        <v-row>
          <v-col
            class="py-0"
          >
            <v-card-title class="px-0 pt-0 text-h5 font-weight-bold">
              {{ cardTitle }}
            </v-card-title>
          </v-col>
        </v-row>
        <template v-if="isInfraFinance">
          <v-row>
            <v-col
              md="5"
            >
              <DocumentPicker
                :disabled="!showLabel('canPatchProject')"
                hint="Supported formats: Word, PDF, Excel, JPG, and PNG"
                @file-picked="$_addFilesToList"
              />
            </v-col>
            <v-col
              md="7"
            >
              <DocumentsList
                :documents="newDocs"
                :disabled="!showLabel('canPatchProject')"
                @archive="$_removeFileFromList($event)"
              />
            </v-col>
          </v-row>
          <v-row>
            <v-col
              class="d-flex flex-row-reverse"
            >
              <v-btn
                :loading="loading"
                :disabled="!hasDocumentAdded"
                color="green"
                class="ma-2 white--text"
                @click="uploadDocumentHandler('documents', projectId)"
              >
                Upload File{{ hasDocumentAdded > 1 ? 's' : '' }}
                <v-icon
                  right
                  dark
                >
                  mdi-cloud-upload
                </v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </template>
        <v-row>
          <v-col
            class="py-0 mb-10"
          >
            <CustomCrudTable
              ref="table"
              :headers="headers"
              :dataview="dataview"
              :model="model"
              delete-model="project"
              :delete-privilege="deletePrivilege"
              store-name="documents"
              :can-archive="projectTaskOnly"
              :right-buttons="rightButtons"
              :should-reload-table="shouldReloadTable"
              :show-edit-icon="false"
              :show-delete-icon="projectsAndProjectTask"
              :show-left-buttons="projectTaskOnly"
              :show-download-icon="true"
              :is-custom-deletion="true"
              sort-default="originalname"
              :advanced-query="advancedQueryHandler"
              :custom-download-function="downloadTaggedDocument"
              :show-select="projectTaskOnly"
              :slot-columns="slotColumns"
              @custom-delete-function="customDelete"
              @edit="onEdit($event)"
              @change-view="changeView"
              @recover-files="onRecoverFiles"
            >
              <template #customOriginalnameColumn="{ item }">
                <p class="mb-0">
                  {{ fileNameEllipsis(item.originalname, fileNameCharacterCount) }}
                  <span class="ml-2 grey--text">
                    {{ bytesConverter(item.size) }}
                  </span>
                </p>
                <p
                  v-if="isDownloading && downloadingId === item._id"
                  class="mb-0"
                >
                  Loading...
                  <span><v-progress-linear
                    indeterminate
                    color="primary"
                  /></span>
                </p>
              </template>
              <template #customUploadDateColumn="{ item }">
                <p class="grey--text mb-0">
                  {{ formatDate(item.uploadDate) }}
                </p>
              </template>
            </CustomCrudTable>
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import moment from 'moment-timezone'
import CustomCrudTable from '../../../../components/maroon-vue-components/CustomCrudTable.vue'
import crud from '../../../../rest/crud'
import { bytesConverter, fileNameEllipsis, documentsFormData } from '@/utils/helpers'

import fileInputMixin from '@/mixins/fileInputMixin'
import projectMixin from '../../mixins'
import DocumentsList from '../../../../components/etc/DocumentsList.vue'
import DocumentPicker from '../../../../components/etc/DocumentPicker.vue'
import { privilegeMixin } from 'session-plugin'

export default {
  name: 'ViewDocumentsModal',
  components: {
    CustomCrudTable,
    DocumentsList,
    DocumentPicker
  },
  mixins: [
    fileInputMixin,
    projectMixin,
    privilegeMixin
  ],
  data: () => ({
    loading: false,
    archiveView: false,
    isDownloading: false,
    downloadingId: null,
    slotColumns: [
      'originalname',
      'uploadDate'
    ],
    newDocs: []
  }),
  computed: {
    ...mapFields('documents', {
      showDialog: 'showDialog',
      operation: 'operation',
      shouldReloadTable: 'shouldReloadTable',
      hasChanges: 'hasChanges'
    }),
    ...mapFields('project', {
      financeId: 'finance'
    }),
    ...mapFields('lineItemBudget', {
      isBOQ: 'isBOQ'
    }),
    id () {
      return this.$route.params.id
    },
    cardTitle () {
      const defaultLabel = 'Uploaded Documents'
      const labelContainer = {
        financeDocument: 'Finance Documents',
        tagged: defaultLabel,
        task: !this.archiveView ? defaultLabel : 'Archived Documents'
      }
      return labelContainer[`${this.operation}`]
    },
    headers () {
      const items = [
        {
          sortable: true,
          text: 'Task Title',
          value: 'title',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: true,
          text: 'File Name',
          value: 'originalname',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: true,
          text: 'Uploaded By',
          value: 'fullName',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: true,
          text: 'Upload Date',
          value: 'uploadDate',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        }
      ]

      if (!this.archiveView) {
        items.push(
          {
            sortable: false,
            text: 'Action',
            value: 'actions',
            align: 'center',
            class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
          }
        )
      }

      return ['financeDocument', 'tagged'].includes(this.operation) ? items.slice(1) : items
    },
    rightButtons () {
      return this.archiveView ? [
        {
          icon: '',
          text: 'Recover',
          emitName: 'recover-files',
          color: 'success',
          privilege: 'canPatchProjectTask'
        }
      ] : []
    },
    model () {
      const modelContainer = {
        financeDocument: 'project',
        tagged: 'finance',
        task: 'projectTask'
      }
      return modelContainer[`${this.operation}`]
    },
    dataview () {
      const dataViewContainer = {
        financeDocument: 'documents',
        tagged: 'documents',
        task: `${this.archiveView ? 'archivedFiles' : 'documents'}`
      }

      return dataViewContainer[`${this.operation}`]
    },
    fileNameCharacterCount () {
      return this.$vuetify.breakpoint.name === 'xl' ? 30 : 20
    },
    documentsArray () {
      return [...this.newDocs]
    },
    projectId () {
      return this.$route.params.id
    },
    hasDocumentAdded () {
      return this.newDocs.length
    },
    isInfraFinance () {
      return this.isBOQ && this.operation === 'financeDocument'
    },
    // CrudTable properties
    advancedQueryHandler () {
      const queryContainer = {
        financeDocument: { documentId: this.$route.params.id },
        tagged: { documentId: this.financeId },
        task: { project: this.$route.params.id }
      }
      return queryContainer[`${this.operation}`]
    },
    deletePrivilege () {
      const privContainer = {
        projectTask: 'canPatchProjectTask',
        project: 'canPatchProject',
        finance: ''
      }
      return privContainer[`${this.model}`]
    },
    projectTaskOnly () {
      return this.model === 'projectTask'
    },
    projectsAndProjectTask () {
      return ['projectTask', 'projects'].includes(this.model)
    }
  },
  watch: {
    operation (newVal, oldVal) {
      if (oldVal) {
        this.shouldReloadTable = true
      }
    }
  },
  methods: {
    checkForSameDocs () {
      const result = this.newDocs.some(f => {
        return this.$refs.table.tableItems.some(doc => doc.originalname === f.name)
      })
      return result
    },
    async uploadDocumentHandler (fieldName, id) {
      this.loading = true
      this.shouldReloadTable = false

      const hasInvalid = this.newDocs.some(doc => doc.isInvalid)
      const hasSameDoc = this.checkForSameDocs()
      const additionalMessage = hasSameDoc
        ? 'Can not upload file with the same name on the given project.'
        : 'We are unable to upload your files as an error has occurred.'
      if (hasInvalid || hasSameDoc) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Upload Failed',
          additionalMessage,
          callback: () => {
            this.loading = false
          }
        })
        return
      }

      const filesForm = documentsFormData(this.newDocs, fieldName)
      const resp = await crud('attachment/project').createForm(filesForm, {}, id, fieldName)

      const isSuccess = resp.ok
      const message = isSuccess ? 'File upload complete' : `File upload error: ${resp.error || resp.message}`
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess,
        message,
        callback: () => {
          this.shouldReloadTable = true
        }
      })
      this.loading = false
      this.newDocs = []
    },
    fileNameEllipsis,
    bytesConverter,
    formatDate (date) {
      const formattedDate = moment(date).tz('Asia/Manila').format('YYYY-MM-DD')
      const dateContainer = {
        financeDocument: formattedDate,
        tagged: formattedDate,
        task: date
      }

      return dateContainer[`${this.operation}`]
    },
    changeView (val) {
      this.archiveView = val
    },
    customDelete (selectedFiles) {
      if (selectedFiles.length === 0) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Please select file/s to archive.'
        })
        return
      }
      const callbackContainer = (operation) => {
        const container = {
          financeDocument: () => this.deleteInfraFinanceDoc(selectedFiles),
          task: () => this.deleteFiles(ids)
        }
        return container[`${operation}`]()
      }
      const ids = selectedFiles.map(item => item._id)

      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        title: `Are you sure you want to ${this.model === 'projectTask' ? 'archive' : 'delete'}?`,
        message: this.model !== 'projectTask' ? 'This process cannot be undone.' : '',
        callback: () => callbackContainer(this.operation),
        show: true
      })
    },
    async deleteInfraFinanceDoc (value) {
      const [file] = value
      this.setFileLoading(file._id, true)
      const resp = await crud('attachment/project').deleteFile(this.id, 'documents', file.filename)

      const successCallback = () => {
        this.shouldReloadTable = true
        this.setFileLoading(file._id, false)
      }
      const isSuccess = resp.ok
      const message = isSuccess
        ? 'File deleted successfully.'
        : `File delete error: ${(await resp.json()).error}`

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess,
        message,
        callback: isSuccess ? successCallback() : () => {}
      })
    },
    async deleteFiles (ids) {
      const resp = await crud(`attachment/project/${this.id}/documents/archive/multiple`).operateMultipleFiles({ fileIds: Array.isArray(ids) ? [...ids] : [ids] })
      const data = await resp.json()

      const successCallback = () => {
        this.shouldReloadTable = true
        this.hasChanges = true
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? `File/s ${this.model === 'projectTask' ? 'archived' : 'deleted'} successfully.` : data.error,
        callback: resp.ok ? successCallback : () => {}
      })
    },
    async operateTaggedDocuments (selected, operation) {
      const resp = await crud(`attachment/project/${this.$route.params.id}/documents/${operation}/multiple`).operateMultipleFiles({ taggedDocuments: selected })
      const data = await resp.json()

      const successCallback = () => {
        this.shouldReloadTable = true
      }

      let operationMessage = 'recovered'

      if (operation !== 'activate') {
        operationMessage = this.model === 'projectTask' ? 'archived' : 'deleted'
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? `File/s ${operationMessage} successfully.` : data.error || data.message,
        callback: resp.ok ? successCallback() : () => {}
      })
    },
    downloadTaggedDocument (item) {
      this.setFileLoading(item._id, true)
      const modelContainer = {
        tagged: 'finance',
        financeDocument: 'project',
        task: 'projectTask'
      }
      const route = `attachment/${modelContainer[`${this.operation}`]}/${item.taskId || item.documentId}`

      this.$_download(route, [item], () => {
        this.setFileLoading(item._id, false)
      })
    },
    setFileLoading (id, value) {
      this.downloadingId = id
      this.isDownloading = value
    },
    async onRecoverFiles (selected) {
      if (selected.length === 0) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Please select file/s to recover.'
        })
        return
      }

      if (this.operation === 'financeDocument') {
        this.operateTaggedDocuments(selected, 'activate')
        return
      }

      const ids = selected.map(item => item._id)
      const resp = await crud(`attachment/project/${this.id}/documents/activate/multiple`).operateMultipleFiles({ fileIds: [...ids] })
      if (!resp.ok) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: (await resp.json()).error
        })
        return
      }

      const successCallback = () => {
        this.shouldReloadTable = true
        this.hasChanges = true
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: true,
        message: 'File/s recovered successfully.',
        callback: successCallback
      })
    },
    onCloseDialog () {
      this.shouldReloadTable = false
      this.newDocs = []
      this.showDialog = false
      this.archiveView = false
      if (this.operation === 'task' && this.hasChanges) {
        this.$emit('reload-page')
        this.hasChanges = false
      }
    }
  }
}
</script>

<!--
- File name: FinancePage.vue
-
- Program description:
- This component renders the the details
- of the finance item and also lets the
- user delete, upload, and download finance
- documents
-
-->

<template>
  <v-container>
    <v-card
      class="pa-5"
      elevation="0"
    >
      <v-row>
        <v-col cols="5">
          <v-col class="my-n1 ml-n3">
            <p
              class="text-h5 font-weight-bold px-0 pt-0"
            >
              {{ state.projectName }}
            </p>
          </v-col>
        </v-col>
        <v-col cols="2" />
        <v-col cols="5">
          <v-container class="pa-0 d-flex justify-end">
            <v-card-subtitle
              v-if="!isAdmin"
              class="font-weight-bold font-size-18 pa-0 d-flex align-center"
            >
              Status:
              <span class="font-weight-regular ml-2 mr-5 font-size-18">
                {{ state.status }}
              </span>
            </v-card-subtitle>
            <v-card-actions class="mt-n2">
              <v-btn
                v-if="showLabel('canObligateFinance')"
                class="text-capitalize mr-3"
                :disabled="isModalButtonDisabled('obligate')"
                color="primary"
                :style="{ borderRadius: '7px', width: '120px' }"
                @click="onEditItem('obligate')"
              >
                Obligation
              </v-btn>
              <v-btn
                v-if="showLabel('canAddDisbursementFinance')"
                class="text-capitalize mr-3"
                :disabled="isModalButtonDisabled('addDisbursement')"
                color="primary"
                :style="{ borderRadius: '7px', width: '120px' }"
                @click="onEditItem('addDisbursement')"
              >
                Disbursement
              </v-btn>
              <v-btn
                v-if="showLabel('canAddChecksFinance')"
                class="text-capitalize mr-5"
                :disabled="isModalButtonDisabled('addChecks')"
                color="primary"
                :style="{ borderRadius: '7px', width: '120px' }"
                @click="onEditItem('addChecks')"
              >
                Payment
              </v-btn>
            </v-card-actions>
            <div class="pa-0 d-flex align-content-center">
              <BackButtonIcon
                @back="onBack()"
              />
            </div>
          </v-container>
        </v-col>
      </v-row>
      <v-row class="mt-n7 mb-1 mr-11">
        <v-card-subtitle class="pa-0 ml-3 font-size-18 font-weight-bold">
          {{ state.projectType }}
        </v-card-subtitle>
        <v-spacer />
        <v-card-subtitle
          v-if="isAdmin"
          class="font-weight-bold font-size-18 pa-0"
        >
          Status:
          <span class="font-weight-regular ml-2 mr-5 font-size-18">
            {{ state.status }}
          </span>
        </v-card-subtitle>
      </v-row>
      <v-row
        class="mb-3"
      >
        <v-col
          cols="4"
          class="mt-n1"
        >
          <v-row class="mb-5">
            <FinanceExportButton />
          </v-row>
          <v-container
            v-for="(col, index) in leftColumns"
            :key="`${col.label}-${index}`"
            class="pa-0 d-flex justify-space-between"
          >
            <p
              class="font-weight-bold mb-0 mr-5"
            >
              {{ col.label }}:
            </p>
            <p
              :style="{ color: col.color || 'black' }"
            >
              {{ getLeftColumnValue(col) }}
            </p>
          </v-container>
        </v-col>
        <v-col
          cols="4"
        >
          <v-row
            :class="`ml-0 ${state.lineItemBudget.length > 6 && 'mr-3'} mb-3 d-flex justify-space-between`"
          >
            <p
              class="font-weight-bold mb-0 mr-5"
            >
              Item Types:
            </p>
            <p
              class="font-weight-bold mb-0 mr-5"
            >
              Total
            </p>
          </v-row>

          <v-container
            class="overflow-y-auto d-inline-flex justify-start flex-column mb-5"
            style="border: 2px solid lightblue; border-radius: 5px; height: 250px;"
          >
            <div
              v-for="(item, index) in state.lineItemBudget"
              :key="`${item.itemType}-${index}`"
              class="d-flex justify-space-between"
            >
              <p class="font-weight-bold">
                {{ stringEllipsis(item.itemType,30) }}
              </p>
              <p>{{ formatNumberWithCommas(item.subTotal) }}</p>
            </div>
          </v-container>
        </v-col>
        <v-col
          cols="4"
        >
          <v-row
            class="ml-3 mr-3"
          >
            <p
              class="font-weight-bold mb-0 mr-5"
            >
              Documents:
            </p>
          </v-row>
          <v-container
            class="mt-3"
          >
            <DocumentsList
              :documents="documentsArray"
              :item-button="docItemButton"
              :extra-buttons="docExtraButtons"
              :disabled="state.status === 'Completed'"
              :can-download="showLabel('canDownloadFinanceDocument')"
              @download="downloadFile($event)"
              @preview="previewFile($event)"
              @delete="deleteFile($event)"
            />
            <v-progress-linear
              v-if="loading || isPreviewLoading"
              indeterminate
              color="primary"
            />
          </v-container>
        </v-col>
      </v-row>

      <v-btn
        v-for="tab in tableTabs"
        :key="tab.name"
        :text="columnsDisplayed !== tab.column"
        color="primary"
        @click="columnsDisplayed = tab.column"
      >
        {{ tab.name }}
      </v-btn>
      <v-data-table
        :headers="headers"
        disable-sort
        :items="state.obligateArray"
        :group-by="groupBy"
        class="elevation-1"
      >
        <template
          v-if="columnsDisplayed === 'cashier'"
          v-slot:[`group`]="{items: contents}"
        >
          <tr :style="{backgroundColor: '#D3D3D3'}">
            <th
              :colspan="groupColSpan.dvNumber"
              class="my-0 font-weight-bold text-h6"
            >
              DV #: {{ contents[0].DVNumber }}
            </th>
            <th
              :colspan="groupColSpan.total"
              class="my-0 font-weight-bold"
            >
              Total: {{ formatNumberWithCommas(computeSubtotal(contents)) }}
            </th>
            <th
              :colspan="groupColSpan.total"
              class="my-0 font-weight-bold"
            >
              Total: {{ formatNumberWithCommas(computeSubtotal(contents, 'netAmount')) }}
            </th>
            <th
              :colspan="groupColSpan.date"
              class="my-0 font-weight-bold"
            >
              {{ contents[0].date }}
            </th>
            <th
              :colspan="groupColSpan.checkNumber"
              class="my-0 font-weight-bold"
            >
              {{ contents[0].checkOrADANumber }}
            </th>
          </tr>
          <template v-for="(orsGroup, orsGroupIndex) in groupByOrNumber(contents)">
            <tr
              :key="`${contents[0].ORNumber}-${orsGroup}-${orsGroupIndex}`"
              :style="{backgroundColor: '#E8E9EB'}"
            >
              <th
                colspan="3"
                class="my-0 font-weight-bold"
              >
                ORS #: {{ orsGroup[0].ORNumber }}
              </th>
              <th
                colspan="1"
                class="my-0 font-weight-bold"
              >
                Total: {{ formatNumberWithCommas(computeTotalAmount(orsGroup, 'gross')) }}
              </th>
              <th
                colspan="4"
                class="my-0 font-weight-bold"
              >
                Total: {{ formatNumberWithCommas(computeTotalAmount(orsGroup, 'netAmount')) }}
              </th>
            </tr>
            <tr
              v-for="(orsItem, orsItemIndex) in orsGroup"
              :key="`${orsItem.name}-${orsGroupIndex}-${orsItemIndex}`"
            >
              <td :style="{ maxWidth: '200px' }">
                {{ orsItem.name }}
              </td>
              <td>
                {{ orsItem.particulars }}
              </td>
              <td>
                {{ orsItem.payee }}
              </td>
              <td>
                {{ formatNumberWithCommas(orsItem.gross) }}
              </td>
              <td>
                {{ formatNumberWithCommas(orsItem.netAmount) }}
              </td>
              <td colspan="2" />
            </tr>
          </template>
        </template>
        <template v-slot:[`group.header`]="{items: contents}">
          <th :colspan="groupColSpan.ors">
            <v-card-text class="my-0 ml-n3 font-weight-bold text-h6">
              ORS #: {{ contents[0].ORNumber }}
            </v-card-text>
          </th>
          <th :colspan="groupColSpan.total">
            <v-card-text :class="`my-0 ml-n${columnsDisplayed === 'accountingOfficer' ? '13' : '3'} font-weight-bold`">
              {{ `${columnsDisplayed === 'accountingOfficer' ? 'Gross DV Amount: ' : 'Total: '} ${formatNumberWithCommas(computeSubtotal(contents))}` }}
            </v-card-text>
          </th>
          <th
            v-if="columnsDisplayed === 'accountingOfficer'"
            :colspan="2"
          >
            <span>
              <v-card-text
                class="my-0 ml-n3 font-weight-bold text-h6"
              >
                DV #: {{ contents[0].DVNumber || 'N/A' }}
              </v-card-text>
            </span>
          </th>
          <th
            v-if="columnsDisplayed === 'accountingOfficer'"
            :colspan="8"
          >
            <span>
              <v-card-text
                class="my-0 ml-n3 font-weight-bold text-right"
              >
                Net DV Amount: {{ formatNumberWithCommas(computeTotalAmount(contents, 'netAmount')) }}
              </v-card-text>
            </span>
          </th>
          <th
            v-if="columnsDisplayed === 'cashier'"
            :colspan="1"
          >
            <span>
              <v-card-text
                class="my-0 ml-n3 font-weight-bold"
              >
                Check/ADA #: {{ contents[0].checkOrADANumber || 'N/A' }}
              </v-card-text>
            </span>
          </th>
        </template>
        <template v-slot:[`item.isVatable`]="{ item }">
          {{ item.isTaxable ? (item.isVatable ? 'VAT' : 'Non-VAT') : '---' }}
        </template>
        <template v-slot:[`item.isTaxable`]="{ item }">
          {{ item.isTaxable ? 'Taxable' : 'Non-Taxable' }}
        </template>
        <template v-slot:[`item.itemType`]="{ item }">
          <td :style="{ maxWidth: '150px' }">
            {{ `${item.itemCategory} (${item.itemType})` }}
          </td>
        </template>
        <template v-slot:[`item.name`]="{ item }">
          <td :style="{ maxWidth: '150px' }">
            {{ item.name }}
          </td>
        </template>
        <template v-slot:[`item.cvat`]="{ item }">
          {{ item.isTaxable ? formatNumberWithCommas(item.cvat) : '---' }}
        </template>
        <template v-slot:[`item.pcv`]="{ item }">
          {{ item.isTaxable ? formatNumberWithCommas(item.pcv) : '---' }}
        </template>
        <template v-slot:[`item.ewt`]="{ item }">
          {{ item.isTaxable ? formatNumberWithCommas(item.ewt) : '---' }}
        </template>
        <template v-slot:[`item.taxAmount`]="{ item }">
          {{ item.isTaxable ? formatNumberWithCommas(item.taxAmount) : '---' }}
        </template>

        <template v-slot:[`item.taxPercentage`]="{ item }">
          {{ item.isTaxable ? `${item.taxPercentage}%` : '---' }}
        </template>
        <template v-slot:[`item.pcvTaxPercentage`]="{ item }">
          {{ item.isTaxable ? `${item.pcvTaxPercentage}%` : '---' }}
        </template>

        <template v-slot:[`item.quantity`]="{ item }">
          {{ formatNumberWithCommas(item.quantity) }}
        </template>
        <template v-slot:[`item.obligatedAmount`]="{ item }">
          {{ formatNumberWithCommas(item.obligatedAmount) }}
        </template>
        <template v-slot:[`item.gross`]="{ item }">
          {{ formatNumberWithCommas(item.gross) }}
        </template>
        <template v-slot:[`item.unpaidObligation`]="{ item }">
          {{ formatNumberWithCommas(parseFloat(item.unpaidObligation)) }}
        </template>
        <template v-slot:[`item.taxableAmount`]="{ item }">
          {{ formatNumberWithCommas(item.taxableAmount) }}
        </template>
        <template v-slot:[`item.LDOtherDeduction`]="{ item }">
          {{ formatNumberWithCommas(item.LDOtherDeduction) }}
        </template>
        <template v-slot:[`item.netAmount`]="{ item }">
          {{ formatNumberWithCommas(item.netAmount) }}
        </template>
      </v-data-table>
    </v-card>
    <v-container
      pa-0
    >
      <v-card class="pa-5 mt-5">
        <v-row>
          <v-col
            md="5"
          >
            <DocumentPicker
              hint="Supported formats: Word, PDF, Excel, JPG, and PNG"
              @file-picked="addFilesToList"
            />
            <v-progress-linear
              v-if="loading"
              indeterminate
              color="primary"
            />
          </v-col>
          <v-col
            md="7"
          >
            <DocumentsList
              :documents="unsavedDocs"
              @archive="removeItemFromList($event)"
            />
            <v-progress-linear
              v-if="loading"
              indeterminate
              color="primary"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-spacer />
          <v-col
            sm="2"
            class="mt-5 d-flex justify-end"
          >
            <v-btn
              color="success"
              width="150"
              :disabled="state.status === 'Completed' || loading || !unsavedDocs.length"
              @click="uploadDocument"
            >
              {{ loading ? 'Loading...' : 'Save' }}
            </v-btn>
          </v-col>
        </v-row>

        <DocumentViewModal
          :is-doc-view-open="isDocViewOpen"
          :pdf-url="pdfUrl"
          @close="isDocViewOpen = false"
        />
      </v-card>
    </v-container>
    <ObligateAddEditModal
      @reload="onReset"
      @get-array="getObligateArray"
    />
  </v-container>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatNumberWithCommas, fileUploadForm, stringEllipsis } from '@/utils/helpers'
import { privilegeMixin } from 'session-plugin'
import crud from '@/rest/crud'
import financeStore from '../store/finance'
import BackButtonIcon from '@/components/etc/BackButtonIcon.vue'
import ObligateAddEditModal from './ObligateAddEditModal.vue'
import FinanceExportButton from './FinanceExportButton.vue'
import DocumentViewModal from './DocumentViewModal.vue'
import DocumentsList from '@/components/etc/DocumentsList.vue'
import DocumentPicker from '@/components/etc/DocumentPicker.vue'
import fileInputMixin from '@/mixins/fileInputMixin'

export default {
  name: 'FinancePage',
  components: {
    BackButtonIcon,
    ObligateAddEditModal,
    DocumentPicker,
    FinanceExportButton,
    DocumentsList,
    DocumentViewModal
  },
  mixins: [
    fileInputMixin,
    privilegeMixin
  ],
  data: () => ({
    columnsDisplayed: 'budgetOfficer',
    isDocViewOpen: false,
    page: 1,
    loading: false,
    isPreviewLoading: false,
    pdfUrl: null,
    unsavedDocs: [],
    tableTabs: [
      { name: 'Budget', column: 'budgetOfficer' },
      { name: 'Accounting', column: 'accountingOfficer' },
      { name: 'Cashier', column: 'cashier' }
    ],
    docItemButton: {
      icon: 'mdi-trash-can',
      method: 'delete'
    }
  }),
  computed: {
    ...mapGetters('finance', {
      state: 'getAllState'
    }),
    groupColSpan () {
      const colSpanSelection = {
        budgetOfficer: { ors: 6, total: 3 },
        accountingOfficer: { ors: 4, total: 3 },
        cashier: { dvNumber: 3, total: 1, date: 1, checkNumber: 1 }
      }
      return colSpanSelection[`${this.columnsDisplayed}`] || colSpanSelection.budgetOfficer
    },
    docExtraButtons () {
      return [
        {
          icon: 'mdi-file-eye-outline',
          method: 'preview',
          disabled: item => this.isPreviewLoading || (item.mimetype !== 'application/pdf'),
          loading: item => item.isLoading
        },
        {
          icon: 'mdi-file-download-outline',
          method: 'download',
          disabled: false
        }
      ]
    },
    isAdmin () {
      return this.$s.userRole.includes('admin') || this.$s.userRole.includes('superadmin')
    },
    headers () {
      const budgetHeaders = [
        { text: 'Quantity', value: 'quantity' },
        { text: 'Unit', value: 'unit' },
        { text: 'Supplier', value: 'supplier' },
        { text: 'Date', value: 'obligationDate' },
        { text: 'ORS #', value: 'ORNumber' },
        { text: 'Obligated Amount', value: 'obligatedAmount' },
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' }
      ]

      const accountingHeaders = [
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' },
        { text: 'Gross', value: 'gross' },
        { text: 'Unpaid Obligation', value: 'unpaidObligation' },
        { text: 'Taxable/Non-Taxable', value: 'isTaxable' },
        { text: 'Taxable Amount', value: 'taxableAmount' },
        { text: 'VAT/NON VAT', value: 'isVatable' },
        { text: 'CVAT Amount', value: 'cvat' },
        { text: 'Tax Rate', value: 'pcvTaxPercentage' },
        { text: 'PCT Amount', value: 'pcv' },
        { text: 'Tax Rate', value: 'taxPercentage' },
        { text: 'EWT Amount', value: 'ewt' },
        { text: 'Tax Amount', value: 'taxAmount' },
        { text: 'LD Other Deduction', value: 'LDOtherDeduction' },
        { text: 'Net Amount', value: 'netAmount' }
      ]

      const cashierHeaders = [
        { text: 'Particulars', value: 'particulars' },
        { text: 'Payee', value: 'payee' },
        { text: 'Gross Amount Paid', value: 'gross' },
        { text: 'Net Amount Paid', value: 'netAmount' },
        { text: 'Date', value: 'date' },
        { text: 'Check/ADA #', value: 'checkOrADANumber' }
      ]

      const headersOptions = {
        budgetOfficer: budgetHeaders,
        accountingOfficer: accountingHeaders,
        cashier: cashierHeaders
      }

      const commonHeaders = [
        { text: 'Item Category', value: 'itemType' },
        { text: 'Name', value: 'name' }
      ]

      if (this.columnsDisplayed === 'cashier') {
        commonHeaders.shift()
      }

      return [
        ...commonHeaders,
        ...(headersOptions[`${this.columnsDisplayed}`] || headersOptions.budgetOfficer)
      ]
    },
    leftColumns () {
      return [
        { label: 'Campus', value: 'campus' },
        { label: 'Approved Proposed Budget', value: 'approvedProposedBudget' },
        { label: 'Obligated Amount', value: 'obligatedAmount', color: parseFloat(this.state.obligatedAmount) > parseFloat(this.state.approvedProposedBudget) ? 'red' : 'black' },
        { label: 'Actual Disbursement', value: 'actualDisbursementTotal', color: parseFloat(this.state.actualDisbursementTotal) > parseFloat(this.state.obligatedAmount) ? 'red' : 'black' },
        { label: 'Unpaid Obligation', value: 'unpaidObligationTotal' }
      ]
    },
    documentsArray () {
      return [...this.state.documents]
    },
    groupBy () {
      if (this.columnsDisplayed === 'cashier') {
        return ['DVNumber']
      } else {
        return ['ORNumber']
      }
    }
  },
  watch: {
    'state.itemTypeItems' (newVal) {
      if (newVal) {
        this.getObligateArray()
        this.getParticularsDataArray()
      }
    }
  },
  created () {
    this.getDetails()
    this.getSelectorItems()
    this.columnsDisplayed = this.isAdmin ? 'budgetOfficer' : this.$s.userRole[0]
  },
  beforeCreate () {
    if (!this.$store.hasModule('finance')) {
      this.$store.registerModule('finance', financeStore)
    }
  },
  beforeRouteLeave (to, from, next) {
    if (!to.name.includes('FinanceDetails')) {
      this.shouldRemoveStores = true
    }

    next()
  },
  destroyed () {
    if (this.shouldRemoveStores) {
      this.$store.commit({
        type: 'finance/reset'
      })

      this.$store.unregisterModule('finance')
    }
  },
  methods: {
    formatNumberWithCommas,
    stringEllipsis,
    computeSubtotal (contents, particulars = 'gross') {
      return contents.reduce((acc, curr) => {
        const computedValueOptions = {
          budgetOfficer: curr.obligatedAmount,
          accountingOfficer: curr.gross,
          cashier: curr[`${particulars}`]
        }

        const computedValue = computedValueOptions[`${this.columnsDisplayed}`]
        return acc + (parseFloat(computedValue) || 0)
      }, 0)
    },
    async getDetails () {
      const { entry } = await crud('finance').read(this.$route.params.id)
      this.$store.dispatch('finance/set', entry)
    },
    async onReset () {
      await this.getDetails()
      this.getObligateArray()
    },
    async getSelectorItems () {
      const data = await Promise.all([
        crud('itemType').list({ count: 1000000, extQuery: 'sortBy=name' }),
        crud('supplier').list({ count: 1000000, extQuery: 'sortBy=name' })
      ])

      this.state.itemTypeItems = data[0].entries
      this.state.supplierItems = data[1].entries.map(item => item.name)
    },
    isModalButtonDisabled (type) {
      let disabledStatus = ['Completed']
      if (type === 'addDisbursement') {
        disabledStatus = [...disabledStatus, 'For Budget']
      }

      if (type === 'addChecks') {
        disabledStatus = [...disabledStatus, 'For Budget', 'For Accounting']
      }

      return disabledStatus.includes(this.state.status)
    },
    deleteFile (event) {
      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        title: 'Are you sure you want to delete?',
        message: 'This process cannot be undone.',
        callback: async () => {
          const { fieldname, filename } = event
          const resp = await crud(`attachment/finance/${this.state._id}/${fieldname}/0/${filename}`).delete()
          const data = await resp.json()

          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: resp.ok,
            message: resp.ok ? 'File deleted successfully.' : data.error,
            callback: () => {
              this.loading = false
              this.getDetails()
            }
          })
        },
        show: true
      })
    },
    addFilesToList (event) {
      const files = event.dataTransfer ? Object.values(event.dataTransfer.files) : event
      this.unsavedDocs = [...this.unsavedDocs, ...files.map(file => this.$_fileValidation(file, 'tagged'))]
    },
    downloadFile (file) {
      this.$_download(`attachment/finance/${this.state._id}`, [file])
    },
    async previewFile (file) {
      this.isPreviewLoading = true
      if (file.mimetype === 'application/pdf') {
        file.isLoading = true
        const url = `attachment/finance/${this.state._id}`
        const resp = await crud(`${url}/${file.fieldname}/${file.filename}`).get()
        const data = await resp.json()
        this.isDocViewOpen = true
        this.pdfUrl = data.file
        file.isLoading = false
      }
      this.isPreviewLoading = false
    },
    async uploadDocument () {
      this.loading = true
      const hasInvalid = this.unsavedDocs.some(doc => doc.isInvalid)

      const hasSameDoc = this.checkForSameDocs()

      if (hasInvalid || hasSameDoc) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Upload Failed',
          additionalMessage: this.hasSameDoc ? 'Can not upload file with the same name on the given project.' : 'We are unable to upload your files as an error has occurred.',
          callback: () => {
            this.loading = false
          }
        })
        return
      }

      const { _id } = this.state

      const body = { documents: this.unsavedDocs }
      const filesForm = fileUploadForm(['documents'], body)
      const resp = await crud('attachment/finance').createForm(filesForm, {}, _id, 'documents')
      const { entry, error } = await resp.json()
      const successCallback = () => {
        this.state.documents = entry.documents
        this.unsavedDocs = []
        this.loading = false
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? 'Document/s has been saved successfully.' : error,
        callback: resp.ok ? successCallback() : () => {
          this.loading = false
          this.getDetails()
        }
      })
    },
    checkForSameDocs () {
      const result = this.unsavedDocs.some(f => {
        return this.state.documents.some(doc => doc.originalname === f.name)
      })
      return result
    },
    removeItemFromList ({ name }) {
      this.unsavedDocs = this.unsavedDocs.filter(item => item.name !== name)
    },
    getLeftColumnValue (col) {
      const numericData = ['obligatedAmount', 'approvedProposedBudget', 'actualDisbursementTotal', 'unpaidObligationTotal']
      return this.state ? (numericData.includes(col.value) ? formatNumberWithCommas(this.state[`${col.value}`]) : this.state[`${col.value}`]) : ''
    },
    formatDate (date) {
      return new Intl.DateTimeFormat('fr-CA', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric'
      }).format(date)
    },
    calculateTotal (field) {
      return this.state.obligateArray.reduce((acc, curr) => acc + parseFloat(curr[`${field}`] || 0), 0)
    },
    getItemCategory (itemType) {
      const foundItemType = this.state.itemTypeItems.find(item => itemType === item.name)
      return foundItemType && foundItemType.itemCategory
    },
    getObligateArray () {
      const formattedTableData = this.state.obligatedItem.length && this.state.obligatedItem.reduce((acc, curr) => {
        const itemType = curr.itemType
        const itemCategory = this.getItemCategory(itemType)
        const tableItem = curr.items.map(item => ({
          ...item,
          DVNumber: item.DVNumber || 'N/A',
          gross: item.gross || 0,
          isVatable: item.isVatable || false,
          ecw: item.ecw || 0,
          cvat: item.cvat || 0,
          pcv: item.pcv || 0,
          obligationDate: item.obligationDate ? this.formatDate(new Date(item.obligationDate)) : '',
          taxPercentage: item.taxPercentage || (itemCategory === 'Goods' ? 1 : 0),
          pcvTaxPercentage: item.pcvTaxPercentage || 0,
          unpaidObligation: parseFloat(item.obligatedAmount - item.gross || 0).toFixed(2),
          taxAmount: item.taxAmount || 0,
          taxableAmount: item.taxableAmount || 0,
          isTaxable: item.isTaxable || false,
          LDOtherDeduction: item.LDOtherDeduction || 0,
          netAmount: item.netAmount || 0,
          checkOrADANumber: item.checkOrADANumber || 'N/A',
          date: item.date ? this.formatDate(new Date(item.date)) : '',
          itemType,
          itemCategory
        }))
        return [...acc, ...tableItem]
      }, [])

      this.state.obligateArray = formattedTableData || []
      this.state.actualDisbursementTotal = this.calculateTotal('gross')
      this.state.unpaidObligationTotal = this.calculateTotal('unpaidObligation')
    },
    getParticularsDataArray () {
      const particulars = ['lineItemBudget', 'actualExpenses']
      for (const particular of particulars) {
        const formattedTableData = this.state[`${particular}`].length && this.state[`${particular}`].reduce((acc, curr) => {
          const itemType = curr.itemType
          const tableItem = curr.items.map(item => ({
            ...item,
            itemType
          }))
          return [...acc, ...tableItem]
        }, [])

        this.state[`${particular}Array`] = formattedTableData || []
      }
    },
    onEditItem (model) {
      this.$store.commit({
        type: 'finance/set',
        isAddEditModalOpened: true,
        model
      })
    },
    onBack () {
      this.$router.push({ name: 'FinanceDetailsMain', params: { dataTab: 'finance' } })
    },
    computeTotalAmount (contents, particular) {
      return contents.reduce((acc, curr) => {
        return acc + (parseFloat(curr[`${particular}`]) || 0)
      }, 0)
    },
    groupByOrNumber (items) {
      return Object.groupBy(items, ({ ORNumber }) => ORNumber)
    }
  }
}
</script>

<style>

</style>

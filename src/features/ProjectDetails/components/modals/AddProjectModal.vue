<!--
- File name: AddProjectModal.vue
-
- Program description:
- Modal used for editing and creating Projects
-->

<template>
  <div class="ma-0 pa-0">
    <v-dialog
      v-model="showProjectModal"
      persistent
      width="900"
    >
      <v-card
        class="px-10 py-5"
        elevation="0"
        min-height="600"
      >
        <v-row class="mt-2">
          <v-col class="text-h6">
            Project Details
            <v-btn
              v-if="operation === 'create'"
              :disabled="!projectType || isOverdueOrSuspended"
              class="text-capitalize ml-3"
              color="primary"
              @click="onLineItemBudgetView()"
            >
              {{ isInfrastructureType ? 'Bill of Quantity' : 'Line Item Budget' }}
            </v-btn>
          </v-col>
        </v-row>
        <LineItemBudgetErrorMessage
          v-if="isLineItemBudgetEmpty || isLibClickedWithoutAbc"
          :is-no-abc="isLibClickedWithoutAbc"
        />
        <v-row
          v-if="operation !== 'create'"
        >
          <v-col
            class="py-0"
          >
            <v-card-title class="px-0 text-h6">
              {{ projectHeader }}
            </v-card-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            class="py-0"
          >
            <v-text-field
              id="title"
              v-model="title"
              class="required-field"
              label="Project Title"
              :loading="loading"
              :disabled="loading || isOperationEdit || areFieldsDisabled"
              outlined
              :error-messages="genericError('title', 'Project Title')"
              @input="onVuelidate('title')"
              @blur="onVuelidate('title')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            class="py-0"
          >
            <v-autocomplete
              id="projectType"
              v-model="projectType"
              class="required-field"
              label="Project Type"
              :items="projectTypeItems"
              item-text="name"
              item-value="_id"
              :loading="loading"
              :disabled="loading || isOperationEdit || areFieldsDisabled"
              outlined
              :menu-props="menuProps"
              :error-messages="genericError('projectType', 'Project Type')"
              @input="onVuelidate('projectType')"
              @blur="onVuelidate('projectType')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            class="py-0"
            :cols="isBOQ ? 4 : 12"
          >
            <v-row>
              <v-col
                v-if="isInfrastructureType"
                class="pb-0"
                cols="12"
              >
                <TextFieldMoney
                  id="gaaAmount"
                  v-model="gaaAmount"
                  label="GAA Amount"
                  :disabled="loading || isOperationView || areFieldsDisabled"
                  outlined
                  :options="{
                    locale: 'en-US',
                    precision: 2,
                    length: 12
                  }"
                  :error-messages="genericError('gaaAmount', 'GAA Amount')"
                  @input="onVuelidate('gaaAmount')"
                />
              </v-col>
              <v-col
                v-if="isInfrastructureType"
                class="py-0"
                cols="12"
              >
                <TextFieldMoney
                  id="abc"
                  v-model="abc"
                  label="ABC"
                  :disabled="loading || isOperationView || areFieldsDisabled"
                  outlined
                  :options="{
                    locale: 'en-US',
                    precision: 2,
                    length: 12
                  }"
                  :error-messages="genericError('abc', 'ABC')"
                  @input="onVuelidate('abc')"
                />
              </v-col>
              <v-col
                class="py-0"
                :cols="!isBOQ && isLineItemBudgetEdited ? 6 : 12"
              >
                <TextFieldMoney
                  id="originalContractCost"
                  label="Original Contract Cost"
                  :disabled="true"
                  outlined
                  :options="{
                    locale: 'en-US',
                    precision: 2,
                    length: 12
                  }"
                  :value="originalContractCost"
                />
              </v-col>
              <v-col
                v-if="isLineItemBudgetEdited"
                class="py-0"
                :cols="isBOQ ? 12 : 6"
              >
                <TextFieldMoney
                  id="revisedContractCost"
                  label="Revised Contract Cost"
                  :disabled="true"
                  outlined
                  :options="{
                    locale: 'en-US',
                    precision: 2,
                    length: 12
                  }"
                  :value="revisedContractCost"
                />
              </v-col>
            </v-row>
          </v-col>
          <v-col
            v-if="isInfrastructureType"
            cols="8"
            :style="{ backgroundColor: '#f8f8f8' }"
          >
            <v-row>
              <v-col
                cols="12"
                :style="{ height: '30px' }"
              >
                <p class="pa-0">
                  ORS List
                </p>
              </v-col>
              <v-col
                v-if="orList.length > 0"
                class="py-0"
                :style="{ maxHeight: '200px', overflow: 'auto' }"
                cols="12"
              >
                <v-list
                  two-line
                  color="#f8f8f8"
                >
                  <v-list-item
                    v-for="(or, index) in orList"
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

                    <v-list-item-action class="d-flex flex-row">
                      <v-btn
                        icon
                        :disabled="editOrs !== ''"
                      >
                        <v-icon
                          color="primary"
                          @click="onDeleteOrs(index)"
                        >
                          mdi-minus
                        </v-icon>
                      </v-btn>
                      <v-btn
                        icon
                        :disabled="editOrs !== ''"
                      >
                        <v-icon
                          color="primary"
                          @click="onEditOrs(index, or)"
                        >
                          mdi-pencil-box-outline
                        </v-icon>
                      </v-btn>
                    </v-list-item-action>
                  </v-list-item>
                </v-list>
              </v-col>
              <v-col
                class="pb-0 pt-3 d-flex flex-row"
                cols="12"
              >
                <v-text-field
                  id="orNumber"
                  v-model="orNumber"
                  class="mr-3"
                  label="ORS Number"
                  :loading="loading"
                  :disabled="loading || isOperationView || areFieldsDisabled"
                  outlined
                  type="string"
                  maxlength="35"
                  :error-messages="genericError('orNumber', 'ORS Number')"
                  @input="onVuelidate('orNumber')"
                  @blur="onVuelidate('orNumber')"
                />
                <TextFieldMoney
                  id="orAmount"
                  v-model="orAmount"
                  class="mr-3"
                  label="ORS Amount"
                  :disabled="loading || isOperationView || areFieldsDisabled"
                  outlined
                  :options="{
                    locale: 'en-US',
                    precision: 2,
                    length: 12
                  }"
                  :error-messages="genericError('orAmount', 'ORS Amount')"
                  @input="onVuelidate('orAmount')"
                />
                <v-btn
                  v-if="editOrs !== ''"
                  class="mt-3 mr-3"
                  color="primary"
                  small
                  fab
                  :disabled="isDisableAddOrsButton"
                  @click="onSaveEditOrs"
                >
                  <v-icon dark>
                    mdi-content-save
                  </v-icon>
                </v-btn>
                <v-btn
                  v-else
                  class="mt-3 mr-3"
                  color="primary"
                  small
                  fab
                  :disabled="isDisableAddOrsButton"
                  @click="onAddOrs"
                >
                  <v-icon dark>
                    mdi-plus
                  </v-icon>
                </v-btn>
                <v-btn
                  v-if="editOrs !== ''"
                  class="mt-3 mr-3"
                  color="primary"
                  small
                  fab
                  @click="onCancelEditOrs"
                >
                  <v-icon dark>
                    mdi-cancel
                  </v-icon>
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <EquipmentField
          :error-messages="genericError('equipment', 'Equipment')"
          :is-disabled="loading || isOperationView || areFieldsDisabled"
          @validate-equipment="onVuelidate('equipment')"
        />
        <v-row>
          <v-col
            class="py-0"
          >
            <v-textarea
              id="description"
              v-model="description"
              class="required-field"
              label="Description"
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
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
            <v-textarea
              id="objective"
              v-model="objective"
              class="required-field"
              label="Objective"
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              outlined
              :error-messages="genericError('objective', 'Objective')"
              @input="onVuelidate('objective')"
              @blur="onVuelidate('objective')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-autocomplete
              id="campus"
              v-model="campus"
              label="Campus"
              class="required-field"
              :disabled="loading || isOperationView || areFieldsDisabled"
              outlined
              item-value="_id"
              :items="campusItems"
              item-text="name"
              :error-messages="genericError('campus', 'Campus')"
              @input="onVuelidate('campus')"
              @blur="onVuelidate('campus')"
              @change="onVuelidate('campus')"
            />
          </v-col>
        </v-row>
        <InfrastructureFields
          v-if="isInfrastructureType"
          :is-loading="loading"
          :is-disabled="loading || isOperationView || areFieldsDisabled"
          :error-messages="infrastructureFieldErrors"
          @validate="onVuelidate($event)"
        />
        <v-row>
          <v-col
            cols="12"
            class="py-0"
          >
            <v-select
              id="biddingStatus"
              v-model="biddingStatus"
              append-icon="mdi-chevron-down"
              label="Bidding Status"
              class="required-field"
              :items="biddingStatusItems"
              :loading="loading"
              :disabled="loading || isOperationView || isOperationEdit || areFieldsDisabled"
              outlined
              clearable
              :menu-props="menuProps"
              :error-messages="genericError('biddingStatus', 'Bidding Status')"
              @change="onChangeBiddingStatus"
              @input="onVuelidate('biddingStatus')"
              @blur="onVuelidate('biddingStatus')"
            />
          </v-col>
          <v-col
            v-if="isSuccessfulBidding && isInfrastructureType"
            cols="6"
            class="py-0"
          >
            <v-text-field
              id="nameOfContractor"
              v-model="nameOfContractor"
              class="required-field"
              label="Name of Contractor"
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              outlined
              :error-messages="genericError('nameOfContractor', 'Name of Contractor')"
              @input="onVuelidate('nameOfContractor')"
              @blur="onVuelidate('nameOfContractor')"
            />
          </v-col>
          <v-col
            v-if="isSuccessfulBidding && isInfrastructureType"
            cols="6"
            class="py-0"
          >
            <v-text-field
              id="contractorProjectEngineer"
              v-model="contractorProjectEngineer"
              class="required-field"
              label="Contractor's Project Engineer"
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              outlined
              :error-messages="genericError('contractorProjectEngineer', 'Contractor\'s Project Engineer')"
              @input="onVuelidate('contractorProjectEngineer')"
              @blur="onVuelidate('contractorProjectEngineer')"
            />
          </v-col>
          <v-col
            cols="6"
            class="py-0"
          >
            <DateField
              id="dateOfInvitation"
              :date-value="dateOfInvitation"
              label="Date of Invitation to Bid"
              date-class=""
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              is-clearable
              :error-messages="genericError('dateOfInvitation', 'Date of Invitation to Bid')"
              @input="onInput($event, 'dateOfInvitation')"
              @blur="onVuelidate('dateOfInvitation')"
            />
          </v-col>
          <v-col
            cols="6"
            class="py-0"
          >
            <DateField
              id="bidOpening"
              :date-value="bidOpening"
              label="Bid Opening"
              date-class=""
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              is-clearable
              :error-messages="genericError('bidOpening', 'Bid Opening')"
              @input="onInput($event, 'bidOpening')"
              @blur="onVuelidate('bidOpening')"
            />
          </v-col>
          <v-col
            v-if="isSuccessfulBidding"
            cols="6"
            class="py-0"
          >
            <DateField
              id="dateOfAward"
              :date-value="dateOfAward"
              label="Date of Award"
              date-class=""
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              is-clearable
              :error-messages="genericError('dateOfAward', 'Date of Award')"
              @input="onInput($event, 'dateOfAward')"
              @blur="onVuelidate('dateOfAward')"
            />
          </v-col>
          <v-col
            v-if="isSuccessfulBidding"
            cols="6"
            class="py-0"
          >
            <DateField
              id="dateOfNoticeToProceed"
              :date-value="dateOfNoticeToProceed"
              label="Date of Notice to Proceed"
              date-class=""
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              is-clearable
              :error-messages="genericError('dateOfNoticeToProceed', 'Date of Notice to Proceed')"
              @input="onInput($event, 'dateOfNoticeToProceed')"
              @blur="onVuelidate('dateOfNoticeToProceed')"
            />
          </v-col>
          <v-col
            class="py-0 mb-5"
            cols="12"
          >
            <v-textarea
              id="remarkMessage"
              v-model="remarkMessage"
              label="Add Remarks"
              :disabled="loading || areFieldsDisabled"
              :loading="loading"
              outlined
              rows="2"
              hint="Optional"
              persistent-hint
            />
            <v-container class="d-flex justify-end pa-0">
              <v-btn
                v-if="remarkMessage"
                id="remarkMessage"
                class="text-capitalize"
                :disabled="loading || areFieldsDisabled"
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
              id="remarksArray"
              :remarks="remarksArray"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="6"
            class="py-0"
          >
            <DateField
              id="expectedStartDate"
              :date-value="expectedStartDate"
              :date-class="dateClass"
              label="Start Date"
              is-clearable
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              :error-messages="genericError('expectedStartDate', 'Expected Start Date')"
              @input="onInput($event, 'expectedStartDate')"
              @blur="onVuelidate('expectedStartDate')"
            />
          </v-col>
          <v-col
            cols="6"
            class="py-0"
          >
            <DateField
              id="expectedCompletionDate"
              :date-value="expectedCompletionDate"
              :date-class="dateClass"
              label="Expected Completion Date"
              is-clearable
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              use-min-date
              :min-date-value="expectedStartDate"
              :error-messages="genericError('expectedCompletionDate', 'Expected Completion Date')"
              @input="onInput($event, 'expectedCompletionDate')"
              @blur="onVuelidate('expectedCompletionDate')"
            />
          </v-col>
          <v-col
            v-if="isSetStartDate"
            cols="6"
            class="py-0"
          >
            <DateField
              id="actualStartDate"
              :date-value="actualStartDate"
              :date-class="dateClass"
              label="Actual Start Date"
              is-clearable
              :loading="loading"
              :disabled="loading || isOperationView || areFieldsDisabled"
              use-min-date
              :min-date-value="expectedStartDate"
              :error-messages="genericError('actualStartDate', 'Actual Start Date')"
              @input="onInput($event, 'actualStartDate')"
              @blur="onVuelidate('actualStartDate')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col class="py-0">
            <v-select
              id="status"
              v-model="status"
              append-icon="mdi-chevron-down"
              class="required-field"
              label="Status"
              :items="statusItems"
              :loading="loading"
              :disabled="loading || isOperationView || isCompletedOrTerminated || !biddingStatus || isFailedBidding"
              outlined
              :menu-props="menuProps"
              :error-messages="genericError('status', 'Status')"
              @input="onVuelidate('status')"
              @blur="onVuelidate('status')"
            />
          </v-col>
          <v-col
            v-if="!isInfrastructureType"
            class="py-0"
          >
            <v-autocomplete
              id="departments"
              v-model="departments"
              :value="departments"
              append-icon="mdi-chevron-down"
              label="Divisions"
              clearable
              :items="departmentItems"
              item-text="name"
              item-value="_id"
              :loading="loading"
              chips
              deletable-chips
              multiple
              :disabled="loading || isOperationView || areFieldsDisabled"
              outlined
              :menu-props="menuProps"
              @input="onDepartmentInput($event)"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            class="py-0"
          >
            <v-container pa-0>
              <p class="font-weight-bold mb-2">
                Created By:
              </p>
              <Avatar
                :url="$_getImageDetails(createdBy, 'picture')"
                :place-holder="$_getPlaceholder(createdBy.name || fullName)"
              />
            </v-container>
          </v-col>
          <v-col
            class="py-0"
          >
            <v-container pa-0>
              <MembersField
                :member-values="members"
                :members-dropdown="membersDropdown"
                :loading="loading || membersFieldLoading"
                :disabled="loading || membersFieldLoading || areFieldsDisabled"
                :did-cancel="didCancel"
                :is-infrastructure-type="isInfrastructureType"
                @member-select="onMemberSelect($event)"
              />
            </v-container>
          </v-col>
        </v-row>
        <v-container class="px-0 py-5">
          <SaveCancelButtons
            :operation="operation"
            :disabled="saveButtonIsDisabled"
            @save="onSaveClick()"
            @cancel="onCancelClick()"
          />
        </v-container>
      </v-card>
    </v-dialog>
    <LineItemBudgetViewModal
      @close="validateLineItemBudget()"
    />
  </div>
</template>

<script>
import DateField from '../../../../components/etc/DateField.vue'
import { validationMixin, validationErrors } from '@/utils/validations'

import projectMixin from '../../mixins'
import lineItemBudgetMixin from '../../mixins/lineItemBudget'
import fileInputMixin from '@/mixins/fileInputMixin'

import fieldValidations from '../../validations'
import crud from '../../../../rest/crud'
import { mapFields } from 'vuex-map-fields'
import { capitalize, fileUploadForm, stripCommas, formatNumberWithCommas } from '../../../../utils/helpers'
import Avatar from '../../../../components/etc/Avatar.vue'
import MembersField from '../fields/MembersField.vue'
import InfrastructureFields from '../fields/InfrastructureFields.vue'
import SaveCancelButtons from '../buttons/SaveCancelButtons.vue'
import EquipmentField from '../fields/EquipmentField.vue'

import LineItemBudgetViewModal from './LineItemBudgetViewModal.vue'
import LineItemBudgetErrorMessage from '../LineItemBudgetErrorMessage.vue'
import Remarks from '../Remarks.vue'
import TextFieldMoney from '../TextFieldMoney.vue'

export default {
  name: 'AddProjectModal',
  components: {
    DateField,
    Avatar,
    MembersField,
    SaveCancelButtons,
    LineItemBudgetViewModal,
    LineItemBudgetErrorMessage,
    EquipmentField,
    InfrastructureFields,
    Remarks,
    TextFieldMoney
  },
  mixins: [
    validationMixin,
    projectMixin,
    lineItemBudgetMixin,
    fileInputMixin
  ],
  data: () => ({
    isDeadlineFieldOpened: false,
    isLibButtonClicked: false,
    isStatusChanged: false,
    remarkMessage: '',
    statusItems: [],
    newDocs: [],
    loading: false,
    menuProps: { bottom: true, offsetY: true },
    didCancel: false,
    membersFieldLoading: false,
    isLineItemBudgetEmpty: false,
    editOrs: ''
  }),
  computed: {
    ...validationErrors,
    ...mapFields('project', {
      operation: 'operation',
      showProjectModal: 'showProjectModal',
      title: 'title',
      projectType: 'projectType',
      description: 'description',
      objective: 'objective',
      expectedStartDate: 'expectedStartDate',
      expectedCompletionDate: 'expectedCompletionDate',
      actualStartDate: 'actualStartDate',
      creatorPictureUrl: 'creatorPictureUrl',
      createdBy: 'createdBy',
      status: 'status',
      campus: 'campus',
      fundingSource: 'fundingSource',
      nameOfContractor: 'nameOfContractor',
      contractorProjectEngineer: 'contractorProjectEngineer',
      location: 'location',
      gaaAmount: 'gaaAmount',
      abc: 'abc',
      contractCost: 'contractCost',
      orNumber: 'orNumber',
      orAmount: 'orAmount',
      orList: 'orList',
      billingSchedule: 'billingSchedule',
      billingScheduleType: 'billingScheduleType',
      numberOfExtensionDays: 'numberOfExtensionDays',
      extensionBasis: 'extensionBasis',
      dateOfInvitation: 'dateOfInvitation',
      bidOpening: 'bidOpening',
      dateOfAward: 'dateOfAward',
      dateOfNoticeToProceed: 'dateOfNoticeToProceed',
      negotiatedProcurementDate: 'negotiatedProcurementDate',
      documents: 'documents',
      campusItems: 'campusItems',
      departments: 'departments',
      projectId: 'projectId',
      members: 'members',
      projectTypeItems: 'projectTypeItems',
      departmentItems: 'departmentItems',
      membersDropdown: 'membersDropdown',
      equipment: 'equipment',
      termsOfReference: 'termsOfReference',
      contract: 'contract',
      noticeToProceed: 'noticeToProceed',
      billOfQuantity: 'billOfQuantity',
      remarks: 'remarks',
      remarksArray: 'remarksArray',
      biddingStatus: 'biddingStatus',
      isSetStartDate: 'isSetStartDate'
    }),
    ...mapFields('profile', {
      profileId: 'info._id',
      profilePicture: 'info.profilePicture',
      fullName: 'info.fullName'
    }),
    ...mapFields('lineItemBudget', {
      initialLineItemBudgetArray: 'initialLineItemBudgetArray',
      lineItemBudgetArray: 'lineItemBudgetArray',
      isLineItemBudgetEdited: 'isLineItemBudgetEdited',
      isBOQ: 'isBOQ'
    }),
    ...mapFields('billingInformation', ['billingInformation']),
    projectHeader () {
      if (this.isOperationCreate) {
        return 'Add New Project'
      }

      return `${capitalize(this.operation)} Project`
    },
    infrastructureFieldErrors () {
      return {
        fundingSource: this.genericError('fundingSource', 'Funding Source'),
        location: this.genericError('location', 'Location'),
        billingSchedule: this.genericError('billingSchedule', this.billingScheduleType === 'Progress' ? 'Percentage' : 'Other Billing Schedule'),
        billingScheduleType: this.genericError('billingScheduleType', 'Billing Schedule Type'),
        numberOfExtensionDays: this.genericError('numberOfExtensionDays', 'Number of Extension Days'),
        extensionBasis: this.genericError('extensionBasis', 'Extension Basis'),
        termsOfReference: this.genericError('termsOfReference', 'Terms of Reference'),
        contract: this.genericError('contract', 'Contract'),
        noticeToProceed: this.genericError('noticeToProceed', 'Notice to Proceed'),
        billOfQuantity: this.genericError('billOfQuantity', 'Bill of Quantity')
      }
    },
    currentDate () {
      return new Date().toISOString().substring(0, 10)
    },
    areFieldsDisabled () {
      return this.isCompletedOrTerminated || this.isOverdueOrSuspended
    },
    isLibClickedWithoutAbc () {
      return this.isInfrastructureType && this.isLibButtonClicked && (!this.abc || (this.abc && this.abc < 0.01))
    },
    isCompletedOrTerminated () {
      const closedStatus = ['Completed', 'Terminated']
      return !this.isStatusChanged && closedStatus.includes(this.status)
    },
    documentsArray () {
      return [...this.documents, ...this.newDocs]
    },
    isOverdueOrSuspended () {
      const suspendedStatus = ['Overdue', 'Suspended']
      return !this.isStatusChanged && suspendedStatus.includes(this.status)
    },
    isInfrastructureType () {
      const type = this.projectTypeItems.find(type => type._id === this.projectType)
      return type && type.isBOQ
    },
    saveButtonIsDisabled () {
      return this.status === 'Overdue'
    },
    id () {
      return this.$route.params.id
    },
    dateClass () {
      return this.isInfrastructureType ? 'required-field' : ''
    },
    remarksArray () {
      const remarks = this.remarks

      return remarks.map(remark => {
        const author = remark.author || {}

        return {
          _id: author._id,
          name: author.name || remark.name,
          message: remark.message,
          date: remark.date,
          picture: author.picture
        }
      })
    },
    isOperationCreate () {
      return this.operation === 'create'
    },
    isOperationView () {
      return this.operation === 'view'
    },
    isOperationEdit () {
      return this.operation === 'edit'
    },
    isSuccessfulBidding () {
      return this.biddingStatus === 'Successful Bidding'
    },
    isFailedBidding () {
      return this.biddingStatus === 'Failed Bidding'
    },
    isNegotiatedProcurement () {
      return this.biddingStatus === 'Negotiated Procurement'
    },
    biddingStatusItems () {
      const items = ['Successful Bidding', 'Failed Bidding']
      if (this.isNegotiatedProcurement) {
        items.push('Negotiated Procurement')
      }
      return items
    },
    isDisableAddOrsButton () {
      return !(this.orAmount && this.orAmount > 0 && this.orNumber)
    },
    originalContractCost () {
      return this.getContractCostTotal('initialLineItemBudgetArray')
    },
    revisedContractCost () {
      return this.getContractCostTotal('lineItemBudgetArray')
    }

  },
  watch: {
    async showProjectModal (newVal) {
      if (newVal) {
        await this.getProject()
        this.setStatusItems()

        if (this.isInfrastructureType) {
          this.onDepartmentInput()
        }

        this.didCancel = false
      }
    },
    isInfrastructureType (newVal) {
      if (this.$route.params.operation !== 'view') {
        this.$store.commit({
          type: 'lineItemBudget/set',
          isBOQ: newVal
        })
      }

      if (this.isOperationCreate) {
        this.lineItemBudgetArray = []

        this.members = []

        if (newVal) {
          this.departments = []
          this.onDepartmentInput()
        } else {
          this.membersList = []
          this.membersDropdown = []
        }
      }
    }
  },
  methods: {
    formatNumberWithCommas,
    onLineItemBudgetView () {
      this.isLibButtonClicked = true
      if (this.isLibClickedWithoutAbc) {
        return
      }

      this.$store.commit({
        type: 'lineItemBudget/set',
        isViewModalOpened: true,
        isLineItemBudget: true
      })
    },
    async getProject () {
      this.loading = true
      this.membersFieldLoading = true

      if (this.isOperationEdit) {
        const id = this.id || this.projectId
        const data = await crud('project').read(id)

        if (data.ok) {
          const departmentIds = data.entry.departments.map(({ _id }) => _id)

          const foundDepartments = this.getDepartment(departmentIds)

          this.setProjectStates(data.entry)
          this.setLineItemBudgetStates(data)

          const foundMembers = foundDepartments.reduce((acc, department) => ([...acc, ...department.members]), [])

          this.$_setState({
            membersDropdown: foundDepartments ? foundMembers : []
          })
        }
      }

      this.loading = false
      this.membersFieldLoading = false
    },
    setLineItemBudgetStates (data) {
      const lineItemBudget = data.entry.lineItemBudget || {}

      this.arrangeLineItemBudgetArray(lineItemBudget.budgets, 'lineItemBudgetArray')
      this.arrangeLineItemBudgetArray(lineItemBudget.initialVersion, 'initialLineItemBudgetArray')

      const actualExpenses = data.entry.actualExpenses || {}

      this.arrangeLineItemBudgetArray(actualExpenses.expenses, 'actualExpensesArray')

      this.$store.commit({
        type: 'lineItemBudget/set',
        lineItemBudgetId: lineItemBudget._id,
        actualExpensesId: actualExpenses._id,
        isLineItemBudgetEdited: lineItemBudget.isEdited || false
      })
      this.contractCost = lineItemBudget.grandTotal
    },
    arrangeLineItemBudgetArray (budgetArray, arrayName) {
      this.$store.commit({
        type: 'lineItemBudget/ARRANGE_LINE_ITEM_BUDGET',
        budgetArray: budgetArray || [],
        arrayName
      })
    },
    getDepartment (departmentIds) {
      if (!departmentIds) {
        return this.departmentItems
      }
      return this.departmentItems.filter(({ _id }) => departmentIds.includes(_id))
    },
    setProjectStates (data) {
      this.$store.commit({
        type: 'project/set',
        title: data.title,
        projectType: data.projectType && data.projectType._id,
        description: data.description,
        objective: data.objective,
        campus: data.campus && data.campus._id,
        fundingSource: data.fundingSource,
        nameOfContractor: data.nameOfContractor,
        contractorProjectEngineer: data.contractorProjectEngineer,
        location: data.location,
        suspensionDate: data.suspensionDate,
        gaaAmount: data.gaaAmount,
        abc: data.abc,
        orList: data.orList,
        daysSuspended: data.daysSuspended,
        status: data.status,
        remarks: data.remarks,
        termsOfReference: data.termsOfReference,
        contract: data.contract,
        noticeToProceed: data.noticeToProceed,
        billOfQuantity: data.billOfQuantity,
        equipment: data.equipments,
        expectedStartDate: data.expectedStartDate,
        expectedCompletionDate: data.expectedCompletionDate,
        actualStartDate: data.actualStartDate,
        departments: data.departments,
        projectId: data._id,
        billingSchedule: data.billingSchedule,
        billingScheduleType: this.getBillingScheduleTypeValue(data.billingSchedule),
        numberOfExtensionDays: data.numberOfExtensionDays,
        extensionBasis: data.extensionBasis,
        dateOfInvitation: data.dateOfInvitation,
        bidOpening: data.bidOpening,
        dateOfNoticeToProceed: data.dateOfNoticeToProceed,
        negotiatedProcurementDate: data.negotiatedProcurementDate,
        dateOfAward: data.dateOfAward,
        biddingStatus: data.biddingStatus
      })
    },
    onCancelClick () {
      const onSuccessCallback = () => {
        this.resetProject()
        this.$emit('cancel')
        this.remarkMessage = ''
        this.resetLineItemBudget()
      }

      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        isSuccess: false,
        title: 'Are you sure you want to cancel?',
        message: 'Changes you made will not be saved.',
        callback: onSuccessCallback
      })
    },
    validateLineItemBudget () {
      this.isLibButtonClicked = false
      this.isLineItemBudgetEmpty = this.lineItemBudgetArray.length === 0
    },
    async saveLineItemBudget (projectData) {
      const projectJson = await projectData.json()
      const budgetSchema = this.$_lineItemBudget_getLineItemBudgetSchema(
        projectJson.entry._id,
        this.lineItemBudgetArray,
        true,
        this.isBOQ
      )
      const budgetData = await crud('lineItemBudget').create(budgetSchema)

      if (!budgetData.ok) {
        await crud('project').delete(projectJson.entry._id)
      }

      return budgetData
    },
    async uploadDocument (files, fieldName, id) {
      if (files && !files.originalname) {
        const body = { [`${fieldName}`]: files }

        const filesForm = fileUploadForm([`${fieldName}`], body)
        const resp = await crud('attachment/project').createForm(filesForm, {}, id || this.projectId, `${fieldName}`)
        return resp
      }
    },
    async onSaveClick () {
      this.$v.$touch()
      this.validateLineItemBudget()

      if (!this.$v.$invalid && !this.isLineItemBudgetEmpty) {
        this.loading = true
        let data = {}
        const schema = this.getSchema()

        if (this.isOperationEdit) {
          const id = this.projectId || this.id
          data = await crud('project').update(id, schema)
        } else {
          data = await crud('project').create(schema)

          if (data.ok) {
            data = await this.saveLineItemBudget(data)
          }
        }

        const json = await data.json()
        if (this.isInfrastructureType || this.isBOQ) {
          const id = json.entry && json.entry.project
          const docsResponse = await Promise.all([
            this.uploadDocument(this.termsOfReference, 'termsOfReference', id),
            this.uploadDocument(this.contract, 'contract', id),
            this.uploadDocument(this.noticeToProceed, 'noticeToProceed', id),
            this.uploadDocument(this.billOfQuantity, 'billOfQuantity', id)
          ])

          if (docsResponse.some(resp => resp && !resp.ok)) {
            data = { ok: false }
          }
        }

        const successCallback = () => {
          this.resetProject()
          this.$store.commit({
            type: 'project/set',
            shouldReloadTable: true
          })

          this.resetLineItemBudget()

          this.$emit('reset')
        }

        const successMessage = this.isOperationEdit ? 'Changes have been saved successfully' : 'Project has been saved successfully.'

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: data.ok,
          message: data.ok ? successMessage : json.error || 'We are unable to upload your files as an error has occurred.',
          callback: data.ok ? successCallback : () => {}
        })

        this.loading = false
      }
    },
    setStatusItems () {
      const statusArray = ['Not Yet Started', 'Active', 'On Hold', 'Suspended', 'Terminated', 'Completed']
      if (this.isOperationCreate) this.statusItems = statusArray.splice(0, 2)
      if (this.isOperationEdit) this.statusItems = this.status === 'Not Yet Started' ? statusArray : statusArray.splice(1)
      if (this.expectedCompletionDate && this.expectedCompletionDate < this.currentDate) this.statusItems = [...this.statusItems, 'Overdue']
    },
    setExpectedDates () {
      if (this.status === 'Active' && !this.expectedStartDate) this.expectedStartDate = this.currentDate
      if (this.status === 'Completed' && !this.expectedCompletionDate) {
        this.expectedStartDate = this.currentDate
        this.expectedCompletionDate = this.currentDate
      }
    },
    getSchema () {
      return {
        title: this.title,
        projectType: this.projectType,
        description: this.description,
        objective: this.objective,
        expectedStartDate: (!this.expectedStartDate && this.status === 'Active') ? this.currentDate : this.expectedStartDate,
        expectedCompletionDate: (!this.expectedCompletionDate && this.status === 'Completed') ? this.currentDate : this.expectedCompletionDate,
        actualStartDate: this.actualStartDate,
        status: this.status,
        departments: this.departments,
        campus: this.campus,
        fundingSource: this.isInfrastructureType ? this.fundingSource : null,
        nameOfContractor: this.isInfrastructureType ? this.nameOfContractor : null,
        contractorProjectEngineer: this.isInfrastructureType ? this.contractorProjectEngineer : null,
        location: this.isInfrastructureType ? this.location : null,
        gaaAmount: this.isInfrastructureType ? this.gaaAmount : null,
        abc: this.isInfrastructureType ? this.abc : null,
        orList: this.orList,
        billingSchedule: this.isInfrastructureType ? this.billingSchedule : null,
        numberOfExtensionDays: this.isInfrastructureType ? this.numberOfExtensionDays : null,
        extensionBasis: this.isInfrastructureType ? this.extensionBasis : null,
        dateOfInvitation: this.dateOfInvitation,
        bidOpening: this.bidOpening,
        dateOfAward: this.dateOfAward,
        dateOfNoticeToProceed: this.dateOfNoticeToProceed,
        negotiatedProcurementDate: this.negotiatedProcurementDate,
        members: this.removeMembersHeader(),
        remarks: this.getRemarks(),
        equipments: this.equipment && this.equipment.map(eq => ({ ...eq, quantity: 1 })),
        biddingStatus: this.biddingStatus
      }
    },
    removeMembersHeader () {
      return this.members.filter(({ isHeader }) => !isHeader)
    },
    onMemberSelect ({ $event, attrs }) {
      this.$store.commit({
        type: 'project/SET_MEMBERS',
        value: $event,
        attrs,
        membersDropdown: this.membersDropdown
      })
    },
    onInput ($event, name) {
      this.$store.commit({
        type: 'project/set',
        [`${name}`]: $event
      })
      this.onVuelidate(name)
    },
    onInputDecimal ($event, name, limitWholeNumber = true) {
      const value = stripCommas($event.target.value)
      const arr = value.toString().split('')
      const foundIndexDecimal = arr.findIndex(val => val === '.')

      if (limitWholeNumber && (foundIndexDecimal === -1) && value) {
        this[`${name}`] = parseInt(value.substring(0, 7), 10)
        return
      }

      if (
        (foundIndexDecimal > -1) &&
          (arr.length - foundIndexDecimal - 1) > 2
      ) {
        this[`${name}`] = parseFloat(value, 10).toFixed(2)
        $event.preventDefault()
        return
      }

      this[`${name}`] = value
    },
    async onDepartmentInput ($event) {
      this.membersFieldLoading = true
      const foundDepartments = this.getDepartment($event)
      const foundMembers = foundDepartments.reduce((acc, department) => ([...acc, ...department.members]), [])

      const membersList = []

      if (this.members.length > 0) {
        for (const member of this.members) {
          for (const dept of foundDepartments) {
            const foundMember = dept.members && dept.members.find(item => item._id === member._id)
            if (foundMember) membersList.push(member)
          }
        }
      }

      this.$_setState({
        department: $event,
        members: membersList,
        membersDropdown: foundDepartments ? foundMembers : []
      })
      this.membersFieldLoading = false
    },
    onRemarkSubmit () {
      const remark = {
        message: this.remarkMessage,
        date: this.currentDate,
        justAdded: true,
        author: {
          name: this.fullName,
          _id: this.profileId,
          picture: this.profilePicture
        }
      }

      this.$store.commit({
        type: 'project/set',
        remarks: [remark, ...this.remarks]
      })
      this.remarkMessage = ''
    },
    getRemarks () {
      const reduced = this.remarks.reduce((acc, val) => {
        if (val.justAdded) acc.push({ message: val.message })

        return acc
      }, [])

      return reduced
    },
    onVuelidate (name) {
      if (name === 'status') {
        this.setExpectedDates()
        this.isStatusChanged = true
      }
      this.$v[`${name}`].$touch()
    },
    resetProject () {
      const isFormView = this.$route.name === 'ProjectDetailsView'
      this.newDocs = []

      if (isFormView) {
        this.$store.commit({
          type: 'project/set',
          showProjectModal: false
        })
      } else {
        this.$store.commit({
          type: 'project/reset',
          statesNotToReset: ['departmentItems', 'projectTypeItems', 'equipmentItems', 'campusItems', 'yearItems']
        })
      }
      this.isStatusChanged = false
      this.statusItems = []

      this.didCancel = true
      this.$v.$reset()
    },
    resetLineItemBudget () {
      this.$store.commit({
        type: 'lineItemBudget/reset',
        statesNotToReset: ['itemTypeItems']
      })
    },
    getBillingScheduleTypeValue (billingSchedule) {
      let billingScheduleType = null
      if (['Monthly', 'Quarterly'].includes(billingSchedule) || !billingSchedule) {
        billingScheduleType = billingSchedule
      } else
      if (isNaN(billingSchedule)) {
        billingScheduleType = 'Other'
      } else {
        billingScheduleType = 'Progress'
      }
      return billingScheduleType
    },
    onChangeBiddingStatus (value) {
      this.isStatusChanged = true
      this.dateOfAward = ''
      this.dateOfNoticeToProceed = ''
      this.nameOfContractor = ''
      this.contractorProjectEngineer = ''
      if (value === 'Failed Bidding') {
        this.status = 'Not Yet Started'
      } else {
        this.status = ''
      }
    },
    onAddOrs () {
      const orList = [...this.orList]
      const orListItem = {
        orAmount: this.orAmount,
        orNumber: this.orNumber
      }
      orList.push(orListItem)
      this.orList = orList
      this.orAmount = ''
      this.orNumber = ''
    },
    onDeleteOrs (index) {
      const orList = [...this.orList]
      orList.splice(index, 1)
      this.orList = orList
    },
    onEditOrs (index, or) {
      const { orAmount, orNumber } = or
      this.editOrs = index
      this.orAmount = orAmount
      this.orNumber = orNumber
    },
    onSaveEditOrs () {
      const orList = [...this.orList].map((or, index) => {
        if (index === this.editOrs) {
          return {
            ...or,
            orAmount: this.orAmount,
            orNumber: this.orNumber
          }
        } else {
          return or
        }
      })
      this.orList = orList
      this.onCancelEditOrs()
    },
    onCancelEditOrs () {
      this.editOrs = ''
      this.orAmount = ''
      this.orNumber = ''
    },
    getContractCostTotal (fieldArray) {
      const total = this[`${fieldArray}`].reduce((acc, curr) => {
        if (curr.isHeader) {
          acc += curr.total
        }
        return acc
      }, 0)
      return total
    }
  },
  validations () {
    return fieldValidations(this)
  }
}
</script>

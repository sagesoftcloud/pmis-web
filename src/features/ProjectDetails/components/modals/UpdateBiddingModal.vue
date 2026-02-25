<template>
  <div class="text-center">
    <v-dialog
      v-model="dialog"
      persistent
      width="900"
    >
      <template v-slot:activator="{ on, attrs }">
        <v-btn
          v-if="showLabel('canPatchProject')"
          class="text-capitalize align-content-center mr-5"
          color="primary"
          :style="{ borderRadius: '7px' }"
          v-bind="attrs"
          v-on="on"
        >
          {{ getLabel('canPatchProject', 'Update Bidding Status') }}
        </v-btn>
      </template>

      <v-card
        class="px-10 py-5"
        elevation="0"
      >
        <v-card-title class="text-h6 pb-10">
          Update Bidding Status
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col
              cols="12"
              class="py-0 my-0"
            >
              <v-select
                v-model="biddingStatus"
                label="Bidding Status"
                class="required-field"
                :items="biddingStatusItems"
                outlined
                :error-messages="genericError('biddingStatus', 'Bidding Status')"
                @change="onChangeBiddingStatus"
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
                is-clearable
                :error-messages="genericError('dateOfNoticeToProceed', 'Date of Notice to Proceed')"
                @input="onInput($event, 'dateOfNoticeToProceed')"
                @blur="onVuelidate('dateOfNoticeToProceed')"
              />
            </v-col>
            <v-col
              cols="12"
              class="py-0 my-0"
            >
              <v-select
                v-model="status"
                label="Project Status"
                class="required-field"
                :items="statusItems"
                outlined
                :error-messages="genericError('status', 'Project Status')"
                @change="onVuelidate('status')"
                @blur="onVuelidate('status')"
              />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            class="text-capitalize white--text"
            color="#469B4C"
            @click="onSave"
          >
            Save
          </v-btn>
          <v-btn
            class="text-capitalize white--text"
            color="#C83B4C"
            @click="onCancel"
          >
            Cancel
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { privilegeMixin } from 'session-plugin'
import DateField from '../../../../components/etc/DateField.vue'
import { validationMixin, validationErrors } from '@/utils/validations'
import { required, requiredIf } from 'vuelidate/lib/validators'
import { mapFields } from 'vuex-map-fields'
import crud from '../../../../rest/crud'

export default {
  name: 'UpdateBiddingModal',
  components: {
    DateField
  },
  mixins: [
    privilegeMixin,
    validationMixin
  ],
  props: {
    isInfrastructureType: {
      type: Boolean,
      default: false
    },
    getProject: {
      type: Function,
      default: () => {}
    }
  },
  data () {
    return {
      dialog: false,
      biddingStatus: '',
      nameOfContractor: '',
      contractorProjectEngineer: '',
      dateOfInvitation: '',
      bidOpening: '',
      dateOfAward: '',
      dateOfNoticeToProceed: '',
      status: '',
      biddingStatusItems: ['Successful Bidding', 'Negotiated Procurement']
    }
  },
  computed: {
    ...validationErrors,
    ...mapFields('project', {
      currentDateOfInvitation: 'dateOfInvitation',
      currentBidOpening: 'bidOpening'
    }),
    isSuccessfulBidding () {
      return this.biddingStatus === 'Successful Bidding'
    },
    statusItems () {
      return ['Active', 'Not Yet Started']
    },
    id () {
      return this.$route.params.id
    }
  },
  watch: {
    dialog (value) {
      if (value) {
        this.dateOfInvitation = this.currentDateOfInvitation
        this.bidOpening = this.currentBidOpening
      }
    }
  },
  methods: {
    onInput (value, field) {
      this[`${field}`] = value
    },
    onChangeBiddingStatus (value) {
      this.nameOfContractor = ''
      this.contractorProjectEngineer = ''
      this.dateOfAward = ''
      this.dateOfNoticeToProceed = ''
      this.onVuelidate('biddingStatus')
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    onCancel () {
      this.dialog = false
      this.biddingStatus = ''
      this.nameOfContractor = ''
      this.contractorProjectEngineer = ''
      this.dateOfInvitation = ''
      this.bidOpening = ''
      this.dateOfAward = ''
      this.dateOfNoticeToProceed = ''
      this.dateOfNoticeToProceed = ''
      this.status = ''
    },
    async onSave () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        const payload = {
          status: this.status,
          biddingStatus: this.biddingStatus,
          nameOfContractor: this.nameOfContractor,
          contractorProjectEngineer: this.contractorProjectEngineer,
          dateOfInvitation: this.dateOfInvitation,
          bidOpening: this.bidOpening,
          dateOfAward: this.dateOfAward,
          dateOfNoticeToProceed: this.dateOfNoticeToProceed
        }

        if (this.biddingStatus === 'Negotiated Procurement') {
          payload.negotiatedProcurementDate = (new Date()).toISOString().slice(0, 10)
        }

        const resp = await crud('project').update(this.id, payload)
        const data = resp.json()
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Project bidding status updated successfully.' : data.error,
          callback: resp.ok ? () => {
            this.getProject()
            this.onCancel()
          } : () => {}
        })
      }
    }
  },
  validations () {
    return {
      biddingStatus: { required },
      status: { required },
      nameOfContractor: { required: requiredIf(() => this.isSuccessfulBidding && this.isInfrastructureType) },
      contractorProjectEngineer: { required: requiredIf(() => this.isSuccessfulBidding && this.isInfrastructureType) },
      dateOfInvitation: {},
      bidOpening: {},
      dateOfAward: {},
      dateOfNoticeToProceed: {}

    }
  }
}
</script>

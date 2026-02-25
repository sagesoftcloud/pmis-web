<!--
- File name: IPIMModal.vue
-
- Program description:
- This modal displays the
- project's IPIM Form
-->
<template>
  <div>
    <v-tooltip
      bottom
    >
      <template v-slot:activator="{ on, attrs }">
        <v-btn
          class="text-capitalize mr-3"
          color="primary"
          small
          fab
          dark
          v-bind="attrs"
          v-on="on"
          @click="onOpenModal"
        >
          <v-icon>
            mdi-list-box
          </v-icon>
        </v-btn>
      </template>
      <span>IPIM Form</span>
    </v-tooltip>

    <v-dialog
      v-model="dialog"
      persistent
      :retain-focus="false"
      width="1800"
    >
      <v-card
        class="pa-10"
        min-height="600"
      >
        <v-card-title class="px-0 text-h5">
          PSHS Infrastructure Projects Implementation and Monitoring Form (PSHS-IPIM)
        </v-card-title>

        <v-card-text class="px-0 py-5">
          <v-stepper
            v-model="stepper"
            alt-labels
            non-linear
          >
            <v-stepper-header>
              <v-stepper-step step="1">
                Monthly Report
              </v-stepper-step>
              <v-divider />

              <v-stepper-step step="2">
                Billing Information
              </v-stepper-step>
            </v-stepper-header>

            <v-stepper-items>
              <v-stepper-content step="1">
                <v-row>
                  <v-col>
                    <MonthlyReportView ref="reportView" />
                  </v-col>
                </v-row>

                <v-row>
                  <v-col class="d-flex">
                    <v-spacer />
                    <v-btn
                      color="primary"
                      :disabled="disableMonthlyReportBtn"
                      @click="stepper = 2"
                    >
                      Proceed
                    </v-btn>
                  </v-col>
                </v-row>
              </v-stepper-content>

              <v-stepper-content step="2">
                <v-row>
                  <v-col>
                    <BillingInformationView />
                  </v-col>
                </v-row>

                <v-row>
                  <v-col class="d-flex">
                    <v-btn
                      color="primary"
                      @click="stepper = 1"
                    >
                      Back
                    </v-btn>
                    <v-spacer />
                    <BudgetOfficerBtn />
                    <ExportIPIMBtn />
                  </v-col>
                </v-row>
              </v-stepper-content>
            </v-stepper-items>
          </v-stepper>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            color="error"
            width="100"
            dark
            @click="closeModal()"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import MonthlyReportView from '../MonthlyReportView.vue'
import BillingInformationView from '../BillingInformationView.vue'
import ExportIPIMBtn from '../buttons/ExportIPIMBtn.vue'
import BudgetOfficerBtn from '../buttons/BudgetOfficerBtn.vue'
import { mapGetters } from 'vuex'

export default {
  name: 'IPIMModal',
  components: {
    MonthlyReportView,
    BillingInformationView,
    ExportIPIMBtn,
    BudgetOfficerBtn
  },
  data () {
    return {
      dialog: false,
      stepper: 1
    }
  },
  computed: {
    ...mapGetters('monthlyReport', {
      monthlyReport: 'getAllState'
    }),
    disableMonthlyReportBtn () {
      return this.monthlyReport.monthlyReport.length < 1
    },
    projectId () {
      return this.$route.params.id
    }
  },
  methods: {
    closeModal () {
      this.$refs.reportView.onResetFields()
      this.dialog = false
    },
    onOpenModal () {
      this.dialog = true
      this.getDropdownList()
    },
    async getDropdownList () {
      const resp = await this.$store.dispatch('monthlyReport/getReports', this.projectId)
      if (resp.ok) {
        this.$store.dispatch('monthlyReport/setReports')
      } else {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: (await resp.json()).error,
          callback: () => {}
        })
      }
    }
  }
}
</script>

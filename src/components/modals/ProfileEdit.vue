<template>
  <v-dialog
    v-model="dialog"
    max-width="1000"
    persistent
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        color="primary"
        dark
        v-bind="attrs"
        v-on="on"
      >
        Edit
      </v-btn>
    </template>
    <v-card>
      <p class="text-center pa-5 text-h5 font-weight-bold">
        Edit Profile
      </p>

      <v-col class="pa-3">
        <v-row>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="firstName"
              class="black--text required-field"
              label="First Name"
              type="text"
              :outlined="canEdit"
              :disabled="!canEdit"
              :error-messages="genericError('firstName','First Name')"
              @input="$v.firstName.$touch()"
              @blur="$v.firstName.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="middleName"
              class="black--text"
              label="Middle Name"
              type="text"
              :outlined="canEdit"
              :disabled="!canEdit"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="lastName"
              class="black--text required-field"
              label="Last Name"
              type="text"
              :outlined="canEdit"
              :disabled="!canEdit"
              :error-messages="genericError('lastName','Last Name')"
              @input="$v.lastName.$touch()"
              @blur="$v.lastName.$touch()"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="position"
              class="black--text required-field"
              label="Position"
              type="text"
              :outlined="canEdit"
              :disabled="!canEdit"
              :error-messages="genericError('position','Position')"
              @input="$v.position.$touch()"
              @blur="$v.position.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="employeeId"
              class="black--text required-field"
              label="Employee ID"
              :outlined="canEdit"
              :disabled="!canEdit"
              :error-messages="genericError('employeeId','Employee ID')"
              @input="$v.employeeId.$touch()"
              @blur="$v.employeeId.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="department.name"
              class="black--text required-field"
              label="Division"
              type="text"
              :outlined="canEdit"
              :disabled="!canEdit"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="immediateSupervisor"
              class="black--text required-field"
              label="Immediate Supervisor"
              :outlined="canEdit"
              :disabled="!canEdit"
              :error-messages="genericError('immediateSupervisor','Immediate Supervisor')"
              @input="$v.immediateSupervisor.$touch()"
              @blur="$v.immediateSupervisor.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <date-time-modal
              :value="dateOfEmployment"
              label="Date of Employment"
              type="date"
              :outlined="canEdit"
              :disabled="!canEdit"
              destination="dateOfEmployment"
              :error-messages="genericError('dateOfEmployment', 'Date of Employment')"
              :validation="$v.dateOfEmployment.$touch()"
              @save="saveDate"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-select
              v-model="employeeType"
              class="required-field"
              label="Employee Type"
              :items="employeeTypes"
              disabled
              :error-messages="genericError('employeeType','User Type')"
              @input="$v.employeeType.$touch()"
              @blur="$v.employeeType.$touch()"
            >
              <template
                slot="selection"
                slot-scope="data"
              >
                <div>
                  {{ data.item }}
                </div>
              </template>
            </v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="email"
              class="required-field"
              label="Email Address"
              type="email"
              disabled
              :error-messages="genericError('email','Email Address')"
              @input="$v.email.$touch()"
              @blur="$v.email.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-text-field
              v-model="mobileNumber"
              class="black--text required-field"
              label="Mobile Number"
              outlined
              :error-messages="genericError('mobileNumber','Mobile Number')"
              @input="$v.mobileNumber.$touch()"
              @blur="$v.mobileNumber.$touch()"
            />
          </v-col>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <date-time-modal
              :value="dateOfBirth"
              label="Date of Birth"
              type="date"
              :outlined="canEdit"
              :disabled="!canEdit"
              destination="dateOfBirth"
              :error-messages="genericError('dateOfBirth', 'Date of Birth')"
              :validation="$v.dateOfBirth.$touch()"
              @save="saveDate"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="4"
            sm="6"
          >
            <v-select
              v-model="role"
              class="required-field"
              label="Role"
              item-text="label"
              item-value="label"
              :items="rolesOpts"
              disabled
            >
              <template
                slot="selection"
                slot-scope="data"
              >
                <div>
                  {{ data.item.label }}
                </div>
              </template>
            </v-select>
          </v-col>
        </v-row>
      </v-col>

      <v-divider />

      <v-card-actions>
        <v-spacer />
        <v-btn
          color="success"
          @click="submit"
        >
          save changes
        </v-btn>
        <v-btn
          color="error"
          @click="cancelEdit"
        >
          cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import users from '@/utils/webapi/users'
import { validationMixin, custom, validationErrors } from '@/utils/validations'
import DateTimeModal from '@/components/etc/DateTimeModal'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'ProfileEdit',
  components: {
    DateTimeModal
  },
  mixins: [validationMixin],
  data () {
    return {
      dialog: false,
      loading: false,
      rolesOpts: [],
      employeeTypes: [
        'Probationary Employee',
        'Regular Employee',
        'Term Employee',
        'Project Employee'
      ]
    }
  },
  computed: {
    ...validationErrors,
    ...mapFields('profile', {
      firstName: 'info.firstName',
      middleName: 'info.middleName',
      employeeId: 'info.employeeId',
      position: 'info.position',
      lastName: 'info.lastName',
      email: 'info.email',
      label: 'info.label',
      employeeType: 'info.employeeType',
      department: 'info.department',
      immediateSupervisor: 'info.immediateSupervisor',
      dateOfEmployment: 'info.dateOfEmployment',
      dateOfBirth: 'info.dateOfBirth',
      mobileNumber: 'info.mobileNumber',
      role: 'info.role'
    }),
    canEdit () {
      return false
    }
  },
  created () {
    this.getAllRoles()
  },
  methods: {
    async getAllRoles () {
      const resp = await users.roles.get('')
      const { entries } = await resp.json()
      const entriesNoGuest = entries.filter(item => item._configType !== 'guest')
      this.rolesOpts = entriesNoGuest
    },
    saveDate (destination, val) {
      this[`${destination}`] = val
    },
    cancelEdit () {
      const cb = () => {
        this.$store.dispatch('profile/get')
        this.dialog = false
      }
      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        isSuccess: false,
        title: 'Are you sure you want to cancel?',
        message: 'Changes you made will not be saved.',
        callback: cb
      })
    },
    async submit () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        this.loading = true
        const userData = {
          firstName: this.firstName,
          middleName: this.middleName,
          lastName: this.lastName,
          position: this.position,
          employeeId: this.employeeId,
          employeeType: this.employeeType,
          department: this.department,
          immediateSupervisor: this.immediateSupervisor,
          dateOfEmployment: this.dateOfEmployment,
          dateOfBirth: this.dateOfBirth,
          mobileNumber: this.mobileNumber
        }

        const resp = await users.updateProfile(userData)
        resp && (this.$data.loading = false)

        const successCallback = () => {
          this.dialog = false
        }
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Changes has been saved successfully.' : (await resp.json()).error,
          callback: resp.ok ? successCallback : () => {}
        })
      }
    }
  },
  validations () {
    const {
      employeeType,
      employeeId,
      position,
      firstName,
      lastName,
      immediateSupervisor,
      dateOfEmployment,
      dateOfBirth,
      email,
      mobileNumber
    } = custom.users
    return {
      employeeType,
      employeeId,
      position,
      firstName,
      lastName,
      immediateSupervisor,
      dateOfEmployment,
      dateOfBirth,
      email,
      mobileNumber
    }
  }
}
</script>

<style>

</style>

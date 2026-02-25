<template>
  <v-dialog
    v-model="showUserModal"
    persistent
    :width="`${didPressViewButton ? 1000 : 900}`"
  >
    <v-card
      class="px-10 py-5"
      elevation="0"
    >
      <!-- View User -->
      <v-container v-if="didPressViewButton">
        <v-row class="my-5">
          <v-col
            sm="5"
          >
            <v-row
              class="profile d-flex justify-center mb-5"
            >
              <div
                width="230"
              >
                <ProfileLeftColumn
                  :user-data="leftColData"
                />
              </div>
            </v-row>
          </v-col>
          <ProfileRightColumn
            :user-data="rightColData"
          />
        </v-row>
      </v-container>

      <!-- Edit/Create User -->
      <v-container v-else>
        <v-row>
          <v-col
            class="py-0"
          >
            <v-card-title class="px-0 text-h4 font-weight-bold justify-center">
              {{ `${didPressEditButton ? 'Edit User' : 'Create a New User Account' }` }}
            </v-card-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-text-field
              v-model="firstName"
              class="required-field"
              label="First Name"
              :loading="loading"
              outlined
              :error-messages="genericError('firstName', 'First Name')"
              @input="onVuelidate('firstName')"
              @blur="onVuelidate('firstName')"
            />
          </v-col>
          <v-col>
            <v-text-field
              v-model="middleName"
              label="Middle Name"
              :loading="loading"
              outlined
              :error-messages="genericError('middleName', 'Middle Name')"
              @input="onVuelidate('middleName')"
              @blur="onVuelidate('middleName')"
            />
          </v-col>
          <v-col>
            <v-text-field
              v-model="lastName"
              class="required-field"
              label="Last Name"
              :loading="loading"
              outlined
              :error-messages="genericError('lastName', 'Last Name')"
              @input="onVuelidate('lastName')"
              @blur="onVuelidate('lastName')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-text-field
              v-model="position"
              class="required-field"
              label="Position"
              :loading="loading"
              outlined
              :error-messages="genericError('position', 'Position')"
              @input="onVuelidate('position')"
              @blur="onVuelidate('position')"
            />
          </v-col>
          <v-col>
            <v-text-field
              v-model="employeeId"
              class="required-field"
              label="Employee ID"
              :loading="loading"
              outlined
              :error-messages="emailExistMessage || genericError('employeeId', 'Employee ID')"
              @input="onVuelidate('employeeId'), emailExistMessage = null"
              @blur="onVuelidate('employeeId')"
            />
          </v-col>
          <v-col>
            <v-select
              v-model="department"
              class="required-field"
              label="Division"
              :items="departmentItems"
              item-text="name"
              item-value="_id"
              :loading="loading"
              outlined
              :error-messages="genericError('department', 'Division')"
              @input="onVuelidate('department')"
              @blur="onVuelidate('department')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-combobox
              v-model="immediateSupervisor"
              class="required-field"
              :items="supervisorItems"
              label="Immediate Supervisor"
              :loading="loading"
              outlined
              :error-messages="genericError('immediateSupervisor', 'Immediate Supervisor')"
              @input="onVuelidate('immediateSupervisor')"
              @blur="onVuelidate('immediateSupervisor')"
            />
          </v-col>
          <v-col>
            <DateField
              ref="dateOfEmployment"
              :date-value="dateOfEmployment"
              label="Date Of Employment"
              :loading="loading"
              use-max-date
              :error-messages="genericError('dateOfEmployment', 'Date Of Employment')"
              @input="onInput($event, 'dateOfEmployment')"
              @blur="onVuelidate('dateOfEmployment')"
            />
          </v-col>
          <v-col>
            <v-select
              v-model="employeeType"
              append-icon="mdi-chevron-down"
              class="required-field"
              label="Employee Type"
              :items="employeeTypeItems"
              :loading="loading"
              outlined
              :menu-props="menuProps"
              :error-messages="genericError('employeeType', 'Employee Type')"
              @input="onVuelidate('employeeType')"
              @blur="onVuelidate('employeeType')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-text-field
              v-model="email"
              class="required-field"
              label="Email Address"
              :loading="loading"
              :disabled="didPressEditButton"
              :outlined="!didPressEditButton"
              :error-messages="userExistMessage || genericError('email', 'Email Address')"
              @input="onVuelidate('email'), userExistMessage = null"
              @blur="onVuelidate('email')"
            />
          </v-col>
          <v-col>
            <v-text-field
              v-model="mobileNumber"
              class="required-field"
              label="Mobile Number"
              :loading="loading"
              placeholder="(+63)"
              outlined
              :error-messages="genericError('mobileNumber', 'Mobile Number')"
              @input="onVuelidate('mobileNumber')"
              @blur="onVuelidate('mobileNumber')"
            />
          </v-col>
          <v-col>
            <DateField
              ref="dateOfBirth"
              :date-value="dateOfBirth"
              label="Date Of Birth"
              :loading="loading"
              use-max-date
              :error-messages="genericError('dateOfBirth', 'Date Of Birth')"
              @input="onInput($event, 'dateOfBirth')"
              @blur="onVuelidate('dateOfBirth')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="4"
          >
            <v-select
              v-model="role"
              append-icon="mdi-chevron-down"
              class="required-field"
              label="User Role"
              :items="roleItems"
              item-text="label"
              item-value="label"
              :loading="loading"
              outlined
              :menu-props="menuProps"
              :error-messages="genericError('role', 'User Role')"
              @input="onVuelidate('role')"
              @blur="onVuelidate('role')"
            />
          </v-col>
          <v-col
            v-if="didPressEditButton"
            cols="4"
          >
            <span class="ma-0">
              Active/Inactive:
            </span>
            <v-switch
              class="d-inline-flex ml-5"
              inset
              readonly
              color="blue"
              :input-value="_status === 'active'"
              @click="$emit('toggle', _id, _status)"
            />
          </v-col>
        </v-row>
      </v-container>
      <v-container
        class="px-0 mt-5 text-end mx-0"
      >
        <v-btn
          v-if="didPressViewButton"
          class="text-capitalize white--text"
          :color="`${_status === 'deleted' ? 'success' : 'primary'}`"
          :loading="loading"
          @click="onButtonClick(_status === 'deleted' ? 'onRecover' : 'onEdit')"
        >
          {{ _status === 'deleted' ? 'Recover' :'Edit' }}
        </v-btn>
        <v-btn
          v-else-if="didPressEditButton"
          class="text-capitalize white--text"
          color="success"
          :loading="loading"
          @click="onSaveClick"
        >
          Save Changes
        </v-btn>
        <v-btn
          v-else
          class="text-capitalize white--text"
          color="success"
          :loading="loading"
          @click="onSaveClick"
        >
          Create Account
        </v-btn>
        <v-btn
          class="text-capitalize white--text ml-5"
          color="error"
          :loading="loading"
          @click="onCancelClick"
        >
          {{ didPressViewButton ? 'close' : 'cancel' }}
        </v-btn>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import DateField from '../../../components/etc/DateField.vue'
import ProfileRightColumn from '@/components/etc/ProfileRightColumn'
import ProfileLeftColumn from '@/components/etc/ProfileLeftColumn'
import { validationMixin, validationErrors } from '@/utils/validations'
import fieldValidations from '../validations'
import users from '@/utils/webapi/users'
import crud from '../../../rest/crud'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'AddUserModal',
  components: {
    DateField,
    ProfileLeftColumn,
    ProfileRightColumn
  },
  mixins: [
    validationMixin
  ],
  data: () => ({
    buttons: [],
    roleItems: [],
    supervisorItems: [],
    departmentItems: [],
    userExistMessage: null,
    emailExistMessage: null,
    employeeTypeItems: [
      'Probationary Employee',
      'Regular Employee',
      'Term Employee',
      'Project Employee'
    ],
    loading: false,
    menuProps: { bottom: true, offsetY: true }
  }),
  computed: {
    ...validationErrors,
    ...mapFields('user', {
      didPressEditButton: 'didPressEditButton',
      didPressViewButton: 'didPressViewButton',
      showUserModal: 'showUserModal',
      _id: '_id',
      _status: '_status',
      firstName: 'firstName',
      middleName: 'middleName',
      employeeId: 'employeeId',
      position: 'position',
      lastName: 'lastName',
      email: 'email',
      employeeType: 'employeeType',
      department: 'department',
      immediateSupervisor: 'immediateSupervisor',
      dateOfEmployment: 'dateOfEmployment',
      dateOfBirth: 'dateOfBirth',
      mobileNumber: 'mobileNumber',
      profilePicture: 'profilePicture',
      profilePictureUrl: 'profilePictureUrl',
      role: 'role',
      zoom: 'zoom',
      userRole: 'userRole'
    }),
    rightColData () {
      return {
        department: this.department,
        immediateSupervisor: this.immediateSupervisor,
        dateOfEmployment: this.dateOfEmployment,
        dateOfBirth: this.dateOfBirth,
        mobileNumber: this.mobileNumber,
        email: this.email,
        employeeType: this.employeeType
      }
    },
    leftColData () {
      let profilePicture = null
      if (this.profilePicture) {
        const { fieldname, filename } = this.profilePicture
        profilePicture = { fieldname, filename }
      }
      return {
        _id: this._id,
        profilePicture,
        firstName: this.firstName,
        middleName: this.middleName,
        lastName: this.lastName,
        zoom: this.zoom,
        label: this.role,
        employeeId: this.employeeId
      }
    }
  },
  watch: {
    didPressEditButton (newVal) {
      if (newVal) {
        this.dateOfEmployment = this.getDate(this.dateOfEmployment)
        this.dateOfBirth = this.getDate(this.dateOfBirth)
      }
    },
    didPressViewButton (newVal) {
      if (newVal) {
        this.dateOfEmployment = this.getDate(this.dateOfEmployment)
        this.dateOfBirth = this.getDate(this.dateOfBirth)
      }
    }
  },
  created () {
    this.getAllRoles()
    this.getAllOptions()
  },
  methods: {
    getDate (value) {
      return value ? value.slice(0, 10) : ''
    },
    onButtonClick (methodName) {
      this[`${methodName}`]()
    },
    onCancelClick () {
      if (this.didPressViewButton) {
        this.resetUser()
        return
      }
      const onSuccessCallback = () => {
        this.resetUser()
      }

      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        isSuccess: false,
        title: 'Are you sure you want to cancel?',
        message: this.didPressEditButton ? 'Changes you made will not be saved.' : 'User account will not be created.',
        callback: onSuccessCallback
      })
    },
    async onSaveClick () {
      this.$v.$touch()
      if (!this.$v.$invalid) {
        this.loading = true
        let data = {}

        if (this.didPressEditButton) {
          data = await users.patchUser('profile', this._id, this.getSchema())
        } else {
          data = await users.createUser(this.getSchema())
        }

        let json = {}

        if (!data.ok) {
          json = await data.json()
        }

        if (json.error) {
          if (json.error === 'Employee ID is taken.') {
            this.emailExistMessage = ['The Employee ID you entered already exist.']
          } else if (json.error.includes('already exists')) {
            this.userExistMessage = ['The email address you entered already exist.']
          }
        }

        const successCallback = () => {
          this.resetUser()
          this.$store.commit({
            type: 'user/set',
            shouldReloadTable: true
          })
        }

        if (this.emailExistMessage || this.userExistMessage) {
          this.loading = false
          return null
        }

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: data.ok,
          message: data.ok ? `${this.didPressEditButton ? 'Changes has been saved' : 'Congratulations, user created'} successfully.` : json.error,
          callback: data.ok ? successCallback : () => {}
        })
        this.loading = false
      }
    },
    async getAllRoles () {
      const resp = await users.roles.get('?sortBy=label')
      const { entries } = await resp.json()
      const removedRoles = this.$s.userRole.includes('superadmin') ? ['guest'] : ['superadmin', 'guest']
      const entriesNoGuest = entries.filter(item => !removedRoles.includes(item._configType))
      this.roleItems = entriesNoGuest
    },
    async getAllOptions () {
      const options = { supervisor: 'admin/users', department: 'department' }
      for (const option of Object.keys(options)) {
        const { entries } = await crud(options[`${option}`]).list({
          dataview: option === 'supervisor' ? 'supervisors' : 'default',
          count: 1000000
        })
        const items = option === 'supervisor' ? entries.map(item => item.fullName) : entries
        this.$data[`${option}Items`] = items
      }
    },
    getSchema () {
      return {
        firstName: this.firstName,
        middleName: this.middleName,
        employeeId: this.employeeId,
        position: this.position,
        lastName: this.lastName,
        email: this.email,
        employeeType: this.employeeType,
        department: this.department,
        immediateSupervisor: this.immediateSupervisor,
        dateOfEmployment: this.dateOfEmployment,
        dateOfBirth: this.dateOfBirth,
        mobileNumber: this.mobileNumber,
        role: this.role,
        userRole: this.roleItems.find(item => item.label === this.role)._configType
      }
    },
    onRecover () {
      this.$emit('recover', [{ _id: this._id }])
    },
    onEdit () {
      this.$store.commit({
        type: 'user/set',
        didPressEditButton: !this.didPressEditButton,
        didPressViewButton: !this.didPressViewButton
      })
    },
    onInput ($event, name) {
      this.$store.commit({
        type: 'user/set',
        [`${name}`]: $event
      })
      this.onVuelidate(name)
    },
    onVuelidate (name) {
      this.$v[`${name}`].$touch()
    },
    resetDatePickers () {
      const currentDate = new Date().toLocaleDateString('en-CA')
      const { dateOfEmployment, dateOfBirth } = this.$refs
      const updateRef = (refs) => refs.forEach((ref) => ref.$refs.pickerRef && (ref.$refs.pickerRef.tableDate = currentDate))
      if (dateOfEmployment && dateOfBirth) {
        updateRef([dateOfEmployment, dateOfBirth])
      }
    },
    resetUser () {
      this.$store.commit({
        type: 'user/reset'
      })
      this.userExistMessage = null
      this.emailExistMessage = null
      this.resetDatePickers()
      this.$v.$reset()
    }
  },

  validations () {
    return fieldValidations
  }
}
</script>

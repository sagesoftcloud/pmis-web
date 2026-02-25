<!--
- File name: ProfileRightColumn.vue
-
- Program description:
- This component displays the user's
- department, supervisor, employment date,
- employee type, email address,
- mobile number, and date of birth
- on the right side of the profile page
-->

<template>
  <v-col sm="7">
    <v-row
      v-for="(item, i) in items"
      :key="i"
      :class="item.label !== 'Date of Birth' ? 'mb-n8' : 'mb-3'"
    >
      <v-col
        sm="4"
      >
        <p class="font-weight-bold">
          {{ item.label }}:
        </p>
      </v-col>
      <v-col>
        <p>{{ item.value }}</p>
      </v-col>
    </v-row>
  </v-col>
</template>

<script>
import moment from 'moment-timezone'

export default {
  name: 'ProfileRightColumn',
  props: {
    userData: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    items () {
      const {
        department,
        immediateSupervisor,
        dateOfEmployment,
        employeeType,
        email,
        mobileNumber,
        dateOfBirth
      } = this.userData
      return [
        {
          label: 'Division',
          value: department.name || '-------'
        },
        {
          label: 'Immediate Superior',
          value: immediateSupervisor || '-------'
        },
        {
          label: 'Date of Employment',
          value: this.formatDate(dateOfEmployment) || '-------'
        },
        {
          label: 'Employee Type',
          value: employeeType || '-------'
        },
        {
          label: 'Email Address',
          value: email || '-------'
        },
        {
          label: 'Mobile Number',
          value: mobileNumber || '-------'
        },
        {
          label: 'Date of Birth',
          value: this.formatDate(dateOfBirth) || '-------'
        }
      ]
    }
  },
  methods: {
    formatDate (date) {
      return moment(date).tz('Asia/Manila').format('LL')
    }
  }
}
</script>

<style>

</style>

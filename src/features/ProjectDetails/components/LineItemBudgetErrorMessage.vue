<!--
- File name: LineItemBudgetAddEditModal.vue
-
- Program description:
- Component used for error message
- on the project modal if
- line item budget is not entered
-->

<template>
  <v-container
    fluid
    class="d-flex my-5 mb-10"
    :style="{
      backgroundColor: '#FFDEDE',
      height: '60px'
    }"
  >
    <v-icon color="error">
      mdi-alert-circle
    </v-icon>
    <p class="ml-2 mb-0 error--text text-h6 font-weight-regular">
      {{ message }}
    </p>
  </v-container>
</template>

<script>
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'LineItemBudgetErrorMessage',
  props: {
    isNoAbc: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapFields('project', {
      projectType: 'projectType',
      projectTypeItems: 'projectTypeItems'
    }),
    isInfrastructureType () {
      const type = this.projectTypeItems.find(type => type._id === this.projectType)
      return type && type.isBOQ
    },
    message () {
      return this.isNoAbc ? 'Please add an ABC before adding/importing BOQ item/s.' : `${this.isInfrastructureType ? 'Bill of Quantity' : 'Line Item Budget'} is required.`
    }
  }
}
</script>

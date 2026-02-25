<!--
- File name: ProjectDetailsView.vue
-
- Program description:
- Component for displaying the
- buttons for opening different modals
- on the project view page
-->

<template>
  <v-container
    fluid
    class="px-0 py-15"
  >
    <template v-for="(button, buttonIndex) in buttons">
      <v-btn
        v-if="button.privilege ? showLabel(button.privilege) : true"
        :key="`button-${buttonIndex}`"
        :class="`text-capitalize my-2 ${buttonIndex === 0 ? '' : 'ml-2'}`"
        color="primary"
        :disabled="button.disabled"
        @click="onButtonClick(button)"
      >
        <v-icon
          v-if="button.icon"
        >
          {{ button.icon }}
        </v-icon>
        {{
          button.privilege ?
            getLabel(button.privilege, button.text) :
            button.text
        }}
      </v-btn>
    </template>
    <LineItemBudgetViewModal />
  </v-container>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { privilegeMixin } from 'session-plugin'

import LineItemBudgetViewModal from '../modals/LineItemBudgetViewModal.vue'

export default {
  name: 'ProjectDetailsViewButtons',
  components: {
    LineItemBudgetViewModal
  },
  mixins: [privilegeMixin],
  props: {
    displayOneTimeline: {
      type: Function,
      default: () => {}
    }
  },
  computed: {
    ...mapFields('project', {
      projectType: 'projectType',
      projectTypeItems: 'projectTypeItems'
    }),
    ...mapFields('lineItemBudget', {
      isBOQ: 'isBOQ'
    }),
    isInfrastructureType () {
      const type = this.projectTypeItems.find(type => type._id === this.projectType._id)
      return type && type.isBOQ
    },
    buttons () {
      return [
        {
          text: 'Add Task',
          icon: 'mdi-plus',
          emitName: 'add-project-task',
          privilege: 'canPostProjectTask'
        },
        {
          text: 'View Task Documents',
          emitName: 'view-task-document',
          privilege: 'canViewAllProjectTask',
          reloadTable: true
        },
        {
          text: `${this.isInfrastructureType ? 'Finance' : 'View Tagged'} Documents`,
          emitName: 'view-tagged-document',
          reloadTable: true
        },
        {
          text: this.isBOQ ? 'Bill of Quantity' : 'Line Item Budget',
          methodName: 'onViewLineItemBudget',
          methodParams: true,
          privilege: 'canPostLineItemBudget'
        },
        {
          text: 'Actual Expenses',
          methodName: 'onViewLineItemBudget',
          methodParams: false,
          privilege: 'canPostActualExpenses'
        }
      ]
    }
  },
  watch: {
    isInfrastructureType (newVal) {
      this.isBOQ = newVal
      if (newVal) {
        this.buttons[3].text = 'Bill of Quantity'
      }
    }
  },
  methods: {
    onButtonClick (button) {
      if (button.emitName) {
        this.$emit(button.emitName)
      } else {
        this[`${button.methodName}`](button)
      }
    },
    onViewLineItemBudget (button) {
      this.$store.commit({
        type: 'lineItemBudget/set',
        isViewModalOpened: true,
        isLineItemBudget: button.methodParams
      })
    }
  }
}
</script>

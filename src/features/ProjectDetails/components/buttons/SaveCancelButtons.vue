<!--
- File name: SaveCancelButtons.vue
-
- Program description:
- Component for displaying a
- save and cancel buttons
- for project, task, and line item budget modals
-->

<template>
  <v-container class="text-end pa-0">
    <v-btn
      v-for="(button, index) in buttons"
      :id="saveButtonIsDisabled(button) ? saveBtnDisabledId : ''"
      :key="button.text"
      class="text-capitalize white--text"
      :class="index !== 0 ? 'ml-5' : ''"
      :color="button.color"
      :disabled="isLoading || saveButtonIsDisabled(button)"
      :loading="isLoading"
      height="30"
      width="100"
      @click="onButtonClick(button.text)"
    >
      {{ button.text }}
    </v-btn>
  </v-container>
</template>

<script>
export default {
  name: 'SaveCancelButtons',
  props: {
    operation: {
      type: String,
      default: undefined
    },
    disabled: {
      type: Boolean,
      default: false
    },
    saveBtnDisabledId: {
      type: String,
      default: undefined
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    buttons () {
      const buttons = [
        {
          text: 'Save',
          color: '#469B4C'
        },
        {
          text: 'Cancel',
          color: '#C83B4C'
        }
      ]

      if (this.operation === 'view') {
        buttons.splice(0, 1)
      }

      return buttons
    }
  },
  methods: {
    onButtonClick (text) {
      this.$emit(text.toLowerCase())
    },
    saveButtonIsDisabled (button) {
      return button.text === 'Save' && this.disabled
    }
  }
}
</script>

<style scoped>
  #btn-save {
    background-color: rgba(70, 155, 76, 0.5) !important;
    color: white !important;
  }
</style>

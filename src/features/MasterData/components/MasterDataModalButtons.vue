<!--
- File name: MasterDataModalButtons.vue
-
- Program description:
- This component renders all the buttons
- needed for the Master Data Modal component
-
-->

<template>
  <v-container :class="`d-flex justify-${justify} pa-0`">
    <v-btn
      v-for="(button, index) in buttons"
      :key="button.text"
      class="text-capitalize white--text"
      :class="index !== 0 ? 'ml-5' : ''"
      :color="button.color"
      :disabled="button.isDisabled || loading"
      :loading="loading"
      :height="button.height || 30"
      :style="button.style || {}"
      :width="button.width || 100"
      @click="onButtonClick(button.emitName)"
    >
      {{ button.text }}
    </v-btn>
  </v-container>
</template>

<script>
export default {
  name: 'MasterDataModalButtons',
  props: {
    customButtons: {
      type: Array,
      default: undefined
    },
    loading: {
      type: Boolean,
      default: false
    },
    justify: {
      type: String,
      default: 'end'
    }
  },
  computed: {
    buttons () {
      if (this.customButtons) {
        return this.customButtons
      }

      const buttons = [
        {
          text: 'Save',
          color: '#469B4C',
          emitName: 'save'
        },
        {
          text: 'Cancel',
          color: '#C83B4C',
          emitName: 'cancel'
        }
      ]

      if (this.operation === 'view') {
        buttons.splice(0, 1)
      }

      return buttons
    }
  },
  methods: {
    onButtonClick (emitName) {
      this.$emit(emitName)
    }
  }
}
</script>

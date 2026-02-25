<!--
- File name: CustomDialog.vue
-
- Program description:
- This component displays a dialog
- that shows a success or an error message
-->

<template>
  <v-dialog
    v-model="showDialog"
    :width="state.dialogWidth || 400"
  >
    <v-card>
      <v-card-title class="py-0">
        <v-container class="d-flex pb-0 px-0">
          <v-icon
            large
            :color="state.isSuccess ? '#469B4C' : '#C83B4C'"
          >
            {{ state.isSuccess ? 'mdi-checkbox-marked-circle-outline' : 'mdi-alert-circle-outline' }}
          </v-icon>
          <div>
            <v-card-text
              class="pr-0"
              :class="getMessageClass"
            >
              {{ state.message }}
            </v-card-text>
            <v-card-subtitle
              v-if="state.additionalMessage"
              class="pt-0 pr-0"
            >
              {{ state.additionalMessage }}
            </v-card-subtitle>
          </div>
        </v-container>
      </v-card-title>
      <v-card-actions
        class="d-flex justify-center pt-0"
      >
        <v-btn
          elevation="0"
          :color="state.buttonColor"
          :height="state.buttonHeight"
          :width="state.buttonWidth"
          @click="onOk()"
        >
          {{ state.buttonText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'CustomDialog',
  computed: {
    ...mapGetters('customDialog', {
      state: 'getState'
    }),
    showDialog: {
      get () {
        return this.state.show
      },
      set () {
        this.onOk()
      }
    },
    getMessageClass () {
      if (this.state.additionalMessage) {
        return `pb-0 font-weight-bold ${this.state.messageClass}`
      }

      return ''
    }
  },
  methods: {
    onOk () {
      if (typeof this.state.callback === 'function') {
        this.state.callback()
      }

      this.$store.commit({
        type: 'customDialog/RESET_STATE'
      })
    }
  }
}
</script>

<style scoped>
  .v-card__text {
    font-size: 18px;
  }
</style>

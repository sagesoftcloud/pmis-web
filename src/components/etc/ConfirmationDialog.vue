<!--
- File name: ConfirmationDialog.vue
-
- Program description:
- This component displays a message
- before a user enacts an action
-->

<template>
  <v-dialog
    v-model="showDialog"
    width="400"
    :transition="false"
  >
    <v-card class="py-5">
      <v-card-title class="py-0">
        <v-container class="d-flex pb-0 pt-0">
          <v-icon
            class="py-0"
            size="50"
            :color="state.isSuccess ? 'success' : '#C83B4C'"
          >
            {{ state.isSuccess ? 'mdi-checkbox-marked-circle-outline' : 'mdi-alert-circle-outline' }}
          </v-icon>
          <v-card-text class="px-2">
            <p class="text-body-1 font-weight-medium mb-0">
              {{ state.title }}
            </p>
            <p class="text-body-2 mb-0">
              {{ state.message }}
            </p>
          </v-card-text>
        </v-container>
      </v-card-title>
      <v-card-actions
        class="d-flex justify-end"
      >
        <v-btn
          class="text-capitalize px-10"
          :color="state.isSuccess ? 'success' : 'error'"
          @click="onYes()"
        >
          {{ state.proceedButtonName || 'Yes' }}
        </v-btn>
        <v-btn
          class="text-capitalize px-10 mx-5"
          :color="state.isSuccess ? 'success' : 'error'"
          outlined
          @click="onNo()"
        >
          {{ state.cancelButtonName || 'No' }}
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
    ...mapGetters('confirmationDialog', {
      state: 'getState'
    }),
    showDialog: {
      get () {
        return this.state.show
      },
      set () {
        this.onNo()
      }
    }
  },
  methods: {
    onYes () {
      if (typeof this.state.callback === 'function') {
        this.state.callback()
      }

      this.onNo()
    },
    onNo () {
      this.$store.commit({
        type: 'confirmationDialog/RESET_STATE'
      })
    }
  }
}
</script>

<style scoped>
  .v-card__text {
    font-size: 18px;
  }

  .v-btn {
    border-radius: 5px;
  }
</style>

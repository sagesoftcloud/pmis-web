<!--
- File name: App.vue
-
- Program description:
- his is the main vue file of the system that renders all the templates of
- the page.
-->
<template>
  <v-app id="inspire">
    <router-view
      @alert="showAlert($event)"
      @dialog="showDialog($event)"
    />
    <Alert
      :show="alert.show"
      :message="alert.message"
      :type="alert.type"
      :list="alert.list"
      @update:show="alert.show = $event"
    />

    <v-overlay
      :value="alert.show"
      z-index="300"
      @click.native="alert.show = false"
    />
    <Dialog
      v-model="dialog.show"
      v-bind="dialog"
    />
    <CustomDialog
      v-model="showCustomDialog"
    />
    <ConfirmationDialog
      v-model="showConfirmationDialog"
    />
    <Footer />
  </v-app>
</template>

<script>
import ConfirmationDialog from './components/etc/ConfirmationDialog.vue'
import CustomDialog from './components/etc/CustomDialog.vue'
import Footer from './features/Main/components/Footer.vue'
import { Dialog } from 'maroon-vue-components'
import Alert from '@/components/etc/Alert'
import { mapGetters } from 'vuex'
import '@/locals/crudFormComponents'

export default {
  name: 'App',
  components: {
    Alert,
    Footer,
    Dialog,
    CustomDialog,
    ConfirmationDialog
  },
  data: () => ({
    hasPreExpireMessage: false,
    showingExpireMessage: false
  }),
  computed: {
    ...mapGetters({
      alert: 'getAlert',
      dialog: 'getDialog'
    }),
    ...mapGetters('customDialog', {
      showCustomDialog: 'getShow'
    }),
    ...mapGetters('confirmationDialog', {
      showConfirmationDialog: 'getShow'
    })
  },
  watch: {
    async '$route' (to, from) {
      document.title = to.meta.title ? `PSHS - PMIS | ${to.meta.title}` : 'PSHS - PMIS'
    }
  },
  created () {
    this.init()
  },
  beforeUpdate () {
    this.setSessionExpirationWarning()
  },
  methods: {
    async init () {
      await this.$s.ready
    },
    async setSessionExpirationWarning () {
      const self = this
      if (!self.hasPreExpireMessage) {
        self.$s.beforeExpire.push(() => {
          this.alert.show = false
          this.dialog.show = false
          self.showingExpireMessage = true
          this.$store.dispatch('showDialog', {
            title: 'Session Expiration',
            buttonLabel: 'OK',
            buttonColor: 'primary',
            removeCancel: true,
            message: 'Your session is about to expire. Click OK to refresh your session.',
            callback: () => {
              self.showingExpireMessage = false
              self.$s.refresh()
            }
          })
        })
        self.hasPreExpireMessage = true
      }
    }
  }

}
</script>

<style>
html { overflow-y: auto }
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.v-alert {
  position: fixed !important;
  top: 30%;
  margin: auto;
  left: 50%;
  transform: translateX(-50%);
  z-index: 301;
}

.v-application a {
  text-decoration: none;
  color: inherit !important;
}

.v-stepper,
.v-dialog,
.v-list,
.v-menu__content {
  border-radius: 0 !important;
}

.v-chip--disabled {
  opacity: 1;
}

main {
  background: whitesmoke;
}
.v-input--is-readonly.v-select .v-input__icon.v-input__icon--append,
.v-input--is-readonly.v-select .v-input__icon.v-input__icon--clear{
  display: none !important;
}

.v-card__title {
  word-break: normal !important;
}

.required-field .v-label::after {
  content: '*';
  color: #e74c3c;
  margin-left: 5px;
}

.theme--light.v-input--is-disabled input, .theme--light.v-input--is-disabled textarea {
  /* color: black; */
  color: rgba(0, 0, 0, 0.42);
}

.v-data-table > .v-data-table__wrapper tbody tr.v-data-table__expanded__content {
  box-shadow: none;
}

.font-size-18 {
  font-size: 18px;
}

.rounded-dialog {
  border-radius: 14px !important;
  overflow-y: hidden;
}

</style>

<style lang="scss">
</style>

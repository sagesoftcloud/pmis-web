<!--
- File name: BudgetOfficerBtn.vue
-
- Program description:
- This modal contains the fields
- for the budger officer or accountant
-->

<template>
  <v-dialog
    v-model="dialog"
    max-width="600"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        class="mr-2"
        color="primary"
        dark
        v-bind="attrs"
        v-on="on"
        @click="onOpenDialog"
      >
        Budget Officer / Accountant
      </v-btn>
    </template>
    <v-card
      width="600"
      :loading="isLoading"
    >
      <v-card-title>
        Budget Officer / Accountant
      </v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            class="pt-6"
            cols="12"
          >
            <v-combobox
              v-model.trim="projectBudgetOfficer"
              label="Budget Officer / Accountant"
              outlined
              :items="budgetOfficerItems"
              item-value="name"
              item-text="name"
              @keyup="comboBoxInputHandler"
              @change="isBtnDisabled = false"
            />
          </v-col>
        </v-row>
      </v-card-text>
      <v-divider />
      <v-card-actions>
        <v-btn
          color="primary"
          :disabled="isBtnDisabled || !projectBudgetOfficer"
          @click="onUpdate"
        >
          Update
        </v-btn>
        <v-spacer />
        <v-btn
          color="primary"
          text
          @click="dialog = false"
        >
          Close
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import _ from 'lodash'
import { mapFields } from 'vuex-map-fields'
import crud from '@/rest/crud'

export default {
  name: 'BudgetOfficerBtn',
  data () {
    return {
      dialog: false,
      isBtnDisabled: true,
      projectBudgetOfficer: '',
      isLoading: false
    }
  },
  computed: {
    ...mapFields('project', ['budgetOfficer', 'members']),
    id () {
      return this.$route.params.id
    },
    budgetOfficerItems () {
      return this.members.filter(member => member.userRole.includes('budgetOfficer') || member.userRole.includes('accountingOfficer'))
    }
  },
  methods: {
    comboBoxInputHandler: _.debounce(function (e) {
      this.projectBudgetOfficer = e.target.value.trim()
      this.isBtnDisabled = false
    }, 200),
    onOpenDialog () {
      this.projectBudgetOfficer = this.budgetOfficer
      this.isBtnDisabled = true
    },
    async onUpdate () {
      this.isLoading = true
      const budgetOfficer = typeof this.projectBudgetOfficer === 'string' ? this.projectBudgetOfficer : this.projectBudgetOfficer.name
      const resp = await crud('project').update(this.id, { budgetOfficer })
      this.isLoading = false
      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: resp.ok,
        message: resp.ok ? 'Budget officer / accountant has been successfully updated' : (await resp.json()).error,
        callback: () => {
          if (resp.ok) {
            this.dialog = false
            this.$store.commit({
              type: 'project/set',
              budgetOfficer
            })
          }
        }
      })
    }
  }
}
</script>

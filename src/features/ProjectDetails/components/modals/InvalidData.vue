<!--
- File name: InvalidData.vue
-
- Program description:
- This modal displays the
- list of errors when importing
- a CSV file containing the BOQ
-->

<template>
  <v-container>
    <v-row>
      <v-col>
        <v-btn
          text
          @click="$emit('go-back')"
        >
          <v-icon left>
            mdi-arrow-left-thick
          </v-icon>
          Close
        </v-btn>
        <v-card-title class="text-h5 font-weight-bold">
          List of Errors
        </v-card-title>
        <v-card-text>
          These are the list of errors encountered during the import of the file.
        </v-card-text>
      </v-col>
    </v-row>
    <v-expansion-panels class="mt-5">
      <v-expansion-panel
        v-for="(item, i) in errorsArray"
        :key="i"
      >
        <v-expansion-panel-header>
          {{ item.error }}
        </v-expansion-panel-header>
        <v-expansion-panel-content
          v-if="item.itemNames.length"
        >
          <ul
            v-for="(name, j) in item.itemNames"
            :key="j"
          >
            <li>{{ name }}</li>
          </ul>
        </v-expansion-panel-content>
        <v-expansion-panel-content
          v-else
        >
          None
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-container>
</template>

<script>
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'InvalidData',
  computed: {
    ...mapFields('invalidData', {
      errors: 'errors'
    }),
    errorsArray () {
      if (!this.errors.length) {
        return []
      }
      const errorTypes = [...new Set(this.errors.map(item => item.error))]
      const errorNames = errorTypes.map(type => ({
        error: type,
        itemNames: this.errors.filter(item => item.error === type).map(item => item.itemName)
      }))
      return errorNames
    }
  },
  destroyed () {
    this.errors = []
  }
}
</script>

<style>

</style>

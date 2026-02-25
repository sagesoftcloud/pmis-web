<!--
- File name: EquipmentField.vue
-
- Program description:
- Component used for displaying the equipments
- field in project modal
-->

<template>
  <v-row>
    <v-col>
      <v-autocomplete
        v-model="equipment"
        label="Equipment"
        :items="equipmentItems"
        multiple
        item-text="name"
        item-value="name"
        :disabled="isDisabled"
        return-object
        :menu-props="{ nudgeTop: '30px' }"
        :error-messages="errorMessages"
        @blur="onVuelidate()"
      >
        <template #item="{ on, attrs, item }">
          <v-list-item
            v-bind="attrs"
            :disabled="
              item.availability === 'Not Available' &&
                !namesOfEquipmentCopy.includes(item.name)
            "
            :style="{
              backgroundColor: attrs.inputValue ? 'rgba(134, 190, 255, 0.35)' : '',
              color: item.availability === 'Not Available' ? '' : 'rgba(0, 0, 0, 0.6) !important'
            }"
            v-on="on"
            @click="onVuelidate()"
          >
            <v-checkbox
              v-model="attrs.inputValue"
              :disabled="
                !attrs.inputValue ||
                  (item.availability === 'Not Available' && !namesOfEquipmentCopy.includes(item.name))
              "
              color="#1976D2"
            />
            {{ item.name }}
          </v-list-item>
        </template>
      </v-autocomplete>
    </v-col>
  </v-row>
</template>

<script>
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'EquipmentField',
  props: {
    errorMessages: {
      type: Array,
      default: undefined
    },
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapFields('project', {
      equipmentItems: 'equipmentItems',
      equipment: 'equipment',
      equipmentCopy: 'equipmentCopy'
    }),
    namesOfEquipmentCopy () {
      const equipment = this.equipmentCopy || []

      return equipment.map(({ name }) => name)
    }
  },
  methods: {
    onVuelidate () {
      this.$emit('validate-equipment')
    }
  }
}
</script>

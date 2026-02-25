<!--
- File name: DataTreeView.vue
- Program description:
- this component displays a list of
- users in tree view format in
- the Audit Log modal
-->
<template>
  <v-row
    class="pa-4"
    justify="space-between"
  >
    <v-col cols="6">
      <v-sheet
        v-if="showSearch && hasChildren"
        class="px-4 pt-0"
      >
        <v-text-field
          v-model="search"
          :label="searchLabel"
          flat
          hide-details
          clearable
          clear-icon="mdi-close-circle-outline"
        />
      </v-sheet>
      <v-treeview
        v-model="selectedItems"
        :disabled="disabled === '' || !hasChildren"
        selectable
        :class="treeClass"
        :search="search"
        :items="items"
        :open.sync="open"
        open-on-click
        transition
        return-object
      />
    </v-col>
    <v-divider vertical />
    <v-col
      class="d-flex text-center"
    >
      <v-list>
        <v-subheader
          v-for="(item, index) in selectedItems"
          :key="index"
          :class="treeClass"
          v-text="item.name"
        />
      </v-list>
    </v-col>
  </v-row>
</template>

<script>

export default {
  name: 'DataTreeView',
  props: {
    value: {
      type: Array,
      default: null
    },
    items: {
      type: Array,
      default: null
    },
    disabled: {
      type: Boolean,
      default: false
    },
    showSearch: {
      type: Boolean,
      default: false
    },
    searchLabel: {
      type: String,
      default: 'Search'
    },
    treeClass: {
      type: String,
      default: ''
    }
  },
  data: () => ({
    search: null,
    open: []
  }),
  computed: {
    selectedItems: {
      get () {
        return this.value
      },
      set (newVal) {
        this.$emit('input', newVal)
      }
    },
    hasChildren () {
      return this.items.length > 0
    }
  }
}
</script>

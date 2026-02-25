<template>
  <v-card
    class="outer-container d-flex align-center"
    elevation="0"
    :style="{ backgroundColor: 'white' }"
  >
    <v-container class="d-flex pa-3 align-center">
      <v-row>
        <v-col
          class="d-flex"
          sm="12"
          :md="colsValues ? colsValues.firstCols : 6"
        >
          <v-text-field
            v-model.trim="searchWord"
            dense
            hide-details
            label="Search..."
            clearable
            prepend-inner-icon="mdi-magnify"
            outlined
            @keyup.enter="$emit('search', $event)"
            @click:clear="$emit('search', '')"
          />
          <CrudTableFilterByDropdown
            v-if="showFilter"
            :year-items="filterYearItems"
            @filter="onFilter($event)"
          />
          <FinanceFilter
            v-else-if="showFinanceFilter"
            @filter="onFilter($event)"
          />
          <template v-if="showToggleIcon">
            <span
              v-if="canArchive"
              class="my-2 py-0 mx-3 black--text font-weight-bold"
            >ARCHIVE</span>
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <span
                  v-bind="attrs"
                  v-on="on"
                >
                  <v-switch
                    v-if="canArchive"
                    v-model="isArchiveView"
                    color="black"
                    class="mb-n3 mx-3 mt-2 py-0 "
                    inset
                    @change="onToggleArchive"
                  />
                </span>
              </template>
              <span>{{ `Show ${isArchiveView ? 'Active' : 'Archived'} List` }}</span>
            </v-tooltip>
          </template>
        </v-col>
        <v-col
          class="text-end"
          :cols="colsValues ? colsValues.secondCols : 6"
        >
          <template v-if="showLeftButtons">
            <v-tooltip
              v-for="button in leftButtons"
              :key="button.icon"
              bottom
            >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-if="buttonShowLabelHandler(deleteIconPrivilege, true)"
                  class="mx-2"
                  outlined
                  height="36"
                  width="30"
                  small
                  v-bind="attrs"
                  v-on="on"
                  @click="onButtonClick(button.methodName)"
                >
                  <v-icon>
                    {{ button.icon }}
                  </v-icon>
                </v-btn>
              </template>
              <span>
                {{ buttonGetLabelHandler(deleteIconPrivilege, button.name.toUpperCase()) }}
              </span>
            </v-tooltip>
          </template>
          <template v-for="button in rightButtons">
            <v-btn
              v-if="buttonShowLabelHandler(button.privilege, true)"
              :key="button.icon"
              class="mx-2"
              :color="button.color || 'primary'"
              @click="onRightButtonClick(button)"
            >
              <v-icon>
                {{ button.icon }}
              </v-icon>
              {{ buttonGetLabelHandler(button.privilege, button.text) }}
            </v-btn>
          </template>
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import { privilegeMixin } from 'session-plugin'

import CrudTableFilterByDropdown from './CrudTableFilterByDropdown.vue'
import FinanceFilter from './FinanceFilter.vue'

export default {
  name: 'CrudTableTopButtons',
  components: {
    CrudTableFilterByDropdown,
    FinanceFilter
  },
  mixins: [privilegeMixin],
  props: {
    rightButtons: {
      type: Array,
      default: () => []
    },
    canArchive: {
      type: Boolean,
      default: false
    },
    showToggleIcon: Boolean,
    showLeftButtons: Boolean,
    showFilter: {
      type: Boolean,
      default: false
    },
    showFinanceFilter: {
      type: Boolean,
      default: false
    },
    filterYearItems: {
      type: Array,
      default: () => []
    },
    colsValues: {
      type: Object,
      default: () => {}
    },
    deleteIconPrivilege: {
      type: String,
      default: ''
    }
  },
  data: () => ({
    searchWord: ''
  }),
  computed: {
    ...mapFields('project', {
      showProjectModal: 'showProjectModal'
    }),
    ...mapFields('page', ['shouldResetSearchField', 'isArchiveView']),
    leftButtons () {
      return this.isArchiveView ? []
        : [
          {
            icon: 'mdi-trash-can-outline',
            methodName: 'onDeleteClick',
            name: this.canArchive ? 'archive' : 'delete'
          }
        ]
    }
  },
  watch: {
    rightButtons (newVal) {
      if (!newVal.length) {
        this.isArchiveView = false
      }
    },
    shouldResetSearchField (newVal) {
      if (newVal) {
        this.searchWord = ''
        this.$store.commit({
          type: 'page/set',
          shouldResetSearchField: false
        })
      }
    }
  },
  methods: {
    onButtonClick (methodName) {
      this[`${methodName}`]()
    },
    onDeleteClick () {
      this.$emit('delete-click')
    },
    onFilter ($event) {
      this.$emit('filter', $event)
    },
    onToggleArchive (value) {
      this.$emit('toggle-archive', value)
    },
    onRightButtonClick (button) {
      this.$emit('right-button-click', button)
    },
    buttonShowLabelHandler (privilege, defaultCondition) {
      return privilege ? this.showLabel(privilege) : defaultCondition
    },
    buttonGetLabelHandler (privilege, defaultValue) {
      return privilege
        ? this.getLabel(privilege, defaultValue)
        : defaultValue
    }
  }
}
</script>

<style scoped>
  .outer-container {
    border: 1px solid #D0D0D0;
  }

  .v-btn {
    border: 1px solid rgba(0, 0, 0, 0.3);
    border-radius: 8px;
  }

  .v-text-field {
    width: 400px;
  }

</style>

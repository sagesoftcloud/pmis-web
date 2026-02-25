<!--
- File name: FinanceDetailsMain.vue
-
- Program description:
- This component renders the table
- for budget, accounting, and cash management
-
-->

<template>
  <v-card
    class="pa-5 d-flex flex-column"
    elevation="0"
    color="transparent"
  >
    <v-container pa-0>
      <v-card-title class="text-h4 font-weight-bold pl-0">
        {{ documentConfig.header }}
      </v-card-title>
    </v-container>
    <v-container pa-0>
      <v-card class="pa-5">
        <CustomCrudTable
          :headers="headers"
          :dataview="dataview"
          :right-buttons="rightButtons"
          :slot-columns="slotColumns"
          :model="documentConfig.model"
          :can-archive="true"
          :show-select="archiveView"
          :show-finance-filter="true"
          :show-delete-icon="false"
          :show-left-buttons="false"
          :should-reload-table="shouldReloadTable"
          :top-buttons-cols-values="topButtonsColsValues"
          sort-default="dateCreated"
          :sort-descending="true"
          @edit="onViewEdit($event, 'Edit')"
          @change-view="archiveView = !archiveView"
          @recover="onRecover"
        >
          <template
            #customProjectNameColumn="{ item, value }"
          >
            <td>
              <span
                class="table__name"
                @click="onViewEdit(item)"
              >
                {{ value }}
              </span>
            </td>
          </template>
        </CustomCrudTable>
      </v-card>
    </v-container>
  </v-card>
</template>

<script>
import crud from '@/rest/crud'
import { mapFields } from 'vuex-map-fields'
import financeStore from '../store/finance'
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'

export default {
  name: 'FinanceDetailsMain',
  components: {
    CustomCrudTable
  },
  data: () => ({
    project: null,
    dataTab: 'finance',
    topButtonsColsValues: {
      firstCols: 9,
      secondCols: 3
    },
    slotColumns: [
      'projectName'
    ]
  }),
  computed: {
    ...mapFields('finance', ['campusItems', 'shouldReloadTable', 'archiveView']),
    documentConfig () {
      return {
        model: 'finance',
        header: 'Finance'
      }
    },
    rightButtons () {
      return this.archiveView ? [
        {
          icon: '',
          text: 'Recover',
          emitName: 'recover',
          color: 'success'
        }
      ] : []
    },
    headers () {
      const items = [
        {
          sortable: true,
          text: 'Project Name',
          value: 'projectName',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Campus',
          value: 'campus',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Date Created',
          value: 'dateCreated',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Status',
          value: 'status',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        }
      ]

      return items
    },
    dataview () {
      const view = this.archiveView ? 'archiveTable' : 'table'
      return view
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('finance')) {
      this.$store.registerModule('finance', financeStore)
    }
  },
  beforeRouteLeave (to, from, next) {
    if (!to.name.includes('FinanceDetails')) {
      this.shouldRemoveStores = true
    }

    next()
  },
  destroyed () {
    if (this.shouldRemoveStores) {
      this.$store.commit({
        type: 'finance/reset'
      })

      this.$store.commit({
        type: 'page/reset'
      })

      this.$store.unregisterModule('finance')
    }
  },
  created () {
    this.getCampusItems()
  },
  methods: {
    onViewEdit ({ _id }) {
      this.$router.push({
        name: 'FinanceDetailsView',
        params: {
          operation: 'view',
          id: _id
        }
      })
    },
    async getCampusItems () {
      const { entries } = await crud('campus').list({ count: 1000000, extQuery: 'sortBy=name' })
      this.campusItems = entries.map(item => item.name)
    },
    async onRecover (selected) {
      if (selected.length === 0) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Please select finance item/s to recover.'
        })
        return
      }

      for (const item of selected) {
        const resp = await crud('finance').update(`${item._id}/restore`, null)
        if (!resp.ok) {
          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: false,
            message: resp.message || resp.error
          })
          return
        }
      }

      const successCallback = () => {
        this.$store.commit({
          type: 'finance/set',
          shouldReloadTable: true
        })
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: true,
        message: 'Finance item/s recovered successfully.',
        callback: successCallback
      })
    }
  }
}
</script>

<style scoped>
  .table__name {
    cursor: pointer;
  }

  .table__name:hover {
    text-decoration: underline;
    color: #456672;
  }
</style>

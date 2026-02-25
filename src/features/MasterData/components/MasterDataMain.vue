<!--
- File name: MasterDataMain.vue
-
- Program description:
- This component renders the table
- for all Master Data
-
- Note:
- Label changed department is division
-->

<template>
  <v-card
    class="pa-5 d-flex flex-column"
    elevation="0"
    color="transparent"
  >
    <v-container pa-0>
      <v-card-title class="text-h4 font-weight-bold pl-0">
        {{ masterDataConfig.header }}
      </v-card-title>
    </v-container>
    <CustomCrudTable
      :headers="getHeaders"
      :right-buttons="rightButtons"
      :delete-privilege="deletePrivilege"
      :update-privilege="canUpdateItem"
      :should-reload-table="state.shouldReloadTable"
      :slot-columns="slotColumns"
      :model="masterDataConfig.model"
      :delete-message-name="masterDataConfig.deleteMessageName"
      sort-default="name"
      :edit-tooltip="masterDataConfig.editTooltip"
      store-name="masterData"
      :mapped-editable="masterDataConfig.model === 'campus'"
      @create="onCreate()"
      @edit="onEdit($event)"
    >
      <template #customNameColumn="{ item, value }">
        <td>
          <span
            class="table__name"
            @click="onView(item)"
          >
            {{ value }}
          </span>
        </td>
      </template>
      <template #customHasRelatedDataColumn="{ item, value }">
        <td v-if="item.quantityInUse">
          {{ item.quantityInUse > 0 ? 'Mapped' : 'Unmapped' }}
        </td>
        <td v-else>
          {{ value ? 'Mapped' : 'Unmapped' }}
        </td>
      </template>
      <template #customQuantityColumn="{ item }">
        <td>
          {{ formatQuantity(item) }}
        </td>
      </template>
      <template #customAvailabilityColumn="{ value }">
        <td>
          <span :class="`${value === 'Available' ? 'black' : 'red'}--text`">{{ value }}</span>
        </td>
      </template>
    </CustomCrudTable>
    <MasterDataModal
      @reload-page="reloadPage()"
    />
  </v-card>
</template>

<script>
import { mapGetters } from 'vuex'
import { privilegeMixin } from 'session-plugin'
import masterDataStore from '../store'

import { formattedPrivilege } from '../helpers'
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'
import MasterDataModal from './MasterDataModal.vue'

export default {
  name: 'MasterDataMain',
  components: {
    CustomCrudTable,
    MasterDataModal
  },
  mixins: [privilegeMixin],
  data: () => ({
    headers: [
      {
        sortable: true,
        text: 'DIVISION',
        value: 'name',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'CREATED BY',
        value: 'createdBy',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'DATA MAPPING',
        value: 'hasRelatedData',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'ACTION',
        value: 'actions',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      }
    ],
    arrayOfStrings: ['deactivate', 'itemType', 'supplier'],
    slotColumns: [
      'hasRelatedData',
      'availability',
      'quantity',
      'name'
    ]
  }),
  computed: {
    ...mapGetters('masterData', {
      state: 'getAllState'
    }),
    dataTab () {
      const { dataTab } = this.$route.params
      return dataTab === 'division' ? 'department' : dataTab
    },
    masterDataConfig () {
      const config = {
        department: {
          model: 'department',
          deleteMessageName: 'division/s',
          editTooltip: 'DIVISION',
          header: 'Division'
        },
        projectType: {
          model: 'projectType',
          deleteMessageName: 'project type/s',
          editTooltip: 'PROJECT TYPE',
          header: 'Project Type'
        },
        itemType: {
          model: 'itemType',
          deleteMessageName: 'item type/s',
          editTooltip: 'ITEM TYPE',
          header: 'Item Type'
        },
        equipment: {
          model: 'equipment',
          deleteMessageName: 'equipment/s',
          editTooltip: 'EQUIPMENT',
          header: 'Equipment'
        },
        supplier: {
          model: 'supplier',
          deleteMessageName: 'supplier/s',
          editTooltip: 'SUPPLIER',
          header: 'Supplier'
        },
        deactivate: {
          model: 'appConfiguration',
          deleteMessageName: 'deactivation reason/s',
          editTooltip: 'REASON',
          header: 'Deactivate'
        },
        campus: {
          model: 'campus',
          deleteMessageName: 'campus/es',
          editTooltip: 'CAMPUS',
          header: 'Campus'
        }
      }

      return config[`${this.dataTab}`] || {}
    },
    getHeaders () {
      const map = this.headers.map(header => {
        const names = {
          department: 'DIVISION',
          projectType: 'PROJECT TYPE',
          equipment: 'EQUIPMENT NAME',
          deactivate: 'DEACTIVATION REASON',
          supplier: 'SUPPLIER',
          itemType: 'ITEM TYPE',
          campus: 'CAMPUS'
        }
        if (header.value === 'name') {
          const text = names[`${this.dataTab}`]
          header.text = text
        }

        if (header.value === 'actions') {
          const { md, lg, xl } = this.$vuetify.breakpoint

          if (md) {
            header.width = '8%'
          } else if (lg) {
            header.width = '6%'
          } else if (xl) {
            header.width = '3%'
          }
        }

        return header
      })

      if (this.dataTab === 'equipment') {
        map[1] = {
          ...map[1],
          text: 'Quantity',
          value: 'quantity'
        }
        map.splice(2, 0, {
          ...map[2],
          text: 'Availability',
          value: 'availability'
        })
      }

      if (this.arrayOfStrings.includes(this.dataTab)) {
        return map.filter(item => !['createdBy', 'hasRelatedData'].includes(item.value))
      }
      return map
    },
    deletePrivilege () {
      return (this.dataTab === 'deactivate' && !this.$s.userRole.includes('projectLeader') && !this.$s.userRole.includes('fadChief'))
        ? 'canPatchConfigurations'
        : `canDelete${this.formattedPrivilege(this.dataTab)}`
    },
    rightButtons () {
      return [
        {
          icon: 'mdi-pencil',
          text: 'CREATE',
          emitName: 'create',
          privilege: this.dataTab === 'deactivate' ? 'canPatchConfigurations' : `canPost${this.formattedPrivilege(this.dataTab)}`
        }
      ]
    },
    canUpdateItem () {
      return this.dataTab === 'deactivate' ? 'canPatchConfigurations' : `canPatch${this.formattedPrivilege(this.dataTab)}`
    }
  },
  watch: {
    dataTab () {
      this.setStore({
        shouldReloadTable: true
      })
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('masterData')) {
      this.$store.registerModule('masterData', masterDataStore)
    }
  },
  destroyed () {
    this.$store.commit({
      type: 'masterData/reset'
    })
    this.$store.unregisterModule('masterData')
  },
  methods: {
    formattedPrivilege,
    setStore (data) {
      this.$store.commit({
        type: 'masterData/set',
        ...data
      })
    },
    formatQuantity (item) {
      const totalQuantity = item.quantity - (item.quantityInUse || 0)
      return totalQuantity.toLocaleString('en-US')
    },
    onCreate () {
      this.setStore({
        operation: 'create',
        showModal: true,
        modalHeader: this.masterDataConfig.header
      })
    },
    onEdit ($event) {
      this.setStore({
        name: $event.name,
        description: $event.description,
        code: $event.code,
        director: $event.director,
        fadChief: $event.fadChief,
        createdBy: $event.createdBy,
        quantity: $event.quantity,
        itemCategory: $event.itemCategory,
        ownership: $event.ownership,
        quantityInUse: $event.quantityInUse,
        availability: $event.availability,
        notAvailableReason: $event.notAvailableReason,
        _id: $event._id,
        operation: 'edit',
        showModal: true,
        isMapped: $event.hasRelatedData,
        modalHeader: this.masterDataConfig.header
      })
    },
    onView ($event) {
      this.setStore({
        name: $event.name,
        description: $event.description,
        code: $event.code,
        director: $event.director,
        fadChief: $event.fadChief,
        createdBy: $event.createdBy,
        quantity: $event.quantity,
        itemCategory: $event.itemCategory,
        quantityInUse: $event.quantityInUse,
        ownership: $event.ownership,
        availability: $event.availability,
        notAvailableReason: $event.notAvailableReason,
        isMapped: $event.hasRelatedData,
        _id: $event._id,
        operation: 'view',
        showModal: true,
        modalHeader: this.masterDataConfig.header
      })
    },
    reloadPage () {
      this.setStore({
        shouldReloadTable: true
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

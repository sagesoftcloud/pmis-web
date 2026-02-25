<template>
  <v-card
    class="pa-5 d-flex flex-column"
    elevation="0"
    color="transparent"
  >
    <v-container pa-0>
      <v-card-title class="text-h4 font-weight-bold pl-0">
        Roles and Access
      </v-card-title>
    </v-container>

    <CustomCrudTable
      :headers="roleHeaders"
      :right-buttons="rightButtons"
      store-name="role"
      model="config/roleaccess"
      :can-archive="true"
      :slot-columns="slotColumns"
      sort-default="label"
      :dataview="dataview"
      :should-reload-table="shouldReloadTable"
      @edit="onEdit($event, 'edit')"
      @add-role="onAddRole($event)"
      @recover-role="onRecoverRole"
      @change-view="archiveView = !archiveView"
    >
      <template #customLabelColumn="{ item }">
        <td
          :class="archiveView ? '' :'table__title'"
          @click="onEdit(item, 'view')"
        >
          {{ item.label }}
        </td>
      </template>
      <template #customUserCountColumn="{ item }">
        <td>{{ item.userCount ? 'Mapped' : 'Unmapped' }}</td>
      </template>
    </CustomCrudTable>
    <RolesModal
      v-model="showRolesModal"
    />
  </v-card>
</template>

<script>
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'
import RolesModal from './RolesModal.vue'
import store from '../store'
import crud from '../../../rest/crud'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'RolesMain',
  components: {
    CustomCrudTable,
    RolesModal
  },
  data: () => ({
    archiveView: false,
    headers: [
      {
        sortable: true,
        text: 'User Roles',
        value: 'label',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Created By',
        value: 'createdBy.name',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Data Mapping',
        value: 'userCount',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      }
    ],
    slotColumns: [
      'userCount',
      'label'
    ]
  }),
  computed: {
    startAt () {
      return (this.options.page - 1) * this.options.itemsPerPage
    },
    ...mapFields('role', [
      'shouldReloadTable',
      'showRolesModal',
      'operation',
      'featuresList',
      'roleName',
      'createdBy',
      'isMapped',
      '_configType'
    ]),
    rightButtons () {
      return this.archiveView ? [
        {
          icon: '',
          text: 'Recover',
          emitName: 'recover-role',
          color: 'success'
        }
      ] : [
        {
          icon: 'mdi-pencil-outline',
          text: 'Create',
          emitName: 'add-role'
        }
      ]
    },
    roleHeaders () {
      return this.archiveView ? [...this.headers]
        : [
          ...this.headers,
          {
            sortable: false,
            text: 'Action',
            value: 'actions',
            align: 'center',
            class: 'text-uppercase text-body-1 font-weight-bold black--text'
          }
        ]
    },
    dataview () {
      const view = this.archiveView ? 'archived' : ''
      return view
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('role')) {
      this.$store.registerModule('role', store)
    }
  },
  destroyed () {
    this.$store.commit({
      type: 'page/reset'
    })
    if (this.$store.hasModule('role')) {
      this.$store.unregisterModule('role')
    }
  },
  methods: {
    async onEdit (data, operation) {
      if (this.archiveView) return
      const { _configType, label, createdBy, userCount } = data
      const resp = await crud(`config/roleaccess/${_configType}`).get()
      const jData = await resp.json()
      const features = jData.features
        .filter(item => item[`${item.value}`] === true)
        .map(item => item.value)
      this.$store.commit({
        type: 'role/set',
        showRolesModal: true,
        operation,
        featuresList: features,
        roleName: label,
        _configType,
        isMapped: !!userCount,
        createdBy: createdBy && createdBy.name
      })
    },
    onAddRole () {
      this.$store.commit({
        type: 'role/set',
        showRolesModal: true,
        operation: 'create'
      })
    },
    async onRecoverRole (selected) {
      if (selected.length < 1) {
        this.$store.commit({
          type: 'customDialog/SET_STATE',
          isSuccess: false,
          message: 'Please select roles to recover.',
          show: true
        })
        return
      }
      let success = true
      let error = ''
      const roles = selected.map(item => item._configType)
      const resp = await crud('config/roleaccess').operateMultiple('activate', 'roles', roles)

      if (!resp.ok) {
        success = false
        error = `${(await resp.json()).error}`
      }

      const successCallback = () => {
        this.$store.commit({
          type: 'role/reset'
        })
        this.$store.commit({
          type: 'role/set',
          shouldReloadTable: true,
          showRolesModal: false
        })
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: success,
        message: success ? 'Role recovered successfully.' : error,
        show: true,
        callback: successCallback
      })
    }
  }
}
</script>

<style scoped>
  .table__title {
    cursor: pointer;
  }

  .table__title:hover {
    color: #517A87;
    text-decoration: underline;
  }
</style>

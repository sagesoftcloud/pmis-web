<template>
  <v-card
    class="pa-5 d-flex flex-column"
    elevation="0"
    color="transparent"
  >
    <v-container pa-0>
      <v-card-title class="text-h4 font-weight-bold pl-0">
        User Management
      </v-card-title>
    </v-container>

    <CustomCrudTable
      :headers="userHeaders"
      :right-buttons="rightButtons"
      model="admin/users"
      store-name="user"
      :can-archive="true"
      delete-model="admin/user"
      :slot-columns="slotColumns"
      :dataview="dataview"
      :should-reload-table="shouldReloadTable"
      sort-default="fullName"
      @edit="onEdit($event, 'edit')"
      @add-user="onAddUser($event)"
      @recover-user="onRecoverUser"
      @change-view="archiveView = !archiveView"
    >
      <template #customDateCreatedColumn="{ item }">
        <td>{{ getDate(item.dateCreated) }}</td>
      </template>
      <template #customFullNameColumn="{ item }">
        <v-card-text
          class="px-0 ma-0"
          style="cursor: pointer;"
          @click="onEdit(item, 'view')"
        >
          <span class="mr-3 my-0">
            <Avatar
              :size="35"
              :url="getImageDetails(item)"
              :zoom="item.zoom"
              :place-holder="`${item.firstName[0]}${item.lastName[0]}`"
            />
          </span>
          <span class="table__title">{{ item.fullName }}</span>
        </v-card-text>
      </template>
      <template #custom_statusColumn="{ item }">
        <td
          v-if="item._status === 'deleted'"
          class="red--text"
        >
          Deleted
        </td>
        <v-tooltip
          v-else
          left
        >
          <template v-slot:activator="{ on, attrs }">
            <div
              v-bind="attrs"
              v-on="on"
            >
              <v-switch
                inset
                color="blue"
                readonly
                :input-value="item._status === 'active'"
                @click="onToggleSwitch(item._id, item._status)"
              />
            </div>
          </template>
          <span>{{ item._status === 'active' ? 'DEACTIVATE' : 'ACTIVATE' }}</span>
        </v-tooltip>
      </template>
    </CustomCrudTable>
    <AddUserModal
      v-model="showUserModal"
      @toggle="onToggleSwitch"
      @recover="onRecoverUser"
    />
    <DeactivationModal
      v-model="showDeactivationModal"
    />
  </v-card>
</template>

<script>
import AddUserModal from './AddUserModal.vue'
import DeactivationModal from './DeactivationModal.vue'
import Avatar from '@/components/etc/Avatar.vue'
import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'
import store from '../store'
import crud from '../../../rest/crud'
import { mapFields } from 'vuex-map-fields'

export default {
  name: 'UsersMain',
  components: {
    DeactivationModal,
    AddUserModal,
    CustomCrudTable,
    Avatar
  },
  data: () => ({
    archiveView: false,
    headers: [
      {
        sortable: false,
        text: 'employee id',
        value: 'employeeId',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'Employee Name',
        value: 'fullName',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'User Roles',
        value: 'role',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'Date Created',
        value: 'dateCreated',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: 'Active / Inactive',
        value: '_status',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      }
    ],
    slotColumns: [
      'fullName',
      '_status',
      'dateCreated'
    ]
  }),
  computed: {
    startAt () {
      return (this.options.page - 1) * this.options.itemsPerPage
    },
    ...mapFields('user', {
      shouldReloadTable: 'shouldReloadTable'
    }),
    ...mapFields('user', {
      showUserModal: 'showUserModal',
      showDeactivationModal: 'showDeactivationModal'
    }),
    rightButtons () {
      return this.archiveView ? [
        {
          icon: '',
          text: 'Recover',
          emitName: 'recover-user',
          color: 'success'
        }
      ] : [
        {
          icon: 'mdi-plus',
          text: 'Create User',
          emitName: 'add-user'
        }
      ]
    },
    userHeaders () {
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
      const view = this.archiveView ? 'archivedUsers' : ''
      return view
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('user')) {
      this.$store.registerModule('user', store)
    }
  },
  destroyed () {
    this.$store.commit({
      type: 'page/reset'
    })
    if (this.$store.hasModule('user')) {
      this.$store.unregisterModule('user')
    }
  },
  methods: {
    getImageDetails (item) {
      if (!item.profilePicture) return null
      const { profilePicture: { fieldname, filename }, _id } = item
      return {
        fieldname,
        filename,
        _id
      }
    },
    async onEdit (data, mode) {
      this.$store.commit({
        type: 'user/set',
        showUserModal: true,
        dateOfBirth: data.dateOfBirth,
        dateOfEmployment: data.dateOfEmployment,
        department: data.department,
        email: data.email,
        employeeId: data.employeeId,
        employeeType: data.employeeType,
        _status: data._status,
        firstName: data.firstName,
        middleName: data.middleName,
        immediateSupervisor: data.immediateSupervisor,
        profilePicture: data.profilePicture,
        profilePictureUrl: data.imgUrl,
        lastName: data.lastName,
        mobileNumber: data.mobileNumber,
        zoom: data.zoom,
        position: data.position,
        _id: data._id,
        role: data.role,
        userRole: data.userRole,
        userType: data.userType,
        didPressEditButton: mode === 'edit',
        didPressViewButton: mode === 'view'
      })
    },
    getDate (value) {
      return value ? value.slice(0, 10) : ''
    },
    onAddUser () {
      this.$store.commit({
        type: 'user/set',
        showUserModal: true
      })
    },
    async onRecoverUser (selected) {
      if (selected.length === 0) {
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: false,
          message: 'Please select user/s to recover.'
        })
        return
      }

      const ids = selected.map(item => item._id)

      for (const id of ids) {
        const resp = await this.activateUser(id)
        if (!resp.isSuccessful) {
          this.$store.dispatch({
            type: 'customDialog/showDialog',
            isSuccess: false,
            message: resp.message
          })
          return
        }
      }

      const successCallback = () => {
        this.$store.commit({
          type: 'user/reset'
        })
        this.$store.commit({
          type: 'user/set',
          shouldReloadTable: true,
          showUserModal: false
        })
      }

      this.$store.dispatch({
        type: 'customDialog/showDialog',
        isSuccess: true,
        message: 'Account recovered successfully.',
        callback: successCallback
      })
    },
    async activateUser (id) {
      const body = {
        activationReason: ''
      }
      const resp = await crud(`admin/user/profile/${id}/activate`).update(null, body)
      const data = await resp.json()

      return {
        message: data.message || data.error,
        isSuccessful: !!resp.ok
      }
    },
    async onToggleSwitch (id, status) {
      if (status !== 'active') {
        const resp = await this.activateUser(id)
        const successCallback = () => {
          this.$store.commit({
            type: 'user/reset'
          })
          this.$store.commit({
            type: 'user/set',
            shouldReloadTable: true,
            showUserModal: false
          })
        }

        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.isSuccessful,
          message: resp.isSuccessful ? 'Your user was successfully activated.' : resp.message,
          callback: resp.isSuccessful ? successCallback : () => {

          }
        })
        return
      }
      this.$store.commit({
        type: 'user/set',
        _id: id,
        showDeactivationModal: true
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

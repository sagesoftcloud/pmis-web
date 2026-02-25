<!--
- File name: Admin.vue
-
- Program description:
- This component includes the side bar navigation of the application
- Shows a header containing the user role.
-
- Code details in specific:
- showLabel: uses privilegeMixin function to hide drawer items based on
- the user role.
- getLabel: if on development mode - it shows UNAUTHORIZED text but will not
- be shown in Production.
-->
<template>
  <Dashboard
    :show-drawer="true"
    :drawer-title="title"
  >
    <template v-slot:drawer>
      <v-list class="pt-0">
        <v-list-item-group
          v-model="drawerModel"
          mandatory
          color="white"
        >
          <template>
            <DrawerItem
              label="Dashboard"
              :href="{ name: 'DashboardMain' }"
              icon="mdi-signal-cellular-3"
            />
            <DrawerItem
              v-if="showLabel('canViewProject')"
              :label="getLabel('canViewProject', 'Project List')"
              :href="{ name: 'ProjectDetailsMain' }"
              icon="mdi-folder-outline"
            />
          </template>
          <template>
            <v-list-group
              v-if="showDrawerLabel(userManagementPrivileges)"
              color="white"
              :value="isUserManagementEager"
              :eager="isUserManagementEager"
              no-action
              class="user-management"
              :class="getDrawerActiveClass(['UsersMain','RolesMain'])"
            >
              <v-icon
                slot="appendIcon"
                color="white"
              >
                mdi-chevron-down
              </v-icon>
              <template v-slot:activator>
                <v-list-item-action>
                  <v-icon
                    class="text-wrap white--text"
                    size="35"
                  >
                    mdi-account-multiple
                  </v-icon>
                </v-list-item-action>
                <v-list-item-content>
                  <v-list-item-title :class="`text-wrap white--text text-xl-h6 ${layout.fontWeight}`">
                    User Management
                  </v-list-item-title>
                </v-list-item-content>
              </template>
              <DrawerItem
                v-if="showLabel('canCreateUsers')"
                :label="getLabel('canCreateUsers', 'Users')"
                :href="{ name: 'UsersMain' }"
                :indent="'ps-12 ml-5'"
                :grouped="true"
                :label-class="getLabelClass('UsersMain')"
                :active-class="getDrawerActiveClass(['UsersMain'])"
              />
              <DrawerItem
                v-if="showLabel('canCreateRole')"
                :label="getLabel('canCreateRole', 'Roles and Access')"
                :href="{ name: 'RolesMain' }"
                :indent="'ps-12 ml-5'"
                :grouped="true"
                :label-class="getLabelClass('RolesMain')"
                :active-class="getDrawerActiveClass(['RolesMain'])"
              />
            </v-list-group>
            <v-list-group
              v-if="showDrawerLabel(masterDataPrivileges)"
              ref="masterDataGroup"
              :value="isMasterDataEager"
              class="master-data"
              :class="getDrawerActiveClass([3, 'MasterDataMain'])"
              :eager="isMasterDataEager"
              :ripple="false"
              no-action
            >
              <template v-slot:activator>
                <v-list-item-action
                  class="master-data__icon"
                >
                  <v-icon
                    class="text-wrap white--text"
                    size="35"
                  >
                    mdi-database
                  </v-icon>
                </v-list-item-action>
                <v-list-item-content>
                  <v-list-item-title
                    :class="`text-wrap white--text text-xl-h6 ${layout.fontWeight}`"
                  >
                    Master Data
                  </v-list-item-title>
                </v-list-item-content>
              </template>
              <DrawerItem
                v-if="showLabel('canViewCampus')"
                :label="getLabel('canViewCampus', 'Campus')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'campus' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['campus'], true)"
                grouped
                :label-class="getLabelClass('campus')"
              />
              <DrawerItem
                v-if="showLabel('canViewConfigurations')"
                :label="getLabel('canViewConfigurations', 'Deactivate')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'deactivate' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['deactivate'], true)"
                grouped
                :label-class="getLabelClass('deactivate')"
              />
              <DrawerItem
                v-if="showLabel('canViewDepartment')"
                :label="getLabel('canViewDepartment', 'Division')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'division' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['department'], true)"
                grouped
                :label-class="getLabelClass('department')"
              />
              <DrawerItem
                v-if="showLabel('canViewEquipment')"
                :label="getLabel('canViewEquipment', 'Equipment')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'equipment' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['equipment'], true)"
                grouped
                :label-class="getLabelClass('equipment')"
              />
              <DrawerItem
                v-if="showLabel('canViewItemType')"
                :label="getLabel('canViewItemType', 'Item Type')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'itemType' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['itemType'], true)"
                grouped
                :label-class="getLabelClass('itemType')"
              />
              <DrawerItem
                v-if="showLabel('canViewProjectType')"
                :label="getLabel('canViewProjectType', 'Project Type')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'projectType' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['projectType'], true)"
                grouped
                :label-class="getLabelClass('projectType')"
              />
              <DrawerItem
                v-if="showLabel('canViewSupplier')"
                :label="getLabel('canViewSupplier', 'Supplier')"
                :href="{ name: 'MasterDataMain', params: { dataTab: 'supplier' } }"
                indent="ps-12 ml-5"
                :active-class="getDrawerActiveClass(['supplier'], true)"
                grouped
                :label-class="getLabelClass('supplier')"
              />
            </v-list-group>
            <v-list-group
              v-if="showDrawerLabel(reportPrivileges)"
              v-model="isReportsOpen"
              class="master-data"
              :class="isReportsOpen ? 'drawer--active' : ''"
              :ripple="false"
              no-action
            >
              <v-icon
                slot="appendIcon"
                color="white"
              >
                mdi-chevron-down
              </v-icon>
              <template v-slot:activator>
                <v-list-item-action>
                  <v-icon
                    class="text-wrap white--text"
                    size="35"
                  >
                    mdi-file-document-outline
                  </v-icon>
                </v-list-item-action>
                <v-list-item-content>
                  <v-list-item-title
                    :class="`text-wrap white--text text-xl-h6 ${layout.fontWeight}`"
                  >
                    Reports
                  </v-list-item-title>
                </v-list-item-content>
              </template>
              <v-list-item
                v-if="showLabel('canPostAuditLogReport')"
                class="pa-0"
              >
                <v-list-item-content class="pa-0">
                  <v-list-item-title
                    class="white--text text-xl-h6 text-wrap font-weight-thin pl-10 py-5"
                    :class="dialog.auditLogs ? 'font-weight-bold' : ''"
                    @click.stop="dialog.auditLogs = true"
                  >
                    <div class="pl-10">
                      {{ getLabel('canPostAuditLogReport', 'Audit Logs') }}
                    </div>
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
              <v-list-item
                v-if="showLabel('canPostProjectReport')"
                class="pa-0"
              >
                <v-list-item-content class="pa-0">
                  <v-list-item-title
                    class="white--text text-xl-h6 text-wrap font-weight-thin pl-10 py-5"
                    :class="dialog.projectMonitoring ? 'font-weight-bold' : ''"
                    @click.stop="dialog.projectMonitoring = true"
                  >
                    <div class="pl-10">
                      {{ getLabel('canPostProjectReport', 'Project Monitoring') }}
                    </div>
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
              <v-list-item
                v-if="showLabel('canPostFinanceReport')"
                class="pa-0"
              >
                <v-list-item-content class="pa-0">
                  <v-list-item-title
                    class="white--text text-xl-h6 text-wrap font-weight-thin pl-10 py-5"
                    :class="dialog.financeDialog ? 'font-weight-bold' : ''"
                    @click.stop="dialog.financeDialog = true"
                  >
                    <div class="pl-10">
                      {{ getLabel('canPostFinanceReport', 'Finance') }}
                    </div>
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list-group>

            <DrawerItem
              v-if="showLabel('canViewAllFinance')"
              :label="getLabel('canViewAllFinance', 'Finance')"
              :href="{ name: 'FinanceDetailsMain', params: { dataTab: 'finance' } }"
              icon="mdi-bank"
            />
          </template>
        </v-list-item-group>
      </v-list>
      <AuditLogDialog v-model="dialog.auditLogs" />
      <ProjectMonitoringDialog v-model="dialog.projectMonitoring" />
      <FinanceDialog
        v-model="dialog.financeDialog"
        report-type="finance"
      />
    </template>
    <template v-slot:content>
      <router-view @alert="bubbleAlert($event)" />
    </template>
  </Dashboard>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import Dashboard from './Dashboard.vue'
import DrawerItem from './DrawerItem.vue'
import { metaMixin } from '@/meta'
import alertMixin from '@/mixins/alertMixin'
import { privilegeMixin } from 'session-plugin'
import profile from '@/store/profile'
import AuditLogDialog from '../../Reports/components/AuditLogDialog.vue'
import ProjectMonitoringDialog from '../../Reports/components/ProjectMonitoringDialog.vue'
import FinanceDialog from '../../Reports/components/FinanceDialog.vue'

export default {
  name: 'Admin',
  components: {
    Dashboard,
    DrawerItem,
    AuditLogDialog,
    ProjectMonitoringDialog,
    FinanceDialog
  },
  mixins: [metaMixin, alertMixin, privilegeMixin],
  data: () => ({
    $drawer: false,
    restrictedRoles: [],
    title: '',
    dialog: {
      auditLogs: false,
      projectMonitoring: false,
      financeDialog: false
    },
    drawerModel: 0,
    isMasterDataEager: false,
    isUserManagementEager: false,
    isReportsOpen: false,
    masterDataPrivileges: [
      'canViewDepartment',
      'canViewProjectType',
      'canViewConfigurations',
      'canViewItemType',
      'canViewEquipment',
      'canViewCampus',
      'canViewSupplier'
    ],
    reportPrivileges: [
      'canPostAuditLogReport',
      'canPostProjectReport',
      'canPostBudgetReport',
      'canPostAccountingReport'
    ],
    userManagementPrivileges: [
      'canCreateUsers',
      'canCreateRole'
    ]
  }),
  computed: {
    ...mapFields('profile', {
      userId: 'info._id',
      profilePicture: 'info.profilePicture',
      profilePictureUrl: 'info.profilePictureUrl'
    }),
    isRestrictedUser () {
      if (this.$s.userRole) {
        return this.restrictedRoles.some(val => this.$s.userRole.includes(val))
      }

      return true
    },
    // to consider lg screen
    layout () {
      const container = {
        xl: {
          iconSize: '35',
          fontWeight: 'font-weight-regular'
        },
        lg: {
          iconSize: '30',
          fontWeight: 'font-weight-medium'
        }
      }
      if (!container[`${this.$vuetify.breakpoint.name}`]) {
        container[`${this.$vuetify.breakpoint.name}`] = {}
      }
      return container[`${this.$vuetify.breakpoint.name}`]
    },
    routeName () {
      return this.$route.name
    },
    dataTab () {
      return this.$route.params.dataTab
    }
  },
  watch: {
    routeName () {
      this.setNavigationDrawer()
    }
  },
  async created () {
    this.setNavigationDrawer()
    await this.$s.ready
    this.title = this.$s.label
    this.$store.dispatch('initPrivileges')
    this.$store.dispatch('profile/get')
  },
  beforeCreate () {
    if (!this.$store.hasModule('profile')) {
      this.$store.registerModule('profile', profile)
    }
  },
  methods: {
    setNavigationDrawer () {
      const name = this.routeName

      switch (name) {
        case 'ProjectDetailsView':
        case 'ProjectDetailsMain':
          this.drawerModel = { name: 'ProjectDetailsMain' }
          break
        case 'UsersMain':
          this.drawerModel = { name }
          this.isUserManagementEager = this.routeName.includes(name)
          break
        case 'RolesMain':
          this.drawerModel = { name }
          this.isUserManagementEager = this.routeName.includes(name)
          break
        case 'FinanceDetailsMain':
          this.drawerModel = { name: 'FinanceDetailsMain', params: this.$route.params }
          break
        case 'MasterDataMain':
          this.drawerModel = { name, params: this.$route.params }
          this.isMasterDataEager = this.routeName.includes('MasterData')
          break
        default:
          break
      }
    },
    getDrawerActiveClass (arr, shouldCheckDataTab = false) {
      let val = this.drawerModel

      if (typeof this.drawerModel === 'object') {
        const dataTab = this.drawerModel.params && this.drawerModel.params.dataTab
        val = shouldCheckDataTab ? dataTab : this.drawerModel.name
      }

      return arr.includes(val) ? 'drawer--active' : ''
    },
    getLabelClass (dataTab) {
      if (this.dataTab) return this.dataTab === dataTab ? 'font-weight-bold' : ''
      return this.routeName === dataTab ? 'font-weight-bold' : ''
    },
    showDrawerLabel (privileges) {
      // showLabel effect only works on production mode
      // refer to session plugin's privilege mixin
      return privileges.some(privilege => this.showLabel(privilege))
    }
  }
}
</script>

<style scoped>
  .user-management>>>i {
    color: white !important;
  }

  .master-data>>>i {
    color: white !important;
  }

  .drawer--active {
    background-color: rgba(255, 255, 255, 0.5) !important;
  }
</style>

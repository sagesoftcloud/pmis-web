<template>
  <v-container pa-0>
    <CrudTableTopButtons
      v-if="showTopButtons"
      :right-buttons="rightButtons"
      :can-archive="canArchive"
      :cols-values="topButtonsColsValues"
      :show-toggle-icon="showToggleIcon"
      :show-left-buttons="showLeftButtons"
      :show-filter="showFilter"
      :show-finance-filter="showFinanceFilter"
      :filter-year-items="filterYearItems"
      :delete-icon-privilege="deletePrivilege"
      @right-button-click="onRightButtonClick($event)"
      @delete-click="onDelete()"
      @toggle-archive="onToggleArchive"
      @search="onSearch"
      @filter="onFilter($event)"
    />
    <br v-if="showTopButtons">
    <br v-if="showTopButtons">
    <v-card
      class="card-table"
      elevation="0"
    >
      <v-data-table
        v-model="selectedRow"
        :height="fixedHeader.tableHeight"
        :fixed-header="fixedHeader.state"
        :headers="headers"
        :hide-default-header="!showHeader"
        :items="tableItems"
        :server-items-length="allTableItems ? -1 : total"
        :single-select="false"
        item-key="_id"
        :options.sync="options"
        hide-default-footer
        :loading="loading"
        :sort-desc="sortDescending"
        :expanded.sync="expanded"
        :show-select="showSelect"
        :group-by="groupBy"
        @update:options="onUpdatePage"
        @click:row.self="onViewRow($event)"
        @toggle-select-all="onSelectAll($event)"
      >
        <template v-slot:[`group.header`]="{ items: contents }">
          <th :colspan="headers.length">
            {{ contents[0][groupBy].toUpperCase() }}
          </th>
        </template>
        <template
          v-slot:[`item.data-table-select`]="{ item, isSelected }"
        >
          <v-checkbox
            :ripple="false"
            :value="isSelected"
            :readonly="!item.isSelectable"
            :disabled="!item.isSelectable"
            @change="onRowSelect($event, item)"
            @click.stop
          />
        </template>
        <template v-slot:[`item.actions`]="{ item }">
          <div
            class="d-flex flex-row justify-center"
          >
            <v-btn
              v-if="actionShowLabelHandler(deletePrivilege, showDeleteIcon)"
              class="justify-center"
              icon
              @click.stop="onDelete(item._configType || item._id)"
            >
              <v-tooltip left>
                <template v-slot:activator="{ on, attrs }">
                  <v-icon
                    color="black"
                    v-bind="attrs"
                    v-on="on"
                  >
                    mdi-trash-can-outline
                  </v-icon>
                </template>
                <span>
                  {{ actionTooltipGetLabelHandler(deletePrivilege, canArchive ? 'ARCHIVE' : 'DELETE') }}
                </span>
              </v-tooltip>
            </v-btn>
            <v-btn
              v-if="actionShowLabelHandler(updatePrivilege, showEditIcon)"
              class="justify-center"
              :disabled="isMapped(item)"
              icon
              @click.stop="onEdit(item)"
            >
              <v-tooltip left>
                <template v-slot:activator="{ on, attrs }">
                  <v-icon
                    color="black"
                    v-bind="attrs"
                    v-on="on"
                  >
                    mdi-pencil-box-outline
                  </v-icon>
                </template>
                <span>
                  {{ actionTooltipGetLabelHandler(updatePrivilege, `EDIT ${getEditTooltipValue}`) }}
                </span>
              </v-tooltip>
            </v-btn>
            <v-btn
              v-if="showDownloadIcon"
              class="justify-center"
              icon
              @click="downloadFile(item)"
            >
              <v-tooltip left>
                <template v-slot:activator="{ on, attrs }">
                  <v-icon
                    color="black"
                    v-bind="attrs"
                    v-on="on"
                  >
                    mdi-tray-arrow-down
                  </v-icon>
                </template>
                <span>DOWNLOAD</span>
              </v-tooltip>
            </v-btn>
          </div>
        </template>
        <template
          v-for="column in slotColumns"
          #[`item.${column}`]="{ item, index, value }"
        >
          <slot
            :name="`custom${capitalize(column)}Column`"
            :item="item"
            :index="index"
            :expanded="expanded"
            :row-name="column"
            :value="value"
          />
        </template>
        <template
          v-for="header in slotHeaders"
          #[`header.${header}`]
        >
          <slot
            :name="`custom${capitalize(header)}Header`"
            :row-name="header"
          />
        </template>
        <template #[`expanded-item`]="{ headers: expandedHeaders, item }">
          <slot
            name="expanded-item"
            :headers="expandedHeaders"
            :item="item"
          />
        </template>
      </v-data-table>
      <v-container
        class="d-flex"
      >
        <p class="my-5 mr-3">
          Rows per page:
        </p>
        <v-select
          v-model="$data.options.itemsPerPage"
          style="max-width: 50px;"
          :items="numberOfItems"
          @change="onUpdatePage()"
        />

        <v-spacer />

        <v-pagination
          v-model="options.page"
          :length="pageLength"
          :total-visible="paginationItems"
        />
      </v-container>
    </v-card>
  </v-container>
</template>

<script>
import CrudTableTopButtons from './CrudTableTopButtons.vue'
import crud from '../../rest/crud'
import store from './store'
import { capitalize, camelCaseToWords } from '../../utils/helpers'
import { mapFields } from 'vuex-map-fields'
import fileInputMixin from '@/mixins/fileInputMixin'
import { privilegeMixin } from 'session-plugin'

export default {
  name: 'CustomCrudTable',
  components: {
    CrudTableTopButtons
  },
  mixins: [fileInputMixin, privilegeMixin],
  props: {
    headers: {
      type: Array,
      default: () => []
    },
    model: {
      type: String,
      default: undefined
    },
    mappedEditable: {
      type: Boolean,
      default: false
    },
    canArchive: {
      type: Boolean,
      default: false
    },
    slotColumns: {
      type: Array,
      default: () => []
    },
    slotHeaders: {
      type: Array,
      default: () => []
    },
    shouldReloadTable: {
      type: Boolean,
      default: false
    },
    rightButtons: {
      type: Array,
      default: () => []
    },
    sortDefault: {
      type: String,
      default: null
    },
    storeName: {
      type: String,
      default: null
    },
    deleteModel: {
      type: String,
      default: undefined
    },
    showTopButtons: {
      type: Boolean,
      default: true
    },
    showSelect: {
      type: Boolean,
      default: true
    },
    showLeftButtons: {
      type: Boolean,
      default: true
    },
    showHeader: {
      type: Boolean,
      default: true
    },
    showFilter: {
      type: Boolean,
      default: false
    },
    showFinanceFilter: {
      type: Boolean,
      default: false
    },
    showEditIcon: {
      type: Boolean,
      default: true
    },
    showDeleteIcon: {
      type: Boolean,
      default: true
    },
    showDownloadIcon: {
      type: Boolean,
      default: false
    },
    showToggleIcon: {
      type: Boolean,
      default: true
    },
    allTableItems: {
      type: Array,
      default: undefined
    },
    deleteMessageName: {
      type: String,
      default: undefined
    },
    editTooltip: {
      type: String,
      default: undefined
    },
    dataview: {
      type: String,
      default: undefined
    },
    advancedQuery: {
      type: Object,
      default: () => {}
    },
    isCustomDeletion: {
      type: Boolean,
      default: false
    },
    customDeleteFunction: {
      type: Function,
      default: undefined
    },
    customDownloadFunction: {
      type: Function,
      default: undefined
    },
    groupBy: {
      type: String,
      default: null
    },
    tableHeight: {
      type: String,
      default: undefined
    },
    filterYearItems: {
      type: Array,
      default: () => []
    },
    isFilterAdvancedQueries: {
      type: Boolean,
      default: false
    },
    topButtonsColsValues: {
      type: Object,
      default: () => {}
    },
    sortDescending: {
      type: Boolean,
      default: false
    },
    deletePrivilege: {
      type: String,
      default: ''
    },
    updatePrivilege: {
      type: String,
      default: ''
    }
  },
  data: () => ({
    tableItems: [],
    otherData: [],
    searchWord: '',
    numberOfItems: [5, 10, 15, 20, 30, 40, 50],
    isArchiveView: false,
    appConfigId: null,
    total: 0,
    options: {
      page: 1,
      itemsPerPage: 10
    },
    pageLength: 1,
    loading: false,
    showProjectModal: false,
    selectedRow: [],
    expanded: [],
    filterBy: {}
  }),
  computed: {
    ...mapFields('page', [
      'currentPage',
      'currentItemsPerPage'
    ]),
    startAt () {
      return (this.options.page - 1) * this.options.itemsPerPage
    },
    items () {
      return this.allTableItems || this.tableItems
    },
    getEditTooltipValue () {
      if (this.editTooltip) {
        return this.editTooltip
      }

      return (this.storeName && this.storeName.toUpperCase()) || this.model.toUpperCase()
    },
    fixedHeader () {
      return {
        tableHeight: this.$data.options.itemsPerPage > 10 ? this.tableHeight : undefined,
        state: this.tableHeight && true
      }
    },
    paginationItems () {
      return this.$vuetify.breakpoint.name === 'xl' ? 5 : 4
    }
  },
  watch: {
    dataview () {
      this.setReloadTable(true)
    },
    '$route.path' (newVal) {
      if (newVal) {
        this.searchWord = ''
        this.filterBy = {}
        this.isArchiveView = false
      }
    },
    model (newVal) {
      if (newVal) {
        this.isArchiveView = false
      }
    },
    async shouldReloadTable (newVal) {
      if (newVal) {
        this.loading = true
        this.options.page = 1
        await this.onUpdatePage()
        this.selectedRow = []
        this.setReloadTable(false)
      }
    },
    async 'options.page' () {
      await this.onUpdatePage()
      this.updateCurrentPage()
    },
    allTableItems (newVal) {
      if (newVal) {
        this.loading = true
        this.tableItems = this.allTableItems.map(val => ({ ...val }))
        this.total = this.allTableItems.length
        this.pageLength = Math.ceil(this.total / this.options.itemsPerPage)
        this.loading = false
      }
    }
  },
  beforeCreate () {
    if (!this.$store.hasModule('page')) {
      this.$store.registerModule('page', store)
    }
  },
  created () {
    if (this.model === 'project' && this.dataview === 'table') {
      this.setCurrentPage()
    }
  },
  methods: {
    actionShowLabelHandler (privilege, defaultCondition) {
      return privilege ? this.showLabel(privilege) : defaultCondition
    },
    actionTooltipGetLabelHandler (privilege, defaultValue) {
      return privilege
        ? this.getLabel(privilege, defaultValue)
        : defaultValue
    },
    capitalize,
    setReloadTable (value) {
      const storeName = this.storeName || this.model
      this.$store.commit({
        type: `${storeName}/set`,
        shouldReloadTable: value
      })
    },
    onToggleArchive (isArchiveView) {
      this.isArchiveView = isArchiveView
      this.$emit('change-view', isArchiveView)
      this.searchWord = ''
      this.filterBy = {}
      this.options.page = 1
      this.$store.commit({
        type: 'page/set',
        shouldResetFilterFields: true,
        shouldResetSearchField: true
      })
    },
    downloadFile (item) {
      if (this.customDownloadFunction) {
        this.customDownloadFunction(item)
        return
      }
      this.$_download(`attachment/${this.model}/${item.taskId || item.documentId}`, [item])
    },
    onRowSelect ($event, item) {
      item.isSelected = !item.isSelected
      const found = this.selectedRow.find(({ _id }) => item._id === _id)

      if ($event && !found) {
        this.selectedRow = [...this.selectedRow, item]
      } else {
        this.selectedRow = this.selectedRow.filter(({ _id }) => _id !== item._id)
      }
    },
    onSearch (e) {
      this.searchWord = e && e.target.value
      if (this.searchWord && this.model === 'appConfiguration') {
        this.tableItems = this.tableItems.filter(item => item.name.includes(this.searchWord))
        return
      }
      this.options.page = 1

      this.onUpdatePage()
    },
    onFilter ($event) {
      this.filterBy = $event
      this.options.page = 1

      this.onUpdatePage()
    },
    async onEdit (item) {
      this.$emit('edit', item)
    },
    removeDeletedItem (ids) {
      if (this.allTableItems) {
        this.tableItems = this.tableItems.filter(({ _id }) => !ids.includes(_id))
        this.setTotalAndPageLength()
      }
    },
    setTotalAndPageLength () {
      this.total = this.tableItems.length
      this.pageLength = Math.ceil(this.total / this.options.itemsPerPage)
      this.options.page = 0
    },
    async deleteRoles (role) {
      let success = true
      let error = ''
      const roles = role ? [role] : this.selectedRow.map(item => item._configType)
      const resp = await crud('config/roleaccess').operateMultiple('delete', 'roles', roles)

      if (!resp.ok) {
        success = false
        error = `${(await resp.json()).error}`
      }

      if (success) {
        if (this.allTableItems) {
          this.tableItems = this.tableItems.filter(({ _configType }) => !roles.includes(_configType))
          this.setTotalAndPageLength()
        }
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: success,
        message: success ? `Your ${this.storeName || this.model} was successfully archived.` : error,
        show: true,
        callback: () => this.onUpdatePage()
      })
    },
    async deleteSelectedRow (id) {
      const ids = id ? [id] : this.selectedRow.map(item => item._id)
      const model = this.deleteModel || this.model
      const data = await crud(model).deleteMultiple(ids)
      const json = await data.json()
      const deleteMessageName = this.deleteMessageName || (this.storeName || this.model)

      if (data.ok) {
        this.removeDeletedItem(ids)
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: data.ok,
        message: data.ok ? `Your ${camelCaseToWords(deleteMessageName)} was successfully ${this.canArchive ? 'archived' : 'deleted'}.` : json.error,
        show: true
      })

      if (data.ok) {
        await this.onUpdatePage()
        this.$emit('deleted', id)
      }
    },
    async onDelete (id) {
      const deleteMessageName = this.deleteMessageName || `${(this.storeName || this.model)}/s`

      const selectedIds = id && [this.tableItems.find(item => item._id === id)]

      if (this.isCustomDeletion) {
        this.$emit('custom-delete-function', selectedIds || this.selectedRow)
        return
      }

      if (!id && this.selectedRow.length === 0) {
        this.$store.commit({
          type: 'customDialog/SET_STATE',
          isSuccess: false,
          message: `Please select ${deleteMessageName} to ${this.canArchive ? 'archive' : 'delete'}.`,
          show: true
        })
        return
      }

      const deleteCallBack = () => {
        if (this.model === 'config/roleaccess') {
          this.deleteRoles(id)
          return null
        }
        if (this.model === 'appConfiguration') {
          this.deleteDeactivationReasons(id)
          return null
        }
        this.deleteSelectedRow(id)
      }

      this.$store.commit({
        type: 'confirmationDialog/SET_STATE',
        title: `Are you sure you want to ${this.canArchive ? `archive selected ${deleteMessageName}` : 'delete'}?`,
        message: this.canArchive ? '' : 'This process cannot be undone.',
        callback: deleteCallBack,
        show: true
      })
    },
    async deleteDeactivationReasons (id) {
      const newArray = this.otherData
        .filter(({ name, _id }) => id ? _id !== id : !this.selectedRow.some(rowItem => rowItem.name === name))
        .map(({ name }) => name)

      const body = {
        deactivationReasons: newArray
      }
      const resp = await crud('appConfiguration').update(this.appConfigId, body)
      const data = await resp.json()

      if (resp.ok) {
        if (this.allTableItems) {
          this.tableItems = this.tableItems.filter(({ name }) => !body.includes(name))
          this.setTotalAndPageLength()
        }
      }

      this.$store.commit({
        type: 'customDialog/SET_STATE',
        isSuccess: resp.ok,
        message: resp.ok ? 'Your deactivation reason/s was successfully deleted.' : data.error,
        show: true,
        callback: () => this.onUpdatePage()
      })
    },
    getExtQueries (sortBy, sortDesc) {
      const sortByQuery = `&sortBy=${sortBy[0] || this.sortDefault}${sortDesc[0] ? '&asc=-1&' : ''}`
      let queries = this.sortDefault || (sortBy && sortBy[0]) ? sortByQuery : ''

      if (!this.isFilterAdvancedQueries) {
        for (const property in this.filterBy) {
          if (this.filterBy[`${property}`]) {
            queries += `${property}=${this.filterBy[`${property}`]}&`
          }
        }
      }

      return queries
    },
    getAdvancedQueries () {
      if (this.isFilterAdvancedQueries) {
        const filterBy = {}

        for (const property in this.filterBy) {
          if (this.filterBy[`${property}`]) {
            filterBy[`${property}`] = this.filterBy[`${property}`]
          }
        }

        return filterBy
      }

      return this.advancedQuery
    },
    async onUpdatePage () {
      if (!this.allTableItems) {
        this.loading = true
        this.tableItems = []
        this.selectedRow = []
        const { itemsPerPage, sortBy, sortDesc } = this.options
        const extQuery = this.getExtQueries(sortBy, sortDesc)
        const advancedQuery = this.getAdvancedQueries()
        const data = await crud(this.model).list(this.model === 'appConfiguration' ? {} : {
          asc: 1,
          start: this.startAt,
          count: itemsPerPage,
          dataview: this.dataview,
          search: this.searchWord,
          advancedQuery,
          extQuery
        })

        this.tableItems = data.entries.map(item => {
          return { ...item, isSelectable: true }
        })

        if (this.model === 'appConfiguration') {
          this.otherData = data.entries[0].deactivationReasons
            .sort()
            .map(item => {
              return { name: item, isSelectable: true, _id: Math.random().toString() }
            })

          if (this.options.sortDesc[0]) this.otherData = this.otherData.reverse()
          this.tableItems = this.otherData
            .slice((this.options.page * this.options.itemsPerPage) - this.options.itemsPerPage, this.options.page * this.options.itemsPerPage)
          this.appConfigId = data.entries[0]._id
        }

        this.total = (data.entries.length && (data.entries[0].deactivationReasons && data.entries[0].deactivationReasons.length)) || data.total || (data.totalCount || 0)
        this.pageLength = Math.ceil(this.total / this.options.itemsPerPage)
        this.loading = false
      }
    },
    onRightButtonClick ($event) {
      this.$emit($event.emitName, this.selectedRow)
    },
    onSelectAll ({ items, value }, props) {
      this.selectedRow = value ? items : []
    },
    onViewRow ($event) {
      this.$emit('view', $event)
    },
    setCurrentPage () {
      this.options = {
        page: this.currentPage,
        itemsPerPage: this.currentItemsPerPage
      }
    },
    updateCurrentPage () {
      this.$store.dispatch('page/set', {
        currentPage: this.options.page,
        currentItemsPerPage: this.options.itemsPerPage
      })
    },
    isMapped (item) {
      return !!item.userCount || (item.hasRelatedData && !this.mappedEditable)
    }
  }
}
</script>

<style scoped>
  .card-table {
    border: 1px solid #D0D0D0;
  }
</style>

<!--
- File name: OverdueProjects.vue
-
- Program description:
- This component displays a searchable table
- of projects and tasks that are overdue
-->

<template>
  <v-container>
    <v-card elevation="0">
      <v-container class="pa-8">
        <v-row>
          <v-col class="pr-lg-0">
            <p class="text-h6 font-weight-bold">
              Overdue Projects and Tasks
            </p>
          </v-col>
          <v-col
            cols="lg-4 xl-6"
            class="pl-lg-0"
          >
            <v-text-field
              v-model.trim="searchWord"
              dense
              hide-details
              label="Search..."
              clearable
              prepend-inner-icon="mdi-magnify"
              :loading="loading"
              outlined
              @input="onSearchInput()"
              @keyup.enter="onSearchEnter()"
              @click:clear="onSearchClear()"
            />
          </v-col>
        </v-row>
      </v-container>
      <hr>
      <v-container class="px-10 py-0">
        <h1>
          {{ overdueData.total }}
        </h1>
        <p
          class="mb-0"
          :style="{ color: '#919EAB' }"
        >
          TOTAL OVERDUE PROJECTS AND TASKS
        </p>
      </v-container>
      <v-container class="px-10">
        <CustomCrudTable
          class="custom-table"
          :show-top-buttons="false"
          :headers="headers"
          model="dashboard/overdue"
          store-name="dashboard"
          :all-table-items="overdueData.items"
          :should-reload-table="shouldReloadTable"
          :show-select="false"
          :custom-search-word="searchWord"
          :slot-columns="slotColumns"
          table-height="528px"
        >
          <template #customTitleColumn="{ item, value }">
            <td>
              <p
                class="custom-table__title mb-0"
                @click="onViewOverdue(item)"
              >
                {{ value }}
              </p>
            </td>
          </template>
          <template #customModelColumn="{ value }">
            <td>
              <p class="mb-0 grey--text text-uppercase">
                {{ value }}
              </p>
            </td>
          </template>
        </CustomCrudTable>
      </v-container>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from 'vuex'

import CustomCrudTable from '../../../components/maroon-vue-components/CustomCrudTable.vue'

export default {
  name: 'OverdueProjects',
  components: {
    CustomCrudTable
  },
  data: () => ({
    searchWord: '',
    headers: [
      {
        sortable: false,
        text: 'OVERDUE ITEMS',
        value: 'title',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: false,
        text: '',
        value: 'model',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      },
      {
        sortable: true,
        text: 'CREATED DATE',
        value: 'dateCreated',
        class: 'text-uppercase text-body-1 font-weight-bold black--text'
      }
    ],
    slotColumns: [
      'title',
      'model'
    ],
    total: 0,
    loading: false
  }),
  computed: {
    ...mapGetters('dashboard', {
      shouldReloadTable: 'getShouldReloadOverdueTable',
      overdueData: 'getOverdueData'
    })
  },
  watch: {},
  methods: {
    /**
     * Will return projectId based on the item type.
     * Item type:
     *  - project
     *  - project task
     */
    listId (item) {
      const container = {
        project: item._id,
        task: item.project
      }
      return container[`${item.model}`]
    },
    /**
     *
     */
    onViewOverdue (item) {
      this.$router.push({
        name: 'ProjectDetailsView',
        params: {
          operation: 'view',
          id: this.listId(item)
        }
      })
    },
    async onSearchClear () {
      this.searchWord = ''
      await this.onSearchEnter()
    },
    async onSearchEnter () {
      this.loading = true
      this.$store.commit({
        type: 'dashboard/set',
        shouldReloadOverdueTable: true
      })

      await this.$store.dispatch({
        type: 'dashboard/getList',
        model: 'dashboard/overdue',
        searchWord: this.searchWord
      })

      this.loading = false
    },
    onSearchInput () {
      if (!this.searchWord) {
        this.onSearchClear()
      }
    }
  }
}
</script>

<style scoped>
  .v-text-field {
    max-width: 200px;
  }

  hr {
    border: 1px solid #EEEEEE;
  }

  .custom-table>>>.card-table {
    border-left: 0;
    border-right: 0;
    border-bottom: 0;
  }

  .custom-table__title:hover {
    cursor: pointer;
    text-decoration: underline;
    color: rgb(98, 98, 175);
  }
</style>

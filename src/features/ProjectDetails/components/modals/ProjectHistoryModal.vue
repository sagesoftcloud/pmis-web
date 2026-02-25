<!--
- File name: ProjectHistoryModal.vue
-
- Program description:
- Modal for displaying the
- activity logs of a project
-->

<template>
  <v-dialog
    v-model="showHistoryDialog"
    persistent
    width="75%"
  >
    <v-card
      elevation="0"
    >
      <v-toolbar
        dense
        flat
      >
        <v-spacer />
        <v-btn
          icon
          @click="onCloseDialog"
        >
          <v-icon>
            mdi-close
          </v-icon>
        </v-btn>
      </v-toolbar>
      <v-container class="px-10 pb-5">
        <v-row>
          <v-col
            class="py-0"
          >
            <v-card-title class="px-0 pt-0 text-h5 font-weight-bold">
              {{ cardTitle }}
            </v-card-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            class="py-0 mb-10"
          >
            <CustomCrudTable
              :headers="headers"
              sort-descending
              sort-default="id"
              :model="model"
              store-name="history"
              :can-archive="false"
              :should-reload-table="shouldReloadTable"
              :show-edit-icon="false"
              :show-select="false"
              :slot-columns="slotColumns"
              :show-left-buttons="false"
              :show-delete-icon="false"
              :show-download-icon="false"
              :is-custom-deletion="false"
            >
              <template #customDateCreatedColumn="{ item }">
                <p class="mb-0">
                  {{ formatDate(item.dateCreated) }}
                </p>
              </template>
              <template #customActivitiesColumn="{ item }">
                <v-tooltip
                  right
                  :disabled="item.activities.length < 39"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <div
                      v-bind="attrs"
                      v-on="on"
                    >
                      {{ stringEllipsis(item.activities, 36) }}
                    </div>
                  </template>
                  <span>
                    <div class="tooltip-box">
                      {{ item.activities }}
                    </div>
                  </span>
                </v-tooltip>
              </template>
              <template #customPreviousColumn="{ item }">
                <v-tooltip
                  right
                  :disabled="item.previous && item.previous.length < 39"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <div
                      v-bind="attrs"
                      v-on="on"
                    >
                      {{ stringEllipsis(item.previous || '', 36) }}
                    </div>
                  </template>
                  <span>
                    <div class="tooltip-box">
                      {{ item.previous }}
                    </div>
                  </span>
                </v-tooltip>
              </template>
              <template #customUpdatedColumn="{ item }">
                <v-tooltip
                  right
                  :disabled="item.updated && item.updated.length < 39"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <div
                      v-bind="attrs"
                      v-on="on"
                    >
                      {{ stringEllipsis(item.updated || '', 36) }}
                    </div>
                  </template>
                  <span>
                    <div class="tooltip-box">
                      {{ item.updated }}
                    </div>
                  </span>
                </v-tooltip>
              </template>
            </CustomCrudTable>
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import moment from 'moment-timezone'
import CustomCrudTable from '../../../../components/maroon-vue-components/CustomCrudTable.vue'
import fileInputMixin from '@/mixins/fileInputMixin'
import { stringEllipsis } from '@/utils/helpers'

export default {
  name: 'ProjectHistoryModal',
  components: {
    CustomCrudTable
  },
  mixins: [
    fileInputMixin
  ],
  data: () => ({
    loading: false,
    archiveView: false,
    isDownloading: false,
    downloadingId: null,
    cardTitle: 'Project History',
    slotColumns: [
      'dateCreated',
      'activities',
      'previous',
      'updated'
    ]
  }),
  computed: {
    ...mapFields('history', {
      showHistoryDialog: 'showHistoryDialog',
      shouldReloadTable: 'shouldReloadTable'
    }),
    id () {
      return this.$route.params.id
    },
    headers () {
      const items = [
        {
          sortable: false,
          text: 'User Name',
          value: 'userFullName',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Date',
          value: 'dateCreated',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Activities',
          value: 'activities',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Previous Value',
          value: 'previous',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        },
        {
          sortable: false,
          text: 'Updated Value',
          value: 'updated',
          class: 'text-uppercase text-body-1 font-weight-bold black--text px-3'
        }
      ]

      return items
    },
    model () {
      return `history/project/${this.id}`
    }
  },
  watch: {
    showHistoryDialog (newVal) {
      if (newVal) {
        this.shouldReloadTable = true
      }
    }
  },
  methods: {
    stringEllipsis,
    formatDate (date) {
      return this.operation === 'tagged' && this.archiveView ? moment(date).tz('Asia/Manila').format('YYYY-MM-DD') : date
    },
    onCloseDialog () {
      this.showHistoryDialog = false
      this.shouldReloadTable = false
    }
  }
}
</script>

<style scoped>
  .tooltip-box {
    min-width: 100px;
    max-width: 300px;
    word-wrap: break-word;
  }
</style>

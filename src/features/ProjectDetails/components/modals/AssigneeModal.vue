<!--
- File name: AssigneeModal.vue
-
- Program description:
- Modal used for displaying a list
- of users as assignees in a task
-->

<template>
  <v-dialog
    v-model="showAssigneeModal"
    persistent
    width="400"
  >
    <v-card
      class="pa-2 pl-3 pb-8"
    >
      <v-container>
        <v-row
          justify="end"
        >
          <v-col
            class="pa-0"
            cols="1"
          >
            <v-btn
              elevation="0"
              fab
              height="24"
              width="24"
              @click="onClose()"
            >
              <v-icon>
                mdi-close
              </v-icon>
            </v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col class="py-0">
            <v-card-title class="pa-0">
              ASSIGNEE
            </v-card-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <p class="mb-0 font-weight-medium">
              {{ assignedTo.length }} members
            </p>
          </v-col>
        </v-row>
        <v-row
          v-for="to of assignedTo"
          :key="to._id"
        >
          <v-col>
            <v-container class="d-flex pa-0">
              <Avatar
                :url="$_getImageDetails(to, 'picture')"
                :place-holder="$_getPlaceholder(to)"
              />
              <v-container py-0>
                <p class="mb-0">
                  {{ to.name }}
                </p>
                <p class="mb-0 text-body-2">
                  {{ to.email }}
                </p>
              </v-container>
            </v-container>
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import projectMixin from '../../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'
import Avatar from '../../../../components/etc/Avatar.vue'

export default {
  name: 'AssigneeModal',
  components: {
    Avatar
  },
  mixins: [
    projectMixin,
    fileInputMixin
  ],
  props: {
    assignedTo: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    ...mapFields('project', {
      showAssigneeModal: 'showAssigneeModal'
    })
  },
  methods: {
    onClose () {
      this.$store.commit({
        type: 'project/set',
        showAssigneeModal: false
      })
    }
  }
}
</script>

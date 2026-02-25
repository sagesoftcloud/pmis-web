<!--
- File name: OverdueNotification.vue
- Program description:
- this modal displays a list of overdue
- projects when the user logs to their account
-
- Includes:
- OverdueList
-->

<template>
  <v-row justify="center">
    <v-dialog
      v-model="showDialog"
      persistent
      width="500px"
      content-class="rounded-dialog"
    >
      <v-card
        min-height="200px"
        class="py-5 px-8"
      >
        <v-toolbar
          color="transparent"
          dense
          flat
          class="mt-n4"
        >
          <v-spacer />
          <v-btn
            :disabled="remindMe"
            class="mr-n11"
            icon
            @click="showDialog = false"
          >
            <v-icon>
              mdi-close
            </v-icon>
          </v-btn>
        </v-toolbar>

        <v-row class="mt-n10 mb-5">
          <v-col class="modal-title font-weight-bold">
            <v-icon
              large
              color="#509AF8"
            >
              mdi-information
            </v-icon>
            {{ titleHandler }}
          </v-col>
        </v-row>
        <div :class="scrollController">
          <v-row class="d-flex flex-column">
            <v-col
              v-if="projects.length > 0"
              class="mt-3"
            >
              <OverdueList
                :items="projects"
                list-type="project"
              />
            </v-col>
            <v-col
              v-if="tasks.length > 0"
              class="mt-3"
            >
              <OverdueList
                :items="tasks"
                list-type="task"
              />
            </v-col>
          </v-row>
        </div>
        <v-spacer />
        <v-row
          class="py-0 align-self-end"
        >
          <v-col cols="8">
            <v-checkbox
              v-model="remindMe"
              label="Do not show, remind me later."
              class="black--text"
            />
          </v-col>
          <v-col class="text-right my-auto">
            <v-btn
              outlined
              color="#509AF8"
              :disabled="!remindMe"
              @click="closeHandler"
            >
              Okay
            </v-btn>
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import users from '../../../utils/webapi/users'
import Cookies from 'js-cookie'
import { mapGetters } from 'vuex'
import OverdueList from './OverdueList.vue'

export default {
  name: 'OverdueNotification',
  components: { OverdueList },
  data: () => ({
    loading: false,
    showDialog: false,
    projects: [],
    tasks: [],
    remindMe: false
  }),
  computed: {
    ...mapGetters('customDialog', {
      previousDialogExist: 'getShow'
    }),
    hasOverdue () {
      return this.projects.length > 0 || this.tasks.length > 0
    },
    titleHandler () {
      const hasProjectAndTask = this.projects.length && this.tasks.length
      const hasProjects = this.projects.length > 1
      const hasTasks = this.tasks.length > 1

      const title = `You Have An Overdue ${this.projects.length
      ? `Project${hasProjects ? 's' : ''}`
      : ''}${hasProjectAndTask ? ' and ' : ''}${this.tasks.length
      ? `Task${hasTasks ? 's' : ''}`
      : ''}.`
      return title
    },
    scrollController () {
      const showScroll = (this.projects.length + this.tasks.length) > 10 ? 'scroll' : ''
      return showScroll
    }
  },
  watch: {
    previousDialogExist (value) {
      if (!value) {
        this.overdueDialogController()
      }
    }
  },
  async created () {
    await this.checkOverdue()
  },
  methods: {
    async closeHandler () {
      if (this.remindMe) {
        const resp = await users.overdueReminderUpdate({
          overdueNotification: 'tomorrow'
        })
        const callback = () => {
          this.showDialog = false
        }
        this.$store.dispatch({
          type: 'customDialog/showDialog',
          isSuccess: resp.ok,
          message: resp.ok ? 'Reminder will be set for tomorrow.' : (await resp.json()).error,
          callback: resp.ok ? callback : () => {}
        })
      } else {
        this.showDialog = false
      }
    },
    async checkOverdue () {
      const resp = await users.overdueNotification()
      if (resp.ok) {
        const data = await resp.json()
        const { projects, tasks } = data
        this.projects = projects
        this.tasks = tasks
      }
    },
    overdueDialogController () {
      const cookieName = 'hideOverdue'
      const overdueCookie = Cookies.get(cookieName)
      if (!overdueCookie) {
      // Set a cookie so the modal doesn't come up again
        Cookies.set(cookieName, true)
        // Show modal
        this.showDialog = this.hasOverdue
      }
    }
  }
}
</script>

<style scoped>
.black--text /deep/ label {
    color: black;
}
.scroll {
  max-height: 60vh;
  overflow-y: scroll;
  overflow-x: hidden
}
.modal-title {
  font-size: 20px;
}
</style>

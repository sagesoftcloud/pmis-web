<!--
- File name: DocumentList.vue
-
- Program description:
- This component displays a
- list of uploaded documents that you can
- download or delete
-->

<template>
  <v-container
    class="overflow-y-auto"
    :style="`border: 2px solid ${disabled ? 'lightgray' : 'lightblue'}; background: #fff; border-radius: 5px; height: ${height}px;`"
  >
    <div v-if="documents.length">
      <div
        v-for="(item,i) in documents"
        :key="i"
      >
        <v-container
          class="ma-1 d-flex flex-row align-center justify-space-between"
          :style="`border: 1px solid ${item.isInvalid ? 'red' : 'gray'}; border-radius: 10px`"
        >
          <div class="ma-0 mr-5">
            <p :class="`ma-0 text-caption ${item.isInvalid && 'red--text'}`">
              {{ fileNameEllipsis(item.name || item.originalname, 30) }}
            </p>
            <p
              v-if="item.isLoading"
              class="ma-0 text-caption"
            >
              Loading...
            </p>
            <p :class="`ma-0 text-caption ${item.isInvalid && 'red--text'}`">
              {{ bytesConverter(item.size) }}
            </p>
          </div>

          <div
            class="d-flex flex-column mr-0"
          >
            <v-btn
              v-for="(button, idx) in extraButtons"
              :key="idx"
              class="mb-1"
              color="#ccc"
              depressed
              :disabled="checkIfDisabled(button, item) || checkIfLoading(button, item)"
              fab
              x-small
              @click="onButtonClick(item, button.method)"
            >
              <v-progress-circular
                v-if="checkIfLoading(button, item)"
                indeterminate
                color="#777"
              />
              <v-icon
                v-else
                style="color: #777"
              >
                {{ button.icon }}
              </v-icon>
            </v-btn>
            <v-btn
              :color="`${item.isInvalid ? 'red' :'#ccc'}`"
              depressed
              fab
              :disabled="disabled"
              x-small
              @click="onButtonClick(item, itemButton.method)"
            >
              <v-icon
                :style="`color: ${item.isInvalid ? 'white' :' #777'}`"
              >
                {{ item.isInvalid ? 'mdi-close-thick' : itemButton.icon }}
              </v-icon>
            </v-btn>
          </div>
        </v-container>
        <p
          v-if="item.isInvalid"
          :class="`mx-2 text-caption ${item.isInvalid && 'red--text'}`"
        >
          {{ item.errorMessage }}, please delete and upload another file.
        </p>
        <div
          v-else
        >
          <p class="mx-2 my-0 text-caption font-italic secondary--text">
            Uploaded by: {{ item.fullName || fullName || '' }}
          </p>
          <p
            v-if="isSavedFile(item)"
            class="mx-2 my-0 text-caption font-italic secondary--text"
          >
            {{ formatDate(item.uploadDate) }}
          </p>
        </div>
      </div>
    </div>
  </v-container>
</template>

<script>
import { mapFields } from 'vuex-map-fields'
import moment from 'moment-timezone'
import { bytesConverter, fileNameEllipsis } from '@/utils/helpers'

export default {
  name: 'DocumentsList',
  props: {
    documents: {
      type: Array,
      default: () => ([])
    },
    height: {
      type: Number,
      default: 250
    },
    disabled: {
      type: Boolean,
      default: false
    },
    canDownload: {
      type: Boolean,
      default: false
    },
    extraButtons: {
      type: Array,
      default: () => ([])
    },
    itemButton: {
      type: Object,
      default: () => ({
        icon: 'mdi-trash-can',
        method: 'archive'
      })
    }
  },
  data: () => ({
    downloadButton: {
      icon: 'mdi-file-download-outline',
      method: 'download'
    }
  }),
  computed: {
    ...mapFields('profile', { fullName: 'info.fullName' })
  },
  methods: {
    bytesConverter,
    fileNameEllipsis,
    onButtonClick (item, method) {
      this.$emit(method, item)
    },
    checkIfDisabled (button, item) {
      if (!button.disabled || typeof button.disabled === 'boolean') {
        return button.disabled
      }

      return button.disabled(item)
    },
    checkIfLoading (button, item) {
      if (!button.loading || typeof button.loading === 'boolean') {
        return button.loading
      }

      return button.loading(item)
    },
    isSavedFile (item) {
      return !item.name
    },
    formatDate (date) {
      if (date && date.includes('Z')) {
        return moment(date).tz('Asia/Manila').format('YYYY-MM-DD HH:mm:ss')
      }
      return date || ''
    }
  }
}
</script>

<style>

</style>

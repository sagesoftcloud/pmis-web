<template>
  <div class="text-center">
    <v-dialog
      :key="componentIndex"
      v-model="isDocViewOpen"
      scrollable
      persistent
      fullscreen
    >
      <v-card>
        <v-card-actions>
          <v-btn
            color="primary"
            :disabled="page <= 1"
            @click="handlePageButton('prev')"
          >
            <v-icon
              dark
            >
              mdi-arrow-left-bold
            </v-icon>
          </v-btn>
          <v-text-field
            v-model="enteredPage"
            dense
            type="string"
            class="mb-n6 mx-3"
            style="maxWidth: 50px;"
            outlined
            @keydown.enter="onPageInput"
            @keydown="onKeyDown"
          />
          <span class="mr-3">
            {{ pageCount !== null ? `/ ${pageCount}` : '1' }}
          </span>
          <v-btn
            color="primary"
            :disabled="page >= pageCount"
            @click="handlePageButton('next')"
          >
            <v-icon
              dark
            >
              mdi-arrow-right-bold
            </v-icon>
          </v-btn>
          <v-spacer />
          <v-btn
            color="error"
            @click="onClose"
          >
            <v-icon
              dark
            >
              mdi-close-thick
            </v-icon>
          </v-btn>
        </v-card-actions>

        <v-card-text
          class="d-flex justify-center pt-1"
          style="height: 500px;"
        >
          <vue-pdf-embed
            v-show="!loading"
            v-if="pdfUrl"
            ref="pdfRef"
            :source="pdfUrl"
            width="1028"
            :page="page"
            @rendered="handleDocumentRender()"
            @rendering-failed="handleRenderFailed()"
          />
        </v-card-text>
        <v-card-text
          v-if="loading"
          class="d-flex justify-center"
        >
          <v-row
            class="fill-height"
            align-content="center"
            justify="center"
          >
            <v-col cols="6">
              <v-progress-linear
                color="blue-grey"
                indeterminate
                rounded
                height="6"
              />
            </v-col>
            <v-col
              class="text-subtitle-1 text-center"
              cols="12"
            >
              Loading page...
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import VuePdfEmbed from 'vue-pdf-embed/dist/vue2-pdf-embed'

export default {
  name: 'DocumentViewModal',
  components: {
    VuePdfEmbed
  },
  props: {
    pdfUrl: {
      type: String,
      default: null
    },
    isDocViewOpen: {
      type: Boolean,
      default: false
    }
  },
  data: () => ({
    componentIndex: null,
    page: 1,
    enteredPage: 1,
    pageCount: 1,
    loading: true
  }),
  methods: {
    handlePageButton (action) {
      const actionContainer = {
        prev: () => this.page--,
        next: () => this.page++
      }
      if (!this.loading) {
        this.loading = true
        actionContainer[`${action}`]()
        this.enteredPage = this.page
      }
    },
    handleRenderFailed () {
      this.$refs.pdfRef.render()
    },
    handleDocumentRender () {
      this.loading = false
      this.pageCount = this.$refs.pdfRef.pageCount
    },
    onPageInput () {
      this.loading = true
      const currentValue = this.enteredPage
      const sanitizedValue = Number(currentValue.replace(/[^0-9]/g, ''))
      if (sanitizedValue < 1) {
        this.page = 1
        return
      }

      this.page = sanitizedValue > this.pageCount ? this.pageCount : sanitizedValue
      this.enteredPage = this.page
    },
    onKeyDown (event) {
      const charCode = (event.which) ? event.which : event.keyCode

      if (!((charCode > 95 && charCode < 106) ||
      (charCode > 47 && charCode < 58) ||
      charCode === 8)) {
        event.preventDefault()
        return false
      }
    },
    onClose () {
      this.page = 1
      this.enteredPage = 1
      this.pageCount = 1
      this.loading = true
      this.componentIndex = crypto.randomUUID()
      this.$emit('close')
    }
  }
}
</script>
<style scoped>
.vue-pdf-embed >>> div {
  margin-bottom: 8px;
  padding-bottom: 2px;
  box-shadow: 0 2px 8px 4px rgba(0, 0, 0, 0.1);
}
</style>

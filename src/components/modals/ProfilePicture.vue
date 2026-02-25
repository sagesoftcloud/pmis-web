<template>
  <v-dialog
    v-model="dialog"
    width="500"
    persistent
  >
    <v-card>
      <v-card-title class="text-h5 font-weight-bold justify-center">
        {{ isFilePicked ? 'Update Profile Picture' : 'Profile Photo' }}
      </v-card-title>

      <v-col
        v-if="!isFilePicked"
        class="d-flex justify-center my-5"
      >
        <v-avatar
          color="blue"
          size="220"
        >
          <v-img
            v-if="img"
            :src="img"
            :height="`${imgSize}%`"
          />
          <v-img
            v-else
            src="/img/default-profile.jpg"
          />
        </v-avatar>
        <v-file-input
          ref="importInput"
          type="file"
          accept="image/png, image/jpeg"
          style="display: none;"
          @change="onFilePicked($event)"
        />
      </v-col>

      <v-col
        v-else
        justify="center"
        align="center"
      >
        <v-avatar
          color="blue"
          size="300"
        >
          <v-img
            :src="preview"
            :height="`${zoom}%`"
          />
        </v-avatar>
        <v-card-text class="text-caption">
          File must not more than 5MB! and file type must be jpeg or png
        </v-card-text>
        <v-slider
          v-model="zoom"
          min="101"
          max="500"
        >
          <template v-slot:prepend>
            <v-icon
              @click="decrement"
            >
              mdi-minus
            </v-icon>
          </template>

          <template v-slot:append>
            <v-icon
              @click="increment"
            >
              mdi-plus
            </v-icon>
          </template>
        </v-slider>
      </v-col>

      <v-card-actions>
        <v-row v-if="!isFilePicked">
          <v-btn
            color="success"
            class="mx-1"
            outlined
            @click="onPickFile"
          >
            upload photo
          </v-btn>

          <v-btn
            color="error"
            outlined
            @click="onDelete"
          >
            delete
          </v-btn>
        </v-row>

        <v-spacer />
        <v-btn
          v-if="isFilePicked"
          color="success"
          dark
          @click="onSizeUpdated"
        >
          save
        </v-btn>
        <v-btn
          color="error"
          dark
          @click="onCancel"
        >
          {{ isFilePicked ? 'cancel': 'close' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { toBase64 } from '@/utils/helpers'

export default {
  name: 'ProfilePicture',
  props: {
    dialog: {
      type: Boolean,
      default: false
    },
    userId: {
      type: String,
      default: null
    },
    img: {
      type: String,
      default: null
    },
    imgSize: {
      type: Number,
      default: null
    }
  },
  data: () => ({
    zoom: 101,
    preview: '',
    file: null,
    isFilePicked: false
  }),
  methods: {
    increment () {
      this.zoom += 3
    },
    decrement () {
      this.zoom -= 3
    },
    onPickFile () {
      this.$refs.importInput.$el.querySelector('input[type=file]').click()
    },
    async onFilePicked (event) {
      this.preview = await toBase64(event)
      this.isFilePicked = true
      this.file = event
    },
    onSizeUpdated () {
      this.$emit('update', {
        file: this.file,
        zoom: this.zoom
      })
      this.resetData()
    },
    async onDelete () {
      this.$emit('delete')
      this.resetData()
    },
    onCancel () {
      this.resetData()
      this.$emit('close')
    },
    resetData () {
      this.isFilePicked = false
      this.file = null
      this.preview = ''
      this.zoom = 101
    }
  }
}
</script>

<style>

</style>

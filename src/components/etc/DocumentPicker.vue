<!--
- File name: DocumentPicker.vue
-
- Program description:
- This component contains document picker
- where you can drag and drop or pick
- documents you want to upload
-->

<template>
  <div
    @dragover.prevent
    @drop.prevent
  >
    <v-container
      class="d-flex align-center justify-center flex-column"
      :style="`border: 2px dashed ${disabled ? 'lightgray' : 'lightblue'}; background-color: ${disabled ? 'lightgray' : 'rgba(0,100,255,0.1)'}; border-radius: 5px; height: ${height}px;`"
      @drop="onFilePicked($event)"
    >
      <v-file-input
        ref="importInput"
        type="file"
        multiple
        :accept="accept"
        style="display: none;"
        @change="onFilePicked($event)"
      />
      <v-icon
        class="text-h3"
        :color="`${disabled ? 'gray' : 'blue'}`"
      >
        mdi-cloud-upload-outline
      </v-icon>
      <p class="font-weight-bold ma-0">
        Drag & drop files
      </p>
      <p class="font-weight-bold ma-0">
        or
      </p>
      <p
        :class="`font-weight-bold ma-0 ${!disabled && 'blue--text text-decoration-underline'}`"
        :style="`${!disabled && 'cursor: pointer;'}`"
        @click="onPickFile"
      >
        Browse
      </p>
      <p
        class="ma-0 text-caption text-center"
      >
        {{ hint }}
      </p>
    </v-container>
  </div>
</template>

<script>
export default {
  name: 'DocumentPicker',
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    height: {
      type: Number,
      default: 250
    },
    hint: {
      type: String,
      default: ''
    },
    accept: {
      type: String,
      default: '*'
    }
  },
  data: () => ({
    fileInputElement: null
  }),
  methods: {
    onPickFile () {
      if (!this.disabled) {
        this.fileInputElement = this.$refs.importInput.$el.querySelector('input[type=file]')
        this.fileInputElement.click()
      }
    },
    onFilePicked (event) {
      if (!this.disabled) {
        this.$emit('file-picked', event)
      }

      if (this.fileInputElement && this.fileInputElement.value) {
        this.fileInputElement.value = ''
      }
    }
  }
}
</script>

<style>

</style>

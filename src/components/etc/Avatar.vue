<!--
- File name: Avatar.vue
-
- Program description:
- This component displays the profile picture
- or a placeholder value if there is none
-->

<template>
  <v-avatar
    :class="avatarClass"
    :color="color"
    :size="size"
  >
    <v-img
      v-if="url && image"
      :src="image"
      :height="`${zoom}%`"
    />
    <span
      v-else
      :class="`white--text ${size > 100 && 'text-h3'}`"
    >{{ placeHolder }}</span>
  </v-avatar>
</template>

<script>
import crud from '../../rest/crud'
import { mapFields } from 'vuex-map-fields'
export default {
  name: 'Avatar',
  props: {
    color: {
      type: String,
      default: 'blue'
    },
    size: {
      type: Number,
      default: 30
    },
    // If the type is an object, it will require fieldName, fileName, _id
    url: {
      type: [Object, String],
      default: null
    },
    zoom: {
      type: Number,
      default: 100
    },
    imageDimension: {
      type: Number,
      default: 100
    },
    placeHolder: {
      type: String,
      default: ''
    },
    storeUrl: {
      type: Boolean,
      default: false
    },
    avatarClass: {
      type: String,
      default: ''
    }
  },
  data: () => ({
    image: ''
  }),
  computed: {
    ...mapFields('profile', {
      profilePictureUrl: 'info.profilePictureUrl'
    })
  },
  watch: {
    url: {
      immediate: true,
      handler (newVal) {
        if (newVal) {
          this.getImageUrl(newVal)
        }
      }
    }
  },
  methods: {
    getImageUrl (data) {
      if (typeof data === 'object' && !this.image) {
        const { fieldname, filename, _id } = data
        if (fieldname && filename) {
          const dimensionString = `${this.imageDimension}x${this.imageDimension}`
          new Promise(resolve => resolve(crud(`attachment/user/${_id}/${fieldname}/${filename}?dimensions=${dimensionString}&quality=100`).get()))
            .then(async (resp) => {
              const { file } = await resp.json()
              if (this.storeUrl) {
                this.profilePictureUrl = file
              }
              this.image = file
            })
        }
      }
    }
  }

}
</script>

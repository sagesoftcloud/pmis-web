<!--
- File name: Remarks.vue
-
- Program description:
- Component for displaying a
- list of remarks on a project
- or task
-->

<template>
  <v-container class="pa-0">
    <v-container
      v-for="(remark, remarkIndex) in remarks"
      :key="`${remark.name}-${remarkIndex}`"
      class="mb-5 pa-0"
    >
      <v-container
        class="d-flex pa-0 overflow-x-hidden"
      >
        <Avatar
          :url="$_getImageDetails(remark,'picture')"
          :place-holder="$_getPlaceholder(remark)"
        />
        <v-container
          class="py-0"
        >
          <p
            v-for="(val, index) in remarkText"
            :key="index"
            class="mb-0"
            :style="val.style"
          >
            {{ remark[`${val.value}`] }}
          </p>
        </v-container>
      </v-container>
    </v-container>
  </v-container>
</template>

<script>
import Avatar from '../../../components/etc/Avatar.vue'
import projectMixin from '../mixins'
import fileInputMixin from '@/mixins/fileInputMixin'

export default {
  name: 'Remarks',
  components: {
    Avatar
  },
  mixins: [
    projectMixin,
    fileInputMixin
  ],
  props: {
    remarks: {
      type: Array,
      default: () => []
    }
  },
  data: () => ({
    remarkText: [
      {
        value: 'name',
        style: { fontSize: '14px' }
      },
      {
        value: 'date',
        style: { fontSize: '10px' }
      },
      {
        value: 'message',
        style: { fontSize: '12px', marginTop: '10px' }
      }
    ]
  })
}
</script>

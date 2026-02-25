<!--
- File name: Alert.vue
-
- Program description:
- This component displays the alert dialog
- which includes the alert type and message
-->

<template>
  <v-alert
    border="left"
    colored-border
    style="border: 1px solid gray; border-radius: .5rem;"
    elevation="1"
    dismissible
    rounded
    class="rounded-lg pa-2"
    :type="type"
    :value="show"
    @input="$emit('update:show', false)"
  >
    <div class="d-flex">
      <v-icon
        large
        color="white"
        style="z-index: 100"
      >
        {{ (type === 'success') ? 'mdi-checkbox-marked-circle-outline' : 'mdi-alert-circle-outline' }}
      </v-icon>
      <ul v-if="list && list.length">
        <li
          v-for="(item, idx) in list"
          :key="idx"
        >
          <div :id="`alertItem${idx}`">
            {{ item }}
          </div>
        </li>
      </ul>
      <template v-else>
        <div
          id="alertMessage"
          class="py-3 ml-6 text-subtitle1"
        >
          {{ message }}
        </div>
      </template>
    </div>
    <template v-slot:close="{ toggle }">
      <v-icon
        id="alertCloseBtn"
        :color="type"
        @click="toggle"
      >
        mdi-close
      </v-icon>
    </template>
  </v-alert>
</template>

<script>
export default {
  name: 'Alert',
  props: {
    message: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default: null
    },
    show: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: 'error'
    }
  }
}
</script>

<style scoped>
.v-alert {
  width: 400px;
}
.v-alert >>> .v-alert__border--left {
  width: 64px;
}
i {
  margin-left: -33px;
}
</style>

<!--
- File name: OverdueList.vue
- Program description:
- this component displays a list of overdue
- projects and the links to their page
-
-->

<template>
  <div>
    <v-row>
      <v-col class="text-capitalize black--text list-type font-weight-medium py-0">
        {{ listType }} Overdue
      </v-col>
    </v-row>
    <v-row class="d-flex flex-column">
      <v-col
        v-for="(item) in items"
        :key="item._id"
        class="py-1"
      >
        {{ item.title }}
        <button
          class="button--icon pa-0 ml-5"
          @click="viewProject(listId(item))"
        >
          <v-icon small>
            mdi-information-variant
          </v-icon>
        </button>
      </v-col>
    </v-row>
  </div>
</template>

<script>

export default {
  name: 'OverdueList',
  props: {
    items: {
      type: Array,
      default: () => []
    },
    listType: {
      type: String,
      default: null
    }
  },
  methods: {
    listId (item) {
      const container = {
        project: item._id,
        task: item.project
      }
      return container[`${this.listType}`]
    },
    viewProject (id) {
      this.$router.push({
        name: 'ProjectDetailsView',
        params: {
          operation: 'view',
          id
        }
      })
    }
  }
}
</script>

<style scoped>
.button--icon {
    border: 1px outset gray;
    background-color: white;
    height:24px;
    width:24px;
    cursor:pointer;
    border-radius: 4px;
}

.button--icon:hover i, .button--icon:hover {
  border-color: #509AF8;
  color: #509AF8;
}

.list-type {
  font-size: 20px;
}
</style>

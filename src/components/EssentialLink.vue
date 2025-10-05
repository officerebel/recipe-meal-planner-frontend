<template>
  <q-item
    clickable
    :to="props.route ? { name: props.route } : undefined"
    :href="props.link"
    :target="props.link ? '_blank' : undefined"
    :tag="props.link ? 'a' : 'div'"
    @click="handleClick"
  >
    <q-item-section v-if="props.icon" avatar>
      <q-icon :name="props.icon" />
    </q-item-section>

    <q-item-section>
      <q-item-label>{{ props.title }}</q-item-label>
      <q-item-label caption>{{ props.caption }}</q-item-label>
    </q-item-section>
  </q-item>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    required: true,
  },

  caption: {
    type: String,
    default: '',
  },

  link: {
    type: String,
    default: '',
  },

  route: {
    type: String,
    default: '',
  },

  icon: {
    type: String,
    default: '',
  },

  action: {
    type: Function,
    default: null,
  },
})

const handleClick = (event) => {
  if (props.action) {
    event.preventDefault()
    props.action()
  }
}
</script>

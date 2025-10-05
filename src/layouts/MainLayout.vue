<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title>
          <router-link to="/" class="text-white no-decoration">
            Recipe Meal Planner
          </router-link>
        </q-toolbar-title>

        <!-- Top Navigation Links -->
        <div class="q-gutter-sm q-mr-md">
          <q-btn
            flat
            icon="restaurant_menu"
            label="Recipes"
            :to="{ name: 'recipes' }"
            class="text-white"
          />
          <q-btn
            flat
            icon="calendar_today"
            label="Meal Plans"
            :to="{ name: 'meal-plans' }"
            class="text-white"
          />
          <q-btn
            flat
            icon="shopping_cart"
            label="Shopping Lists"
            :to="{ name: 'shopping-lists' }"
            class="text-white"
          />
        </div>

        <q-btn flat round icon="help_outline" class="q-mr-sm">
          <q-tooltip class="bg-dark text-white" anchor="bottom middle" self="top middle">
            <div class="text-body2 q-mb-sm">Keyboard Shortcuts:</div>
            <div class="text-caption">
              <div>Ctrl/Cmd + N: Create Recipe</div>
              <div>Ctrl/Cmd + I: Import Recipe</div>
              <div>Ctrl/Cmd + M: Create Meal Plan</div>
              <div>Ctrl/Cmd + /: Toggle Menu</div>
            </div>
          </q-tooltip>
        </q-btn>

        <!-- User Menu -->
        <q-btn-dropdown flat round icon="account_circle" class="q-mr-sm">
          <q-list>
            <q-item-label header>
              User Menu
            </q-item-label>
            <q-item clickable @click="handleProfile">
              <q-item-section avatar>
                <q-icon name="person" />
              </q-item-section>
              <q-item-section>Profile</q-item-section>
            </q-item>
            <q-item clickable @click="handleSettings">
              <q-item-section avatar>
                <q-icon name="settings" />
              </q-item-section>
              <q-item-section>Settings</q-item-section>
            </q-item>
            <q-item v-if="!hasAuthToken" clickable @click="enableTestMode">
              <q-item-section avatar>
                <q-icon name="bug_report" />
              </q-item-section>
              <q-item-section>Enable Test Mode</q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable @click="handleLogout">
              <q-item-section avatar>
                <q-icon name="logout" />
              </q-item-section>
              <q-item-section>Logout</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <div class="text-caption">v{{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header class="text-primary text-weight-bold">
          <q-icon name="restaurant" class="q-mr-sm" />
          Main Navigation
        </q-item-label>

        <EssentialLink v-for="link in linksList" :key="link.title" v-bind="link" />

        <q-separator class="q-my-md" />

        <q-item-label header class="text-grey-7">
          <q-icon name="add_circle" class="q-mr-sm" />
          Quick Actions
        </q-item-label>

        <EssentialLink v-for="link in secondaryLinks" :key="link.title" v-bind="link" />
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import { setTestToken, getStoredToken } from 'src/utils/testAuth'
import EssentialLink from 'components/EssentialLink.vue'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

const linksList = [
  {
    title: 'Home',
    caption: 'Dashboard and overview',
    icon: 'home',
    route: 'home',
  },
  {
    title: 'Recipes',
    caption: 'Browse and manage recipes',
    icon: 'restaurant_menu',
    route: 'recipes',
  },
  {
    title: 'Meal Plans',
    caption: 'Plan your weekly meals',
    icon: 'calendar_today',
    route: 'meal-plans',
  },
  {
    title: 'Shopping Lists',
    caption: 'Generate grocery lists',
    icon: 'shopping_cart',
    route: 'shopping-lists',
  },
  {
    title: 'Meal Prep',
    caption: 'Plan batch cooking sessions',
    icon: 'kitchen',
    route: 'meal-prep',
  },
  {
    title: 'Categorieën',
    caption: 'Beheer categorieën en tags',
    icon: 'category',
    route: 'categories',
  },
  {
    title: 'Familie',
    caption: 'Beheer familie en deel maaltijden',
    icon: 'family_restroom',
    route: 'family-management',
  },
]

const leftDrawerOpen = ref(false)

const hasAuthToken = computed(() => {
  return !!getStoredToken()
})

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}



const enableTestMode = () => {
  try {
    setTestToken()
    $q.notify({
      type: 'positive',
      message: 'Test mode enabled! Refreshing page...'
    })

    // Refresh the page to reload with authentication
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  } catch (error) {
    console.error('Error enabling test mode:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to enable test mode'
    })
  }
}

// Quick navigation functions
const quickCreateRecipe = () => {
  router.push({ name: 'recipe-create' })
  leftDrawerOpen.value = false
  $q.notify({
    type: 'info',
    message: 'Creating new recipe...',
    timeout: 1000
  })
}

const quickImportRecipe = () => {
  router.push({ name: 'recipe-import' })
  leftDrawerOpen.value = false
  $q.notify({
    type: 'info',
    message: 'Opening recipe import...',
    timeout: 1000
  })
}

const quickCreateMealPlan = () => {
  router.push({ name: 'meal-plan-create' })
  leftDrawerOpen.value = false
  $q.notify({
    type: 'info',
    message: 'Creating new meal plan...',
    timeout: 1000
  })
}

const secondaryLinks = [
  {
    title: 'Create Recipe',
    caption: 'Add a new recipe manually',
    icon: 'add',
    action: quickCreateRecipe,
  },
  {
    title: 'Import Recipe',
    caption: 'Import from PDF',
    icon: 'upload_file',
    action: quickImportRecipe,
  },
  {
    title: 'Create Meal Plan',
    caption: 'Plan your weekly meals',
    icon: 'event_note',
    action: quickCreateMealPlan,
  },
]

// Keyboard shortcuts
const handleKeyboardShortcuts = (event) => {
  // Only handle shortcuts when not in input fields
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
    return
  }

  if (event.ctrlKey || event.metaKey) {
    switch (event.key) {
      case 'n':
        event.preventDefault()
        quickCreateRecipe()
        break
      case 'i':
        event.preventDefault()
        quickImportRecipe()
        break
      case 'm':
        event.preventDefault()
        quickCreateMealPlan()
        break
      case '/':
        event.preventDefault()
        toggleLeftDrawer()
        break
    }
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyboardShortcuts)

  // Note: Auth initialization removed to prevent API calls
  // We're using simple token-based auth with localStorage
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyboardShortcuts)
})

// User menu actions
const handleProfile = () => {
  router.push({ name: 'settings' })
  $q.notify({
    type: 'info',
    message: 'Opening profile settings...',
    timeout: 1000
  })
}

const handleSettings = () => {
  router.push({ name: 'settings' })
}

const handleLogout = async () => {
  try {
    $q.loading.show({
      message: 'Logging out...'
    })

    // Use auth store logout method
    await authStore.logout()

    $q.notify({
      type: 'positive',
      message: 'Logged out successfully',
      timeout: 2000
    })

    router.push({ name: 'login' })
  } catch (error) {
    console.error('Logout error:', error)
    $q.notify({
      type: 'negative',
      message: 'Error logging out',
      timeout: 2000
    })
  } finally {
    $q.loading.hide()
  }
}
</script>

<style scoped>
.no-decoration {
  text-decoration: none;
}

.q-toolbar .q-btn {
  transition: background-color 0.2s;
}

.q-toolbar .q-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

@media (max-width: 768px) {
  .q-toolbar .q-btn {
    display: none;
  }
}
</style>

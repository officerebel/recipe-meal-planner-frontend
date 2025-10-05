<template>
  <div class="settings-page">
    <div class="settings-container">
      <!-- Header -->
      <div class="settings-header">
        <q-icon name="settings" size="64px" color="primary" />
        <h1 class="text-h4 text-primary q-mt-sm">Settings</h1>
        <p class="text-subtitle1 text-grey-7">Manage your account preferences</p>
      </div>

      <!-- Settings Form -->
      <q-card class="settings-card">
        <q-card-section class="q-pa-lg">
          <q-tabs v-model="activeTab" class="text-grey-7 q-mb-md">
            <q-tab name="profile" label="Profile" icon="person" />
            <q-tab name="security" label="Security" icon="security" />
            <q-tab name="preferences" label="Preferences" icon="tune" />
          </q-tabs>

          <q-tab-panels v-model="activeTab" animated>
            <!-- Profile Tab -->
            <q-tab-panel name="profile">
              <q-form @submit.prevent="updateProfile" class="q-gutter-md">
                <div class="text-h6 q-mb-md">Profile Information</div>

                <q-input
                  v-model="profile.firstName"
                  label="First Name"
                  outlined
                  :loading="loading"
                >
                  <template v-slot:prepend>
                    <q-icon name="person" />
                  </template>
                </q-input>

                <q-input
                  v-model="profile.lastName"
                  label="Last Name"
                  outlined
                  :loading="loading"
                >
                  <template v-slot:prepend>
                    <q-icon name="person_outline" />
                  </template>
                </q-input>

                <q-input
                  v-model="profile.email"
                  type="email"
                  label="Email Address"
                  outlined
                  readonly
                  :loading="loading"
                >
                  <template v-slot:prepend>
                    <q-icon name="email" />
                  </template>
                </q-input>

                <q-btn
                  type="submit"
                  color="primary"
                  label="Update Profile"
                  :loading="loading"
                />
              </q-form>
            </q-tab-panel>

            <!-- Security Tab -->
            <q-tab-panel name="security">
              <q-form @submit.prevent="changePassword" class="q-gutter-md">
                <div class="text-h6 q-mb-md">Change Password</div>

                <q-input
                  v-model="security.currentPassword"
                  :type="showCurrentPassword ? 'text' : 'password'"
                  label="Current Password"
                  outlined
                >
                  <template v-slot:prepend>
                    <q-icon name="lock" />
                  </template>
                  <template v-slot:append>
                    <q-icon
                      :name="showCurrentPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      @click="showCurrentPassword = !showCurrentPassword"
                    />
                  </template>
                </q-input>

                <q-input
                  v-model="security.newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  label="New Password"
                  outlined
                >
                  <template v-slot:prepend>
                    <q-icon name="lock_outline" />
                  </template>
                  <template v-slot:append>
                    <q-icon
                      :name="showNewPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      @click="showNewPassword = !showNewPassword"
                    />
                  </template>
                </q-input>

                <q-input
                  v-model="security.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  label="Confirm New Password"
                  outlined
                >
                  <template v-slot:prepend>
                    <q-icon name="lock_reset" />
                  </template>
                  <template v-slot:append>
                    <q-icon
                      :name="showConfirmPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      @click="showConfirmPassword = !showConfirmPassword"
                    />
                  </template>
                </q-input>

                <q-btn
                  type="submit"
                  color="primary"
                  label="Change Password"
                  :loading="loading"
                />
              </q-form>
            </q-tab-panel>

            <!-- Preferences Tab -->
            <q-tab-panel name="preferences">
              <div class="text-h6 q-mb-md">App Preferences</div>

              <q-list>
                <q-item>
                  <q-item-section>
                    <q-item-label>Dark Mode</q-item-label>
                    <q-item-label caption>Use dark theme</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-toggle v-model="preferences.darkMode" color="primary" />
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label>Email Notifications</q-item-label>
                    <q-item-label caption>Receive email updates</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-toggle v-model="preferences.emailNotifications" color="primary" />
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label>Auto-save Recipes</q-item-label>
                    <q-item-label caption>Automatically save recipe drafts</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-toggle v-model="preferences.autoSave" color="primary" />
                  </q-item-section>
                </q-item>
              </q-list>

              <q-btn
                color="primary"
                label="Save Preferences"
                @click="savePreferences"
                :loading="loading"
                class="q-mt-md"
              />
            </q-tab-panel>
          </q-tab-panels>

          <!-- Success Message -->
          <q-banner v-if="success" class="bg-positive text-white q-mt-md">
            <template v-slot:avatar>
              <q-icon name="check_circle" />
            </template>
            {{ success }}
          </q-banner>

          <!-- Error Message -->
          <q-banner v-if="error" class="bg-negative text-white q-mt-md">
            <template v-slot:avatar>
              <q-icon name="error" />
            </template>
            {{ error }}
          </q-banner>

          <!-- Back Button -->
          <div class="text-center q-mt-lg">
            <q-btn
              flat
              color="primary"
              label="Back to App"
              @click="goBack"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { api } from 'boot/axios'

const router = useRouter()
const authStore = useAuthStore()

// State
const activeTab = ref('profile')
const loading = ref(false)
const error = ref('')
const success = ref('')

// Form data
const profile = ref({
  firstName: '',
  lastName: '',
  email: ''
})

const security = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const preferences = ref({
  darkMode: false,
  emailNotifications: true,
  autoSave: true
})

// Password visibility
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Simple notification function
const showMessage = (message) => {
  console.log(message)
  setTimeout(() => alert(message), 100)
}

// Methods
const loadUserProfile = async () => {
  loading.value = true
  error.value = ''

  try {
    // Check if user is authenticated
    if (!authStore.isAuthenticated) {
      router.push('/login')
      return
    }

    // Fetch user profile from API
    const response = await api.get('auth/user/')
    const userData = response.data

    // Update profile form with real data
    profile.value = {
      firstName: userData.first_name || '',
      lastName: userData.last_name || '',
      email: userData.email || ''
    }

    console.log('User profile loaded:', userData)
  } catch (error) {
    console.error('Error loading user profile:', error)
    error.value = 'Failed to load user profile'

    // If unauthorized, redirect to login
    if (error.response?.status === 401) {
      await authStore.logout()
      router.push('/login')
    }
  } finally {
    loading.value = false
  }
}

const updateProfile = async () => {
  loading.value = true
  error.value = ''
  success.value = ''

  try {
    // Update profile via API
    const response = await api.patch('auth/user/', {
      first_name: profile.value.firstName,
      last_name: profile.value.lastName,
      email: profile.value.email
    })

    // Update auth store with new user data
    authStore.user = response.data

    success.value = 'Profile updated successfully!'
    showMessage('Profile updated successfully!')
  } catch (error) {
    console.error('Error updating profile:', error)
    error.value = error.response?.data?.message || 'Failed to update profile'
  } finally {
    loading.value = false
  }
}

const changePassword = async () => {
  if (security.value.newPassword !== security.value.confirmPassword) {
    error.value = 'New passwords do not match'
    return
  }

  if (security.value.newPassword.length < 6) {
    error.value = 'Password must be at least 6 characters'
    return
  }

  loading.value = true
  error.value = ''

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    showMessage('Password changed successfully!')

    // Clear form
    security.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch {
    error.value = 'Failed to change password'
  } finally {
    loading.value = false
  }
}

const savePreferences = async () => {
  loading.value = true
  error.value = ''

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Save to localStorage
    localStorage.setItem('user_preferences', JSON.stringify(preferences.value))

    showMessage('Preferences saved successfully!')
  } catch {
    error.value = 'Failed to save preferences'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.go(-1)
}

// Load user profile on component mount
onMounted(() => {
  loadUserProfile()
})
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  padding: 20px;
}

.settings-container {
  width: 100%;
  max-width: 600px;
}

.settings-header {
  text-align: center;
  margin-bottom: 2rem;
}

.settings-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.cursor-pointer {
  cursor: pointer;
}

h1 {
  margin: 0.5rem 0;
}

p {
  margin: 0;
}
</style>

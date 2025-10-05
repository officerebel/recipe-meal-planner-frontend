<template>
  <q-page class="q-pa-lg">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h4">Familie Beheer</div>
        <div class="text-subtitle2 text-grey-6">
          Beheer je familie en deel maaltijdplannen
        </div>
      </div>

      <div class="q-gutter-sm">
        <q-btn
          color="secondary"
          icon="group_add"
          label="Familie Uitnodigen"
          @click="showInviteDialog = true"
          :disable="!familyStore.hasPermission('invite_members')"
        />
        <q-btn
          color="primary"
          icon="add"
          label="Nieuwe Familie"
          @click="showCreateFamilyDialog = true"
        />
      </div>
    </div>

    <!-- Debug Info -->
    <div class="q-mb-md q-pa-sm bg-grey-2 rounded-borders" style="font-family: monospace; font-size: 12px;">
      <div><strong>Debug Info:</strong></div>
      <div>Loading: {{ familyStore.loading }}</div>
      <div>Error: {{ familyStore.error }}</div>
      <div>Families Count: {{ familyStore.families.length }}</div>
      <div>Current Family: {{ familyStore.currentFamily?.name || 'None' }}</div>
      <div>Auth Token: {{ localStorage.getItem('auth_token') ? 'Present' : 'Missing' }}</div>
    </div>

    <!-- Loading State -->
    <div v-if="familyStore.loading" class="row justify-center q-py-xl">
      <q-spinner-dots size="50px" color="primary" />
      <div class="q-ml-md text-h6">Familie gegevens laden...</div>
    </div>

    <!-- Error State -->
    <q-banner v-else-if="familyStore.error" class="bg-negative text-white q-mb-md">
      <template v-slot:avatar>
        <q-icon name="error" />
      </template>
      {{ familyStore.error }}
      <template v-slot:action>
        <q-btn flat label="Opnieuw proberen" @click="loadFamilies" />
      </template>
    </q-banner>

    <!-- Empty State - No Families -->
    <q-card v-else-if="familyStore.families.length === 0" class="text-center q-py-xl">
      <q-card-section>
        <q-icon name="family_restroom" size="64px" color="grey-5" />
        <div class="text-h5 q-mt-md">Nog geen familie aangemaakt</div>
        <div class="text-body2 text-grey-7 q-mb-md">
          Maak je eerste familie aan om te beginnen met het delen van maaltijdplannen
        </div>
        <q-btn
          color="primary"
          icon="add"
          label="Eerste Familie Maken"
          @click="showCreateFamilyDialog = true"
          size="lg"
        />
      </q-card-section>
    </q-card>

    <!-- Family Content -->
    <div v-else>
      <!-- Family Selector -->
      <q-card class="q-mb-lg" v-if="familyStore.families.length > 1">
        <q-card-section>
          <div class="text-h6 q-mb-md">Actieve Familie</div>
          <q-select
            v-model="selectedFamily"
            :options="familyOptions"
            label="Selecteer Familie"
            outlined
            emit-value
            map-options
            @update:model-value="onFamilyChange"
          >
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar>
                  <q-icon name="home" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                  <q-item-label caption>{{ scope.opt.memberCount }} leden</q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </q-card-section>
      </q-card>

      <!-- Family Quick Actions -->
    <div class="row q-gutter-md q-mb-lg" v-if="familyStore.currentFamily">
      <q-card class="col-12">
        <q-card-section>
          <div class="text-h6 q-mb-md">
            <q-icon name="restaurant" class="q-mr-sm" />
            Familie Maaltijd Planning
          </div>
          <div class="row q-gutter-sm">
            <q-btn
              color="primary"
              icon="calendar_today"
              label="Maaltijdplan Maken"
              :to="{ name: 'meal-plan-create' }"
              class="q-mr-sm"
            />
            <q-btn
              color="secondary"
              icon="restaurant_menu"
              label="Familie Recepten"
              :to="{ name: 'recipes' }"
              class="q-mr-sm"
            />
            <q-btn
              color="accent"
              icon="shopping_cart"
              label="Boodschappenlijst"
              :to="{ name: 'shopping-lists' }"
              class="q-mr-sm"
            />
            <q-btn
              color="info"
              icon="kitchen"
              label="Meal Prep"
              :to="{ name: 'meal-prep' }"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Current Family Info -->
    <div class="row q-gutter-lg">
      <!-- Family Details -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-h6">Familie Details</div>
              <q-btn
                flat
                dense
                round
                icon="edit"
                @click="editFamily"
                v-if="familyStore.isCurrentUserAdmin"
              />
            </div>

            <div v-if="familyStore.currentFamily" class="q-mt-md">
              <div class="q-mb-sm">
                <strong>Naam:</strong> {{ familyStore.currentFamily.name }}
              </div>
              <div class="q-mb-sm" v-if="familyStore.currentFamily.description">
                <strong>Beschrijving:</strong> {{ familyStore.currentFamily.description }}
              </div>
              <div class="q-mb-sm">
                <strong>Standaard Porties:</strong> {{ familyStore.currentFamily.default_servings }}
              </div>
              <div class="q-mb-sm">
                <strong>Planning Start:</strong> {{ getDayName(familyStore.currentFamily.meal_planning_start_day) }}
              </div>
              <div class="q-mb-sm">
                <strong>Boodschappen Dag:</strong> {{ getDayName(familyStore.currentFamily.shopping_day) }}
              </div>
              <div class="q-mb-sm">
                <strong>Leden:</strong> {{ familyStore.currentFamily.member_count }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Family Members -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-h6">Familie Leden</div>
              <q-btn
                flat
                dense
                round
                icon="person_add"
                @click="showInviteDialog = true"
                v-if="familyStore.hasPermission('invite_members')"
              />
            </div>

            <q-list class="q-mt-md">
              <q-item
                v-for="member in familyStore.familyMembers"
                :key="member.id"
                class="q-px-none"
              >
                <q-item-section avatar>
                  <q-avatar :color="getRoleColor(member.role)" text-color="white">
                    {{ member.display_name.charAt(0).toUpperCase() }}
                  </q-avatar>
                </q-item-section>

                <q-item-section>
                  <q-item-label>{{ member.display_name }}</q-item-label>
                  <q-item-label caption>
                    {{ getRoleLabel(member.role) }}
                    <span v-if="member.user.email"> • {{ member.user.email }}</span>
                  </q-item-label>
                </q-item-section>

                <q-item-section side v-if="familyStore.isCurrentUserAdmin && member.role !== 'admin'">
                  <div class="row q-gutter-xs">
                    <q-btn
                      flat
                      dense
                      round
                      icon="edit"
                      size="sm"
                      @click="editMember(member)"
                    />
                    <q-btn
                      flat
                      dense
                      round
                      icon="delete"
                      size="sm"
                      color="negative"
                      @click="removeMember(member)"
                    />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Recent Family Activity -->
    <div class="row q-gutter-lg q-mt-lg" v-if="familyStore.currentFamily">
      <!-- Recent Meal Plans -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-h6">
                <q-icon name="calendar_today" class="q-mr-sm" />
                Recente Maaltijdplannen
              </div>
              <q-btn
                flat
                dense
                round
                icon="add"
                @click="$router.push({ name: 'meal-plan-create' })"
              />
            </div>
            <div class="q-mt-md">
              <q-item class="q-px-none">
                <q-item-section avatar>
                  <q-icon name="event" color="primary" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Deze Week</q-item-label>
                  <q-item-label caption>Maak een nieuw maaltijdplan voor je familie</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    flat
                    color="primary"
                    label="Maken"
                    size="sm"
                    :to="{ name: 'meal-plan-create' }"
                  />
                </q-item-section>
              </q-item>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Family Preferences -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">
              <q-icon name="favorite" class="q-mr-sm" />
              Familie Voorkeuren
            </div>
            <div class="q-mt-md">
              <div class="q-mb-sm">
                <strong>Standaard Porties:</strong> {{ familyStore.currentFamily.default_servings }} personen
              </div>
              <div class="q-mb-sm">
                <strong>Planning Start:</strong> {{ getDayName(familyStore.currentFamily.meal_planning_start_day) }}
              </div>
              <div class="q-mb-sm">
                <strong>Boodschappen Dag:</strong> {{ getDayName(familyStore.currentFamily.shopping_day) }}
              </div>
              <q-btn
                flat
                color="primary"
                label="Voorkeuren Aanpassen"
                size="sm"
                @click="editFamily"
                v-if="familyStore.isCurrentUserAdmin"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Pending Invitations -->
    <q-card class="q-mt-lg" v-if="familyStore.invitations.length > 0">
      <q-card-section>
        <div class="text-h6 q-mb-md">
          <q-icon name="mail" class="q-mr-sm" />
          Uitnodigingen ({{ familyStore.pendingInvitationsCount }})
        </div>

        <q-list>
          <q-item
            v-for="invitation in familyStore.invitations"
            :key="invitation.id"
            class="q-px-none"
          >
            <q-item-section avatar>
              <q-icon name="family_restroom" color="primary" />
            </q-item-section>

            <q-item-section>
              <q-item-label>{{ invitation.family_name }}</q-item-label>
              <q-item-label caption>
                Uitgenodigd door {{ invitation.invited_by_name }}
                <span v-if="invitation.message"> • "{{ invitation.message }}"</span>
              </q-item-label>
            </q-item-section>

            <q-item-section side>
              <div class="row q-gutter-xs">
                <q-btn
                  color="positive"
                  label="Accepteren"
                  size="sm"
                  @click="acceptInvitation(invitation.id)"
                  :loading="loading"
                />
                <q-btn
                  color="negative"
                  label="Afwijzen"
                  size="sm"
                  flat
                  @click="declineInvitation(invitation.id)"
                  :loading="loading"
                />
              </div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>
    </div>

    <!-- Create Family Dialog -->
    <q-dialog v-model="showCreateFamilyDialog" persistent>
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Nieuwe Familie Maken</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="createFamily" class="q-gutter-md">
            <q-input
              v-model="familyForm.name"
              label="Familie Naam *"
              outlined
              :rules="[val => !!val || 'Naam is verplicht']"
            />

            <q-input
              v-model="familyForm.description"
              label="Beschrijving"
              outlined
              type="textarea"
              rows="3"
            />

            <q-input
              v-model.number="familyForm.default_servings"
              label="Standaard Aantal Porties"
              outlined
              type="number"
              min="1"
              max="20"
            />

            <q-select
              v-model="familyForm.meal_planning_start_day"
              :options="dayOptions"
              label="Planning Start Dag"
              outlined
              emit-value
              map-options
            />

            <q-select
              v-model="familyForm.shopping_day"
              :options="dayOptions"
              label="Boodschappen Dag"
              outlined
              emit-value
              map-options
            />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Annuleren" @click="cancelCreateFamily" />
          <q-btn
            color="primary"
            label="Maken"
            @click="createFamily"
            :loading="loading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Invite Member Dialog -->
    <q-dialog v-model="showInviteDialog" persistent>
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Familie Lid Uitnodigen</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="inviteMember" class="q-gutter-md">
            <q-input
              v-model="inviteForm.email"
              label="E-mail Adres *"
              outlined
              type="email"
              :rules="[val => !!val || 'E-mail is verplicht']"
            />

            <q-select
              v-model="inviteForm.role"
              :options="roleOptions"
              label="Rol"
              outlined
              emit-value
              map-options
            />

            <!-- Age field for child users -->
            <q-input
              v-if="inviteForm.role === 'child'"
              v-model.number="inviteForm.age"
              label="Leeftijd"
              outlined
              type="number"
              min="1"
              max="18"
              hint="Leeftijd van het kind"
            />

            <!-- Parental controls for child users -->
            <q-checkbox
              v-if="inviteForm.role === 'child'"
              v-model="inviteForm.parental_controls"
              label="Ouderlijk toezicht inschakelen"
              class="q-mt-md"
            />

            <q-input
              v-model="inviteForm.message"
              label="Bericht (optioneel)"
              outlined
              type="textarea"
              rows="3"
              hint="Persoonlijk bericht bij de uitnodiging"
            />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Annuleren" @click="cancelInvite" />
          <q-btn
            color="primary"
            label="Uitnodigen"
            @click="inviteMember"
            :loading="loading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useFamilyStore } from 'src/stores/families'

const $q = useQuasar()
const familyStore = useFamilyStore()

// State
const loading = ref(false)
const showCreateFamilyDialog = ref(false)
const showInviteDialog = ref(false)
const selectedFamily = ref(null)

// Forms
const familyForm = ref({
  name: '',
  description: '',
  default_servings: 4,
  meal_planning_start_day: 'monday',
  shopping_day: 'saturday'
})

const inviteForm = ref({
  email: '',
  role: 'member',
  message: '',
  age: null,
  parental_controls: true
})

// Options
const dayOptions = [
  { label: 'Maandag', value: 'monday' },
  { label: 'Dinsdag', value: 'tuesday' },
  { label: 'Woensdag', value: 'wednesday' },
  { label: 'Donderdag', value: 'thursday' },
  { label: 'Vrijdag', value: 'friday' },
  { label: 'Zaterdag', value: 'saturday' },
  { label: 'Zondag', value: 'sunday' }
]

const roleOptions = [
  { label: 'Lid', value: 'member' },
  { label: 'Kind', value: 'child' },
  { label: 'Kijker', value: 'viewer' },
  { label: 'Beheerder', value: 'admin' }
]

// Computed
const familyOptions = computed(() => {
  return familyStore.families.map(family => ({
    label: family.name,
    value: family.id,
    memberCount: family.member_count
  }))
})

// Methods
const getDayName = (day) => {
  const dayMap = {
    monday: 'Maandag',
    tuesday: 'Dinsdag',
    wednesday: 'Woensdag',
    thursday: 'Donderdag',
    friday: 'Vrijdag',
    saturday: 'Zaterdag',
    sunday: 'Zondag'
  }
  return dayMap[day] || day
}

const getRoleColor = (role) => {
  const colorMap = {
    admin: 'red',
    member: 'primary',
    child: 'orange',
    viewer: 'grey'
  }
  return colorMap[role] || 'grey'
}

const getRoleLabel = (role) => {
  const labelMap = {
    admin: 'Beheerder',
    member: 'Lid',
    child: 'Kind',
    viewer: 'Kijker'
  }
  return labelMap[role] || role
}

const onFamilyChange = async (familyId) => {
  await familyStore.setCurrentFamily(familyId)
}

const loadFamilies = async () => {
  try {
    await familyStore.fetchFamilies()
  } catch (error) {
    console.error('Error loading families:', error)
  }
}

const createFamily = async () => {
  if (!familyForm.value.name) {
    $q.notify({
      type: 'negative',
      message: 'Familie naam is verplicht'
    })
    return
  }

  loading.value = true

  try {
    await familyStore.createFamily(familyForm.value)

    $q.notify({
      type: 'positive',
      message: 'Familie succesvol aangemaakt!'
    })

    cancelCreateFamily()
  } catch (err) {
    console.error('Error creating family:', err)
    $q.notify({
      type: 'negative',
      message: 'Fout bij aanmaken familie'
    })
  } finally {
    loading.value = false
  }
}

const cancelCreateFamily = () => {
  showCreateFamilyDialog.value = false
  familyForm.value = {
    name: '',
    description: '',
    default_servings: 4,
    meal_planning_start_day: 'monday',
    shopping_day: 'saturday'
  }
}

const inviteMember = async () => {
  if (!inviteForm.value.email) {
    $q.notify({
      type: 'negative',
      message: 'E-mail adres is verplicht'
    })
    return
  }

  loading.value = true

  try {
    await familyStore.inviteMember(familyStore.currentFamily.id, inviteForm.value)

    $q.notify({
      type: 'positive',
      message: 'Uitnodiging verstuurd!'
    })

    cancelInvite()
  } catch (err) {
    console.error('Error inviting member:', err)
    $q.notify({
      type: 'negative',
      message: familyStore.error || 'Fout bij versturen uitnodiging'
    })
  } finally {
    loading.value = false
  }
}

const cancelInvite = () => {
  showInviteDialog.value = false
  inviteForm.value = {
    email: '',
    role: 'member',
    message: '',
    age: null,
    parental_controls: true
  }
}

const acceptInvitation = async (invitationId) => {
  loading.value = true

  try {
    await familyStore.acceptInvitation(invitationId)

    $q.notify({
      type: 'positive',
      message: 'Uitnodiging geaccepteerd!'
    })
  } catch (err) {
    console.error('Error accepting invitation:', err)
    $q.notify({
      type: 'negative',
      message: 'Fout bij accepteren uitnodiging'
    })
  } finally {
    loading.value = false
  }
}

const declineInvitation = async (invitationId) => {
  loading.value = true

  try {
    await familyStore.declineInvitation(invitationId)

    $q.notify({
      type: 'info',
      message: 'Uitnodiging afgewezen'
    })
  } catch (err) {
    console.error('Error declining invitation:', err)
    $q.notify({
      type: 'negative',
      message: 'Fout bij afwijzen uitnodiging'
    })
  } finally {
    loading.value = false
  }
}

const editFamily = () => {
  // TODO: Implement family editing
  $q.notify({
    type: 'info',
    message: 'Familie bewerken komt binnenkort beschikbaar'
  })
}

const editMember = () => {
  // TODO: Implement member editing
  $q.notify({
    type: 'info',
    message: 'Lid bewerken komt binnenkort beschikbaar'
  })
}

const removeMember = async (member) => {
  $q.dialog({
    title: 'Lid Verwijderen',
    message: `Weet je zeker dat je ${member.display_name} wilt verwijderen uit de familie?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await familyStore.removeMember(familyStore.currentFamily.id, member.id)

      $q.notify({
        type: 'positive',
        message: 'Lid verwijderd uit familie'
      })
    } catch (err) {
      console.error('Error removing member:', err)
      $q.notify({
        type: 'negative',
        message: 'Fout bij verwijderen lid'
      })
    }
  })
}

// Navigation helpers
const goToMealPlanning = () => {
  router.push({ name: 'meal-plans' })
  $q.notify({
    type: 'info',
    message: 'Navigating to meal planning...',
    timeout: 1000
  })
}

const createFamilyMealPlan = () => {
  router.push({ name: 'meal-plan-create' })
  $q.notify({
    type: 'info',
    message: 'Creating new family meal plan...',
    timeout: 1000
  })
}

const viewFamilyRecipes = () => {
  router.push({ name: 'recipes' })
  $q.notify({
    type: 'info',
    message: 'Viewing family recipes...',
    timeout: 1000
  })
}

// Lifecycle
onMounted(async () => {
  console.log('FamilyManagementPage: Component mounted')

  // Auto-enable test mode if no auth token exists
  const token = localStorage.getItem('auth_token')
  if (!token) {
    console.log('No auth token found, enabling test mode...')
    localStorage.setItem('auth_token', '700430c2ca3790a3ca19b619ae4c367087ce7fde')
    $q.notify({
      type: 'info',
      message: 'Test mode enabled for family management',
      timeout: 2000
    })
  }

  try {
    await familyStore.initializeFamilyContext()
    console.log('FamilyManagementPage: Families loaded:', familyStore.families.length)
    console.log('FamilyManagementPage: Current family:', familyStore.currentFamily)
    selectedFamily.value = familyStore.currentFamily?.id
  } catch (error) {
    console.error('FamilyManagementPage: Error loading families:', error)
    $q.notify({
      type: 'negative',
      message: 'Fout bij laden van familie gegevens'
    })
  }
})
</script>

<style scoped>
.q-card {
  border-radius: 12px;
}
</style>

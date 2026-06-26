<template>
  <div class="main-container">
    <TheStudentSidebar />
    <TheBackArrow />

    <div class="entity-container">
      <div class="page-header">
        <div class="project-icon"></div>
        <h2 class="page-title">Pedido</h2>
      </div>

      <div class="pedido-container">
        <div class="pedido-texto">

          <div class="campo-pedido">
            <label class="campo-label">Autor</label>
            <div class="pedido-id-box">{{ autorEmail }}</div>
          </div>

          <div class="campo-pedido">
            <label class="campo-label">Turno Preferido</label>
            <div v-if="isReadOnly" class="pedido-shift-box2">
              {{ getCourseAbbreviation(selectedShiftId) }} — {{ getShiftLabel(selectedShiftId) }}
            </div>
            <select v-else v-model="selectedShiftId" class="pedido-shift-box2">
              <option disabled value="">— Select a shift —</option>
              <option
                v-for="shift in shifts"
                :key="shift.id"
                :value="shift.id"
              >
                {{ getCourseAbbreviation(shift.id) }} — {{ shift.name }} ({{ shift.day }} {{ shift.from }}h–{{ shift.to }}h)
              </option>
            </select>
            <div v-if="errorMessage" class="error-text">
              {{ errorMessage }}
            </div>
          </div>

          <div class="campo-pedido">
            <label class="campo-label">Turno Alternativo</label>
            <div v-if="isReadOnly" class="pedido-shift-box2">
              {{ getCourseAbbreviation(altShiftId) }} — {{ getShiftLabel(altShiftId) }}
            </div>
            <select v-else v-model="altShiftId" class="pedido-shift-box2">
              <option disabled value="">— Select an alternative —</option>
              <option
                v-for="shift in shifts"
                :key="shift.id"
                :value="shift.id"
              >
                {{ getCourseAbbreviation(shift.id) }} — {{ shift.name }} ({{ shift.day }} {{ shift.from }}h–{{ shift.to }}h)
              </option>
            </select>
          </div>

          <div v-if="resposta" class="campo-pedido">
            <label class="campo-label">Resposta</label>
            <div class="pedido-resposta">{{ resposta }}</div>
          </div>
        </div>

        <div class="pedido-botao">
          <button
            v-if="!pedidoEnviado"
            @click="enviarPedido"
            class="v361_2299"
          >
            <div class="v361_2300">Enviar Pedido</div>
          </button>
          <div v-else class="checkmark-container">
            ✔ Pedido Enviado
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import TheStudentSidebar from '../components/TheStudentSidebar.vue'
import TheBackArrow       from '../components/TheBackArrow.vue'
import { getShifts, getCourses, getRequests, createShiftRequest } from '../../src/api.js'
import Cookies from 'js-cookie'

export default {
  name: "StudentRequestPage",
  components: { TheStudentSidebar, TheBackArrow },
  props: { id: { type: String, required: false } },
  data() {
    return {
      autorEmail: null,
      pedidoId: null,
      resposta: null,
      pedidoEnviado: false,
      shifts: [],
      courses: [],
      selectedShiftId: '',
      altShiftId: '',
      errorMessage: ''
    }
  },
  computed: {
    isReadOnly() {
      return !!this.pedidoId
    }
  },
  async mounted() {
    const user = JSON.parse(Cookies.get('user') || '{}')
    this.autorEmail = user.email
    this.shifts     = await getShifts()
    this.courses    = await getCourses()

    const pid = this.id || this.$route.params.id
    if (pid) {
      const { shiftRequests } = await getRequests()
      const existing = shiftRequests.find(r => String(r.id) === pid)
      if (existing) {
        this.pedidoId        = existing.id
        this.selectedShiftId = existing.shiftId
        this.altShiftId      = existing.alternativeShiftId
        this.resposta        = existing.response
        this.pedidoEnviado   = true
      }
    }
  },
  methods: {
    getShiftLabel(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      return s ? `${s.name} (${s.day} ${s.from}h–${s.to}h)` : ''
    },
    getCourseAbbreviation(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      if (!s) return ''
      const c = this.courses.find(x => String(x.id) === String(s.courseId))
      return c ? c.abbreviation : ''
    },
    async enviarPedido() {
      if (!this.selectedShiftId) {
        this.errorMessage = 'Por favor, selecione um turno pretendido.'
        return
      }
      this.errorMessage = ''
      const user = JSON.parse(Cookies.get('user'))
      const payload = {
        studentId: user.id,
        shiftId: this.selectedShiftId,
        alternativeShiftId: this.altShiftId || null,
        response: null,
        hasResponse: false
      }
      const created = await createShiftRequest(payload)
      this.pedidoId      = created.id
      this.pedidoEnviado = true
    }
  }
}
</script>






  
  
  
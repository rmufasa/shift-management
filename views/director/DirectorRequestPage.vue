<template>
  <div class="main-container">
    <TheSidebar />
    <TheBackArrow />

    <div class="entity-container" v-if="pedido">
      <div class="page-header">
        <div class="project-icon"></div>
        <h2 class="page-title">Pedido</h2>
      </div>

      <div class="pedido-container">
        <div class="pedido-texto">

          <div class="campo-pedido">
            <label class="campo-label">
              Autor ({{ pedido.studentId != null ? 'Aluno' : 'Docente' }})
            </label>
            <div class="pedido-id-box">
              {{ pedido.senderEmail }}
            </div>
          </div>

          <div class="campo-pedido" v-if="pedido.classroomRequest != null">
            <label class="campo-label">Sala Pretendida</label>
            <div class="pedido-shift-box">
              {{ pedido.classroomRequest }}
            </div>
          </div>

          <div class="campo-pedido" v-if="pedido.shiftId != null">
            <label class="campo-label">Turno Preferido</label>
            <div class="pedido-shift-box">
              {{ getCourseAbbreviation(pedido.shiftId) }} — {{ getShiftLabel(pedido.shiftId) }}
            </div>
          </div>

          <div class="campo-pedido" v-if="pedido.alternativeShiftId != null">
            <label class="campo-label">Turno Alternativo</label>
            <div class="pedido-shift-box">
              {{ getCourseAbbreviation(pedido.alternativeShiftId) }} — {{ getShiftLabel(pedido.alternativeShiftId) }}
            </div>
          </div>

          <div class="campo-pedido">
            <label class="campo-label">Resposta</label>
            <div v-if="pedido.hasResponse" class="pedido-resposta">
              {{ pedido.response }}
            </div>
            <textarea
              v-else
              v-model="responseText"
              class="pedido-resposta"
              placeholder="Escreva sua resposta aqui..."
            ></textarea>
            <div v-if="errorMessage" class="error-text">
              {{ errorMessage }}
            </div>
          </div>

          <div class="pedido-botao">
            <button
              v-if="!pedido.hasResponse"
              @click="enviarResposta"
              class="v361_2299"
            >
              <div class="v361_2300">Enviar Resposta</div>
            </button>
            <div v-else class="checkmark-container">
              ✔ Resposta Enviada
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TheSidebar   from '../components/TheSidebar.vue'
import TheBackArrow from '../components/TheBackArrow.vue'
import {
  getRequests,
  getShifts,
  getCourses,
  updateShiftRequest,
  updateClassroomRequest,
  getStudents,
  getTeachers
} from '../../src/api.js'

export default {
  name: 'DirectorRequestPage',
  components: { TheSidebar, TheBackArrow },
  props: { id: { type: String, required: true } },
  data() {
    return {
      pedido: null,
      shifts: [],
      courses: [],
      responseText: '',
      errorMessage: ''
    }
  },
  methods: {
    async loadPedido() {
      const [{ classroomRequests, shiftRequests }, students, teachers, shifts, courses] = await Promise.all([
        getRequests(),
        getStudents(),
        getTeachers(),
        getShifts(),
        getCourses()
      ])
      const all = [...classroomRequests, ...shiftRequests]
      this.pedido = all.find(r => String(r.id) === this.id) || null

      // sender email lookup
      const stuMap = Object.fromEntries(students.map(s => [String(s.id), s.email]))
      const teaMap = Object.fromEntries(teachers.map(t => [String(t.id), t.email]))
      this.pedido.senderEmail = this.pedido.studentId != null
        ? stuMap[String(this.pedido.studentId)]
        : teaMap[String(this.pedido.teacherId)]

      this.shifts = shifts
      this.courses = courses

      if (this.pedido.response) {
        this.responseText = this.pedido.response
      }
    },
    getShiftLabel(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      return s ? `${s.name} (${s.day} ${s.from}h–${s.to}h)` : 'Turno desconhecido'
    },
    getCourseAbbreviation(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      if (!s) return ''
      const c = this.courses.find(x => String(x.id) === String(s.courseId))
      return c ? c.abbreviation : ''
    },
    async enviarResposta() {
      if (!this.responseText.trim()) {
        this.errorMessage = 'Por favor, escreva uma resposta antes de enviar.'
        return
      }
      this.errorMessage = ''

      try {
        if (this.pedido.shiftId != null) {
          await updateShiftRequest(this.pedido.id, {
            response: this.responseText,
            hasResponse: true
          })
        } else {
          await updateClassroomRequest(this.pedido.id, {
            response: this.responseText,
            hasResponse: true
          })
        }
        this.pedido.response = this.responseText
        this.pedido.hasResponse = true
      } catch (err) {
        console.error('Erro ao enviar resposta:', err)
        this.errorMessage = 'Falha ao enviar resposta.'
      }
    }
  },
  mounted() {
    this.loadPedido()
  }
}
</script>








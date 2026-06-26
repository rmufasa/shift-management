<!-- src/components/TheList.vue -->
<template>
  <div class="scroll-wrapper">
    <div v-for="item in items" :key="item.id" class="card">
      <!-- ALUNO -->
      <div
        v-if="type === 'aluno'"
        class="entity-card"
        @click="$emit('student-clicked', item)"
      >
        <div class="entity-info">
          <div class="info-col left">
            <div class="top-row">
              <template v-if="item.conflict && item.specialStatus">
                <div class="info-rect conflito">
                  <span class="texto conflito-texto">Conflito</span>
                </div>
                <div class="info-rect estatuto">
                  <span class="texto estatuto-texto">Estatuto</span>
                </div>
              </template>
              <div v-else-if="item.conflict" class="info-rect conflito">
                <span class="texto conflito-texto">Conflito</span>
              </div>
              <div v-else-if="item.specialStatus" class="info-rect estatuto">
                <span class="texto estatuto-texto">Estatuto</span>
              </div>
            </div>
            <span class="entity-id">{{ item.email }}</span>
          </div>
          <div class="info-col right">
            <div class="info-rect ano">
              <span class="texto ano-texto">{{ item.course.year }}º Ano</span>
            </div>
            <div
              :class="[
                'info-rect semestre',
                item.course.semester === 1 ? 'semestre-verde' : 'semestre-azul'
              ]"
            >
              <span
                :class="
                  item.course.semester === 1 ? 'semestre-texto' : 'semestre-texto2'
                "
              >
                {{ item.course.semester }}º Semestre
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- UC -->
      <div
        v-else-if="type === 'uc'"
        class="entity-card"
        @click="$emit('select', item)"
        style="cursor: pointer;"
      >
        <div class="entity-info">
          <div class="info-col left">
            <div class="entity-id">{{ item.name }}</div>
          </div>
          <div class="info-col right">
            <div
              :class="[
                'info-rect semestre',
                item.semester === 1 ? 'semestre-verde' : 'semestre-azul'
              ]"
            >
              <span
                :class="item.semester === 1 ? 'semestre-texto' : 'semestre-texto2'"
              >
                {{ item.semester }}º Semestre
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- PEDIDO Aluno -->
      <div
        v-else-if="type === 'pedido'"
        class="entity-card"
        @click="$emit('select', item)"
        style="cursor: pointer;"
      >
        <div class="entity-info">
          <div class="info-col left">
            <span class="entity-id">
              {{ getCourseAbbreviation(item.shiftId) }} — {{ getShiftLabel(item.shiftId) }}
            </span>
          </div>
          <div class="info-col right">
            <div v-if="item.hasResponse" class="info-rect semestre-verde2">
              <span class="semestre-texto3">✔ Respondido</span>
            </div>
          </div>
        </div>
      </div>

      <!-- PEDIDO Diretor -->
      <div
        v-else-if="type === 'pedido-diretor'"
        class="entity-card"
        @click="$emit('select', item)"
        style="cursor: pointer;"
      >
        <div class="entity-info">
          <div class="info-col left">
            <div
              :class="[
                'info-rect tipo',
                item.shiftId != null ? 'semestre-verde' : 'ano'
              ]"
            >
              <span
                :class="item.shiftId != null ? 'semestre-texto' : 'ano-texto'"
              >
                {{ item.shiftId != null ? 'mudança de turno' : 'mudança de sala' }}
              </span>
            </div>
            <span class="entity-id">
              <template v-if="item.studentId != null">{{ item.senderEmail }}</template>
              <template v-else-if="item.teacherId != null">{{ item.senderEmail }}</template>
            </span>
          </div>
          <div class="info-col right">
            <div v-if="item.hasResponse" class="info-rect semestre-verde2">
              <span class="semestre-texto3">✔ Respondido</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "TheList",
  props: {
    type: { type: String, required: true },
    items: { type: Array, required: true },
    shifts: { type: Array, default: () => [] },
    courses: { type: Array, default: () => [] }
  },
  methods: {
    getShiftLabel(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      return s
        ? `${s.name} (${s.day} ${s.from}h–${s.to}h)`
        : ''
    },
    getCourseAbbreviation(id) {
      const s = this.shifts.find(x => String(x.id) === String(id))
      if (!s) return ''
      const c = this.courses.find(x => String(x.id) === String(s.courseId))
      return c ? c.abbreviation : ''
    }
  }
}
</script>



  
  
  
  
  
  








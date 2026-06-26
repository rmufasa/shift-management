<template>
    <div>
      <div class="radio-group">
        <span class="label">Ano:</span>
        <label v-for="i in 3" :key="'ano-' + i" class="radio-button">
          <span class="radio-label">{{ i }}</span>
          <input
            type="radio"
            v-model="selectedYear"
            :value="i"
            @change="emitRadio"
          />
          <span class="radio-circle"></span>
        </label>
      </div>
  
      <div class="radio-group">
        <span class="label">Semestre:</span>
        <label v-for="i in 2" :key="'semestre-' + i" class="radio-button">
          <span class="radio-label">{{ i }}</span>
          <input
            type="radio"
            v-model="selectedSemester"
            :value="i"
            @change="emitRadio"
          />
          <span class="radio-circle"></span>
        </label>
      </div>
    </div>
</template>
  
<script>
export default {
    data() {
        return {
            selectedYear: null,
            selectedSemester: null,
        };
    },
    methods: {
        emitRadio() {
            this.$emit( 'radio-changed', {
                year: this.selectedYear,
                semester: this.selectedSemester,
            });
        },
    },
};
</script>
  
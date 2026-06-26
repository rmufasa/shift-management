<template>
    <div class="main-container">
      <TheStudentSidebar />
  
      <!-- Lado esquerdo: header + schedule -->
      <div class="left-section">
        <div class="header">
          <div class="welcome-logo-2"></div>
          <h1 class="student-title">Horário Universitário</h1>
        </div>
  
        <div class="schedule-fullscreen-2">
          <TheSchedule :occupiedBlocks="scheduleBlocks" />
        </div>
      </div>
  
      <!-- Lado direito: escolha de ano/semestre -->
      <div class="right-side">
        <div class="page-content-right">
          <div class="year-box-2">
            <TheRadio @radio-changed="handleRadioChange" />
          </div>
        </div>
      </div>
      <TheBackArrow />
    </div>
  </template>
  
  
  <script>
  import TheStudentSidebar from '../components/TheStudentSidebar.vue';
  import TheBackArrow from '../components/TheBackArrow.vue';
  import TheSchedule from '../components/TheSchedule.vue';
  import TheRadio from '../components/TheRadio.vue';
  import { getScheduleYearSemester } from '../../src/api.js';
  
  export default {
    name: 'StudentGeneralSchedule',
    components: {
      TheStudentSidebar,
      TheBackArrow,
      TheSchedule,
      TheRadio
    },
    data() {
      return {
        selection: null,
        scheduleBlocks: []
      };
    },
    watch: {
      selection: {
        handler(newSel) {
          if (newSel && newSel.year && newSel.semester) {
            this.fetchSchedule(newSel.year, newSel.semester);
          }
        },
        deep: true,
        immediate: true
      }
    },
    methods: {
      handleRadioChange(sel) {
        this.selection = sel;
      },
      async fetchSchedule(year, semester) {
        try {
          const resp = await getScheduleYearSemester(year, semester);
          this.scheduleBlocks = resp;
        } catch (err) {
          console.error('Error loading schedule:', err);
        }
      }
    }
  };
  </script>
  
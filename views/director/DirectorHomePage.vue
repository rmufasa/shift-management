<template>
    <div class="main-container">
      <TheSidebar />
      <div class="left-section">
        <div class="year-box">
          <div class="welcome-logo"></div>
          <span class="welcome">Welcome!</span>
          <div class="welcome-letters-box">
            <TheRadio @radio-changed="handleRadioChange" />
          </div>
        </div>
  
        <div class="buttons-container">
          <TheButton :to="'/requests'">Ver Pedidos</TheButton>
          <TheButton :to="'/courses'">Ver UCS</TheButton>
          <TheButton :to="'/students'">Ver Alunos</TheButton>
        </div>
      </div>
  
      <div class="schedule-position">
        <TheSchedule :occupiedBlocks="scheduleBlocks" />
      </div>
    </div>
</template>

<script>
import TheSidebar from './../components/TheSidebar.vue';
import TheSchedule from './../components/TheSchedule.vue';
import TheButton from './../components/TheButton.vue';
import TheRadio from './../components/TheRadio.vue';
import { getScheduleYearSemester } from '../../src/api.js';

export default {
    name: 'DirectorHomePage',
    components: {
        TheSidebar,
        TheSchedule,
        TheButton,
        TheRadio
    },
    data() {
        return {
            selection: null,
			scheduleBlocks: [],
        };
    },
	watch: {
		selection: {
            handler( newSelection ) {
                if ( newSelection && newSelection.year && newSelection.semester ) {
                    this.fetchCourses( newSelection.year, newSelection.semester );
                }
            },
            deep: true,
			immediate: true
        }
	},
    methods: {
        handleRadioChange( selection ) {
            this.selection = selection;
        },
		async fetchCourses( year, semester ) {
            try {
                const response = await getScheduleYearSemester( year, semester );
                this.scheduleBlocks = response;
            } catch ( error ) {
                console.error( 'Error:', error );
            }
        }
    }
};
</script>
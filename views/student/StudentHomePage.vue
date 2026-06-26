<template>
	<TheStudentSidebar />
	<div class="wrapper">
		
		<div class="student-home">
			<div class="content-wrapper">
				<div class="header-section">
					<div class="logo-login-shorter"></div>
					<strong class="number-style">{{ studentNumber }}</strong>
				</div>

				<div class="schedule-position">
					<TheSchedule :occupiedBlocks="scheduleBlocks" />
				</div>
			</div>
		</div>

		<div class="left-student-section">
			<div class="container-student-home">
				<div class="simbol-student">
					<i class="fas fa-user fa-10x" style="color:blue"></i> <!-- This will display the user icon -->
				</div>
				<div class="student-information" v-if="student">
					<div>
						<strong>Nome:</strong> {{ student.name }}
					</div>
					<div>
						<strong>Número:</strong> {{ studentNumber }}
					</div>
					<div>
						<strong>Email:</strong> {{ student.email }}
					</div>
					<div v-if="student.specialStatus">
						<strong>Aluno com Estatuto</strong>
					</div>
				</div>
				<div v-else>
					<p>Loading student information...</p>
				</div>
			</div>
			<div class="student-button-container">
				<TheButton @click="$router.push('/studentrequests')">Pedidos</TheButton>
				<TheButton @click="$router.push('/studentgeneralschedule')">Horário Universitário</TheButton>
			</div>
		</div>
	</div>
</template>


<script>
import TheSchedule from '../components/TheSchedule.vue';
import TheStudentSidebar from '../components/TheStudentSidebar.vue';
import TheButton from '../components/TheButton.vue';
import { getScheduleStudent } from '../../src/api.js';
import Cookies from 'js-cookie';

export default {
	name: "StudentHomePage",
	components: {
		TheStudentSidebar,
		TheSchedule,
		TheButton
	},
	data() {
		return {
			scheduleBlocks: [],
			student: null,
			studentNumber: null,
		};
	},
	methods: {
		async fetchCourses() {
            try {
                const response = await getScheduleStudent( this.student.id );
                this.scheduleBlocks = response;
            } catch ( error ) {
                console.error( 'Error:', error );
            }
        }
	},
	mounted() {
		this.student = JSON.parse( Cookies.get( 'user' ) );
		if ( this.student ) {
			this.fetchCourses( this.student.id );
		} else {
			this.$router.push( '/login' );
		}
		this.studentNumber = this.student.email.split( '@' )[0];
	}
};
</script>
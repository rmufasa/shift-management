<template> 
  <div class="main-container">
    <TheSidebar />
    <TheBackArrow />
    <div class="entity-container">
      <div class="page-header">
        <div class="project-icon"></div>
        <h2 class="page-title">Alunos</h2>
      </div>

      <TheFilter
        type="aluno"
        :search="search"
        :sortBy="sortBy"
        :placeholder="'Pesquise um Aluno aqui...'"
        @update:search="search = $event"
        @update:sortBy="sortBy = $event"
      />

      <TheList
		type="aluno"
		:items="filteredAndSortedStudents"
		class="list-wrapper"
		@student-clicked="goToStudentPage"
	  />
    </div>
  </div>
</template>

<script>
import TheSidebar from './../components/TheSidebar.vue';
import TheFilter from "./../components/TheFilter.vue";
import TheList from "./../components/TheList.vue";
import TheBackArrow from './../components/TheBackArrow.vue';
import { getStudents, studentHasConflict, getCoursesById } from '../../src/api.js';

export default {
	name: "DirectorStudentsPage",
	components: {
		TheSidebar,
		TheFilter,
		TheList,
		TheBackArrow,
	},
	data() {
		return {
			search: "",
			sortBy: "estatuto",
			students: [],
		};
	},
	computed: {
		filteredAndSortedStudents() {
			let filtered = this.students.filter( ( student ) =>
				student.email.toLowerCase().includes( this.search.toLowerCase() )
			);

			let sorted = [...filtered];

			if ( this.sortBy === "estatuto" ) {
				sorted.sort( (a, b) => {
					if ( b.specialStatus !== a.specialStatus ) {
						return b.specialStatus - a.specialStatus;
					}
					return a.email.localeCompare( b.email );
				});
			} else if ( this.sortBy === "conflito" ) {
				sorted.sort( ( a, b ) => {
					if ( b.conflict !== a.conflict ) {
						return b.conflict - a.conflict;
					}
					return a.email.localeCompare( b.email );
				});
			} else if ( this.sortBy === "ano" ) {
				sorted.sort( ( a, b ) => {
					// Sort by year ( older first )
					if ( a.course.year !== b.course.year ) {
						return b.course.year - a.course.year;
					}
					// If same year, sort by semester (2º first)
					if ( a.course.semester !== b.course.semester ) {
						return b.course.semester - a.course.semester;
					}
					// Fallback to alphabetical
					return a.email.localeCompare( b.email );
				});
			} else if ( this.sortBy === "email" ) {
				sorted.sort( ( a, b ) => a.email.localeCompare( b.email ) );
			}

			return sorted;
		},
	},
	methods: {
		async getStudentsNormalized() {
			try {
				const response = await getStudents();
				const updatedStudents = await Promise.all(
					response.map( async ( student ) => {
						const hasConflict = await studentHasConflict( student.id );
						const lastCourseId = student.enrolled.at( -1 );
						const course = await getCoursesById( lastCourseId );

						return {
							...student,
							conflict: hasConflict,
							course: {
								year: course.year,
								semester: course.semester,
							},
						};
					})
				);
				this.students = updatedStudents;
			} catch ( error ) {
				console.error( "Error getting students:", error );
			}
		},
		
		goToStudentPage(student) {
			this.$router.push({ name: 'DirectorStudentPage', params: { id: student.id } });
		}
	},
	mounted() {
		this.getStudentsNormalized();
	},
};
</script>



  
  
  
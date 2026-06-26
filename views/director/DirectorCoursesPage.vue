<template> 
    <div class="main-container">
      <TheSidebar />
      <TheBackArrow />
      <div class="entity-container">
        <div class="page-header">
          <div class="project-icon"></div>
          <h2 class="page-title">UCS</h2>
        </div>
  
        <TheFilter
          type="uc"
          :search="search"
          :sortBy="sortBy"
          :placeholder="'Pesquise uma UC aqui...'"
          @update:search="search = $event"
          @update:sortBy="sortBy = $event"
        />
  
        <TheList
			type="uc"
			:items="filteredCourses"
			class="list-wrapper"
			@select="goToCourse"
		/>

      </div>
    </div>
</template>
  
<script>
import TheSidebar from './../components/TheSidebar.vue';
import TheFilter from "./../components/TheFilter.vue";
import TheList from "./../components/TheList.vue";
import TheBackArrow from './../components/TheBackArrow.vue';
import { getCourses } from '../../src/api.js';

export default {
	name: "DirectorCoursesPage",
	components: {
		TheSidebar,
		TheFilter,
		TheList,
		TheBackArrow,
	},
	data() {
		return {
			search: "",
			sortBy: '1',
			courses: [],
		};
	},
	computed: {
		filteredCourses() {
			const year = this.courses.filter( ( uc ) => uc.year == this.sortBy );
			
			let filtered = year.filter( ( uc ) =>
				uc.name.toLowerCase().includes( this.search.toLowerCase() )
			);

			let sorted = [...filtered];


			sorted.sort( ( a, b ) => {
				// If same year, sort 1º semestre first
				if ( a.semester != b.semester ) {
					return a.semester - b.semester ;
				}

				return a.name.localeCompare( b.name );
			});

			return sorted;
		},
	},
	methods: {
		async getCoursesNormalized() {
			try {
				const response = await getCourses();
				this.courses = response;
			} catch ( error ) {
				console.error( "Error getting courses:", error );
			}
		},
		goToCourse(course) {
			this.$router.push(`/director/courses/${course.id}`);
		},
	},
	mounted() {
		this.getCoursesNormalized();
	},
};
</script>
  
  
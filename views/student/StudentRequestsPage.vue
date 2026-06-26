<template>
  <div class="main-container">
    <TheStudentSidebar />
    <TheBackArrow />

    <div class="entity-container">
      <div class="page-header">
        <div class="project-icon"></div>
        <h2 class="page-title">Pedidos</h2>
      </div>

      <TheFilter
        type="pedido"
        :search="search"
        :sortBy="sortBy"
        placeholder="Pesquise um Pedido aqui..."
        @update:search="search = $event"
        @update:sortBy="sortBy = $event"
      />


      <TheList
        type="pedido"
        :items="filteredPedidos"
        :shifts="shifts"
        :courses="courses"
        class="list-wrapper"
        @select="goToRequest"
      />
    </div>

    <TheCreateRequest />
  </div>
</template>

<script>
import TheStudentSidebar   from '../components/TheStudentSidebar.vue';
import TheBackArrow        from '../components/TheBackArrow.vue';
import TheFilter           from '../components/TheFilter.vue';
import TheList             from '../components/TheList.vue';
import TheCreateRequest    from '../components/TheCreateRequest.vue';
import { getRequests, getShifts, getCourses } from '../../src/api.js';
import Cookies             from 'js-cookie';

export default {
  name: 'StudentRequestsPage',
  components: {
    TheStudentSidebar,
    TheBackArrow,
    TheFilter,
    TheList,
    TheCreateRequest
  },
  data() {
    return {
      search: '',
      sortBy: 'answeredFirst',
      allShiftRequests: [],
      shifts: [],
      courses: []
    };
  },
  computed: {
    myRequests() {
      const userId = String(JSON.parse(Cookies.get('user') || '{}').id);
      return this.allShiftRequests.filter(r => String(r.studentId) === userId);
    },
    filteredPedidos() {
      const term = this.search.toLowerCase();

      let list = this.myRequests.filter(r => {
        const shift = this.shifts.find(s => String(s.id) === String(r.shiftId));
        if (!shift) return false;
        const course = this.courses.find(c => String(c.id) === String(shift.courseId));
        const abbr = course ? course.abbreviation.toLowerCase() : '';
        return abbr.includes(term);
      });

      if (this.sortBy === 'answeredFirst') {
        list.sort((a, b) =>
          (a.hasResponse === b.hasResponse) ? 0 : (a.hasResponse ? -1 : 1)
        );
      } else {
        list.sort((a, b) =>
          (a.hasResponse === b.hasResponse) ? 0 : (a.hasResponse ? 1 : -1)
        );
      }
      return list;
    }
  },
  methods: {
    async loadData() {
      try {
        const { shiftRequests } = await getRequests();
        this.allShiftRequests = shiftRequests;
        this.shifts  = await getShifts();
        this.courses = await getCourses();
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      }
    },
    goToRequest(request) {
      this.$router.push({ name: 'StudentRequestDetail', params: { id: request.id } });
    }
  },
  mounted() {
    this.loadData();
  }
};
</script>

  
  
  
  
  
  
  
  
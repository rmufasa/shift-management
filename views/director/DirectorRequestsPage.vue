<template>
	<div class="main-container">
	  <TheSidebar />
	  <TheBackArrow />
  
	  <div class="entity-container">
		<div class="page-header">
		  <div class="project-icon"></div>
		  <h2 class="page-title">Pedidos</h2>
		</div>
  
		<TheFilter
		  type="pedido-diretor"
		  :search="search"
		  :sortBy="sortBy"
		  placeholder="Pesquise um Pedido aqui..."
		  @update:search="search = $event"
		  @update:sortBy="sortBy = $event"
		/>
  
		<TheList
		  type="pedido-diretor"
		  :items="filteredPedidos"
		  class="list-wrapper"
		  @select="goToRequest"
		/>
	  </div>
	</div>
  </template>
  
  <script>
  import TheSidebar   from '../components/TheSidebar.vue'
  import TheBackArrow from '../components/TheBackArrow.vue'
  import TheFilter    from '../components/TheFilter.vue'
  import TheList      from '../components/TheList.vue'
  import { getRequests, getStudents, getTeachers } from '../../src/api.js'
  
  export default {
	name: 'DirectorRequestsPage',
	components: { TheSidebar, TheBackArrow, TheFilter, TheList },
	data() {
	  return {
		search: '',
		sortBy: 'classroomId',
		pedidos: []
	  }
	},
	computed: {
	  filteredPedidos() {
		const term = this.search.toLowerCase()
  
		// filtra por email do remetente
		let list = this.pedidos.filter(p =>
		  p.senderEmail.toLowerCase().includes(term)
		)
  
		// ordenação por sala (classroomId) ou turno (shiftId)
		if (this.sortBy === 'classroomId') {
		  list.sort((a, b) => {
			if (a.classroomId != null && b.classroomId == null) return -1
			if (a.classroomId == null && b.classroomId != null) return 1
			if (a.classroomId != null && b.classroomId != null)
			  return String(a.classroomId).localeCompare(String(b.classroomId))
			return 0
		  })
		} else {
		  list.sort((a, b) => {
			if (a.shiftId != null && b.shiftId == null) return -1
			if (a.shiftId == null && b.shiftId != null) return 1
			if (a.shiftId != null && b.shiftId != null)
			  return String(a.shiftId).localeCompare(String(b.shiftId))
			return 0
		  })
		}
  
		return list
	  }
	},
	methods: {
	  async getRequestsNormalized() {
		try {
		  const { classroomRequests, shiftRequests } = await getRequests()
		  const [students, teachers] = await Promise.all([
			getStudents(),
			getTeachers()
		  ])
		  const stuMap = Object.fromEntries(students.map(s => [String(s.id), s.email]))
		  const teaMap = Object.fromEntries(teachers.map(t => [String(t.id), t.email]))
  
		  this.pedidos = [
			...classroomRequests.map(r => ({
			  ...r,
			  tipo: 'Aula',
			  senderEmail: teaMap[String(r.teacherId)] || '—'
			})),
			...shiftRequests.map(r => ({
			  ...r,
			  tipo: 'Turno',
			  senderEmail: stuMap[String(r.studentId)] || '—'
			}))
		  ]
		} catch (err) {
		  console.error('Erro ao obter pedidos:', err)
		}
	  },
	  goToRequest(item) {
		this.$router.push({ name: 'DirectorRequestDetail', params: { id: item.id } })
	  }
	},
	mounted() {
	  this.getRequestsNormalized()
	}
  }
  </script>
  
  
  
  
  
  
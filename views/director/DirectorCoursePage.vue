<template>
  <div class="main-container">
    <TheSidebar />
    
    <!-- Modal Overlay -->
    <div v-if="showModal" class="modal-overlay">
        <div class="modal-content">
            <div class="modal-back-arrow">
                <TheBackArrowModal @click="closeModal" />
            </div>

            <input
                v-model="searchQuery"
                type="text"
                placeholder="Procurar Aluno..."
                class="search-bar"
            />

            <div class="modal-header">
                <span class="modal-header-left">NªALUNO</span>
                <span class="modal-header-right">SITUAÇÃO</span>
            </div>

            <div class="modal-scrollable">
                <div v-if="filteredStudents.length > 0" class="modal-student-list">
                    <div
                        v-for="(item, index) in paginatedStudents"
                        :key="index"
                        class="course-item"
                        @click="handleStudentClick(item)"
                    >
                    <div class="student-info">
                        <span>{{ item.email }}</span>
                        <div class="status-tags">
                            <span v-if="item.specialStatus" class="tag status-tag">Estatuto</span>
                            <span v-if="item.hasConflict" class="tag conflict-tag">Conflito</span>
                        </div>
                    </div>
                    </div>


                </div>

                <p class="text" v-else>Nenhum Aluno encontrado.</p>
            </div>

            <div class="pagination-controls">
                <button :disabled="currentStudentPage === 1" @click="currentStudentPage--"><</button>
                <span class="text">Página {{ currentStudentPage }} de {{ studentTotalPages }}</span>
                <button :disabled="currentStudentPage === studentTotalPages" @click="currentStudentPage++">></button>
            </div>    
        </div>
    </div>

    <!-- Shifts Modal Overlay -->
    <div v-if="showShiftsModal" class="modal-overlay">
        <div class="modal-content">
            <div class="modal-back-arrow">
                <TheBackArrowModal @click="showShiftsModal = false" />
            </div>

            <div class="modal-header">
                <span class="modal-header-left">T/PL</span>
                <span class="modal-header-middle">ALUNOS/CAPACIDADE</span>
                <span class="modal-header-right">PERCENTAGEM</span>
            </div>
            <div class="modal-scrollable">
                <div class="shift-list-2">
                        <div
                            v-for="(shift, idx) in paginatedShifts"
                            :key="shift.id || idx"
                            class="shift-item-2"
                            >
                            <label
                                :for="'shift-' + (shift.id || idx)"
                                :class="['shift-label']"

                            >
                                <span class="shift-name">{{ shift.name }}</span>

                                <span class="shift-occupancy">
                                    {{ shift.totalStudentsRegistered }}/{{ shift.classroom.capacity }}
                                </span>

                                <span
                                    class="shift-percentage"
                                    :class="{
                                        'under': shift.classroom.capacity && shift.totalStudentsRegistered < shift.classroom.capacity,
                                        'over': shift.classroom.capacity && shift.totalStudentsRegistered >= shift.classroom.capacity
                                    }"
                                >
                                    {{
                                        shift.classroom.capacity
                                            ? Math.round((shift.totalStudentsRegistered / shift.classroom.capacity) * 100)
                                            : 0
                                    }}%
                                </span>
                            </label>
                        </div>
                </div>
            </div>
            <div class="pagination-controls">
                <button :disabled="currentShiftPage === 1" @click="currentShiftPage--"><</button>
                <span class="text">Página {{ currentShiftPage }} de {{ shiftTotalPages }}</span>
                <button :disabled="currentShiftPage === shiftTotalPages" @click="currentShiftPage++">></button>
            </div>

        </div>
    </div>


    <div class="page-content-left">
      <div class="header">
        <div class="welcome-logo-2"></div>
        <h1 class="student-title" v-if="course">{{ course.name }}</h1>
      </div>

     <div class="schedule-fullscreen-2">
         <TheSchedule :occupiedBlocks="scheduleBlocks" />
     </div>
    </div>

    <div class="right-side">
        <TheBackArrow />
        <div class="page-content-right button-group">
            <TheButton @click="handleViewEnrolled">Ver Inscritos</TheButton>
            <TheButton @click="handleChangeRoom">Mudar Sala</TheButton>
            <TheButton @click="handleViewShifts">Ver Turnos</TheButton>
        </div>
        <div v-if="showClassroomOverlay" class="overlay-box-2">
            <h2>Mudar Sala</h2>

            <div class="form-group">
                <label for="shiftSelect">Turno</label>
                <select v-model="selectedShiftId" id="shiftSelect">
                    <option v-for="shift in this.shifts" :key="shift.id" :value="shift.id">
                        {{ shift.name }}
                    </option>
                </select>
            </div>

            <div class="form-group">
            <label for="classroomSelect">Sala</label>
                <select v-model="selectedClassroomId" id="classroomSelect">
                    <option v-for="classroom in allClassrooms" :key="classroom.id" :value="classroom.id">
                        {{ classroom.name }}
                    </option>
                </select>
            </div>

            <div class="shift-buttons">
                <TheSmallButton @click="changeClassroom">Mudar Sala</TheSmallButton>
                <TheSmallButton @click="closeClassroomOverlay">Cancelar</TheSmallButton>
            </div>
        </div>
    </div>
  </div>
</template>




<script>
import TheSidebar from './../components/TheSidebar.vue';
import TheButton from './../components/TheButton.vue';
import TheSmallButton from './../components/TheSmallButton.vue';
import TheSchedule from './../components/TheSchedule.vue';
import TheBackArrow from './../components/TheBackArrow.vue';
import TheBackArrowModal from './../components/TheBackArrowModal.vue';
import TheRadio from './../components/TheRadio.vue';
import TheList from './../components/TheList.vue';
import { getStudentShiftsofCourse, getCourses, getScheduleCourse, getCourseStudents, studentHasConflict, updateShiftClassroom, getAllClassrooms } from './../../src/api.js';

export default {
    name: 'DirectorCoursePage',
    components: {
        TheSidebar,
        TheButton,
        TheSchedule,
        TheBackArrow,
        TheRadio,
        TheList,
        TheBackArrowModal,
        TheSmallButton,
    },
    data() {
        return {
            courseId: null,
            course: null,
            scheduleBlocks: [],
            showModal: false,
            enrolledStudents: [],
            searchQuery: '',
            showShiftsModal: false,
            shifts: [],
            studentsPerPage: 10,
            currentStudentPage: 1,
            shiftsPerPage: 10,
            currentShiftPage: 1,
            showClassroomOverlay: false,
            selectedShiftId: null,
            selectedClassroomId: null,
            allClassrooms: [], 
        };
    },
    async created() {
        this.courseId = this.$route.params.id;
        this.fetchCourseData();
    },
    methods: {
        async fetchCourseData() {
            try {
                const response = await getScheduleCourse(this.courseId);
                console.log("Schedule Course Response:", response); // <-- Add this line

                this.course = response.course;
                this.scheduleBlocks = [{
                    course: response.course,
                    shifts: response.shifts,
                }];
            } catch (error) {
                console.error('Error:', error);
            }
        },
        async fetchClassrooms() {
            try {
                this.allClassrooms = await getAllClassrooms();
            } catch (error) {
                console.error("Failed to fetch classrooms:", error);
            }
        },

        closeModal() {
            this.showModal = false;
        },

        closeClassroomOverlay() {
            this.showClassroomOverlay = false;
        },

        async handleViewEnrolled() {
            try {
                const courseIdNumber = this.courseId;
                const response = await getCourseStudents(courseIdNumber);

                const studentsWithConflicts = await Promise.all(
                    response.map(async (student) => {
                        const hasConflict = await studentHasConflict(student.id);
                        return {
                            ...student,
                            hasConflict,
                        };
                    })
                );

                this.enrolledStudents = studentsWithConflicts;
                this.showModal = true;
            } catch (error) {
                console.error('Failed to fetch enrolled students or conflicts:', error);
            }
        },

        async handleChangeRoom() {
            await this.fetchClassrooms();

            // Fetch shifts to populate the shift dropdown
            try {
                const response = await getScheduleCourse(this.courseId);
                this.shifts = response.shifts || [];
            } catch (error) {
                console.error('Failed to fetch shifts for classroom change:', error);
            }

            this.selectedShiftId = null;
            this.selectedClassroomId = null;
            this.showClassroomOverlay = true;
        },


        async changeClassroom() {
            try {
                if (!this.selectedShiftId || !this.selectedClassroomId) {
                    alert("Selecione um turno e uma sala.");
                    return;
                }
                await updateShiftClassroom(this.selectedShiftId, this.selectedClassroomId);
                alert("Sala atualizada com sucesso!");
                this.showClassroomOverlay = false;
                await this.fetchCourseData(); // refresh schedule
            } catch (error) {
                console.error("Erro ao mudar sala:", error);
                alert("Erro ao mudar sala.");
            }
        },


        handleViewShifts() {
            try {
                this.shifts = this.scheduleBlocks[0]?.shifts || []
                this.showShiftsModal = true;
            } catch (error) {
                console.error('Failed to fetch shifts:', error);
            }
        },
        handleStudentClick(student) {
            this.$router.push({ name: 'DirectorStudentPage', params: { id: student.id } });
        }
    },
    computed: {
        filteredStudents() {
            if (!this.searchQuery) return this.enrolledStudents;
            const query = this.searchQuery;
            return this.enrolledStudents.filter(item =>
            item.email.includes(query)
            );
        },
        studentTotalPages() {
            return Math.ceil(this.filteredStudents.length / this.studentsPerPage);
        },
        shiftTotalPages() {
            return Math.ceil(this.shifts.length / this.shiftsPerPage);
        },
        paginatedStudents() {
            const start = (this.currentStudentPage - 1) * this.studentsPerPage;
            const end = start + this.studentsPerPage;
            return this.filteredStudents.slice(start, end);
        },
        paginatedShifts() {
            const start = (this.currentShiftPage - 1) * this.shiftsPerPage;
            const end = start + this.shiftsPerPage;
            return this.shifts.slice(start, end);
        },
        

    },

};
</script>

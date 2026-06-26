<template>
  <div class="main-container">
    <TheSidebar />
    

    <div class="page-content-left">
      <div class="header">
        <div class="welcome-logo-2"></div>
        <h1 class="student-title" v-if="studentNumber">{{ studentNumber }}</h1>
      </div>

     <div class="schedule-fullscreen-2">
         <TheSchedule :occupiedBlocks="scheduleBlocks" />
     </div>
    </div>

    <div class="right-side">
        <TheBackArrow />
        <div class="page-content-right">
            <div class="upper-buttons">
                <TheSmallButton @click="showOverlay('manual')">Inscrição Manual</TheSmallButton>
            </div>
            <div class="lower-info">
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
							<div v-if="Object.keys(this.conflictsMessage).length > 0" class="error-msg">
								<div v-for="(conflict, conflictId) in this.conflictsMessage" :key="conflictId">
									{{ conflict }}
								</div>
							</div>
                        </div>
                        <div v-else>
                            <p>Loading student information...</p>
                        </div>
                    </div>
            </div>
        </div>


        <div v-if="activeOverlay === 'manual'" class="overlay-box">
            <h2>Inscrição Manual</h2>
            <div class="radio-wrapper">
                <TheRadio @radio-changed="handleRadioChange" />
            </div>

            <div class="uc-strip">
                <h2>UCs</h2>
            </div>
            
            <input
                v-model="searchQuery"
                type="text"
                placeholder="Procurar UC..."
                class="search-bar"
                />

            <div v-if="coursesList.length > 0" class="course-list">
                <div
                    v-for="(item, index) in filteredCourses"
                    :key="index"
                    class="course-item"
                    @click="handleCourseClick(item)"
                >
                    {{ item.course.abbreviation }}
                </div>
            </div>


            <p class="text" v-else>Selecione um ano/semestre para ver as UCs.</p>
			<p v-if="this.capacityError" class="error-msg">{{ this.capacityError }}</p>
            <div class="shift-buttons">
				<TheSmallButton :disabled="loading" @click="publishSchedule">
					<span v-if="!loading">Publicar Horário</span>
					<span v-else>Publicando...</span>
				</TheSmallButton>
            	<TheSmallButton @click="closeOverlay">Cancelar</TheSmallButton>
            </div>
        </div>

        <!-- Shift selection overlay -->
        <div v-if="showShiftsOverlay" class="overlay-box">
            <h2>{{ selectedCourse?.course?.abbreviation }}</h2>
            <div class="overlay-content">
                <div class="shift-list">
                    <div
                        v-for="(shift, idx) in selectedCourse.shifts"
                        :key="shift.id || idx"
                        class="shift-item"
                        >
                        <input
                            type="checkbox"
                            :id="'shift-' + (shift.id || idx)"
							:checked="isChecked(shift.id)"
							@change="onShiftToggle(shift, selectedCourse.course, $event)"
                        />
                        <label
                            :for="'shift-' + (shift.id || idx)"
                            :class="'shift-label'"
                        >
                            <span class="shift-name">{{ shift.name }}</span>

                            <span class="shift-occupancy">
                                {{ shift.totalStudentsRegistered }}/{{ shift.classroomCapacity }}
                            </span>

                            <span
                                class="shift-percentage"
                                :class="{
                                    'under': shift.classroomCapacity && shift.totalStudentsRegistered < shift.classroomCapacity,
                                    'over': shift.classroomCapacity && shift.totalStudentsRegistered >= shift.classroomCapacity
                                }"
                            >
                                {{
                                    shift.classroomCapacity
                                        ? Math.round((shift.totalStudentsRegistered / shift.classroomCapacity) * 100)
                                        : 0
                                }}%
                            </span>
                        </label>
                    </div>
                </div>
				<p v-if="this.errorActivate" class="error-msg">{{ this.error }}</p>
                <div class="shift-buttons">
                    <TheSmallButton @click="confirmShifts(selectedCourse.course)">Confirmar</TheSmallButton>
					<TheSmallButton @click="closeShiftsOverlay()">Cancelar</TheSmallButton>
                </div>
            </div>
        </div>


    </div>


  </div>
</template>

<script>
import TheSidebar from './../components/TheSidebar.vue';
import TheSmallButton from './../components/TheSmallButton.vue';
import TheSchedule from './../components/TheSchedule.vue';
import TheBackArrow from './../components/TheBackArrow.vue';
import TheRadio from './../components/TheRadio.vue';
import { getStudentsById, getScheduleYearSemester, getShiftsClassroom, getScheduleStudent, 
	updateSchedule, getCoursesById, getStudentConflicts, deleteConflict } from './../../src/api.js';

export default {
	name: 'DirectorStudentPage',
	components: {
		TheSidebar,
		TheSmallButton,
		TheSchedule,
		TheBackArrow,
		TheRadio,
	},
	props: ['id'],
	data() {
		return {
			student: null,
			selection: null,
			scheduleBlocks: [], // -> schedule (display)
			original: [], // -> original schedule
			studentNumber: null,
			activeOverlay: null,
			coursesList: [],
			selectedCourse: null,
			showShiftsOverlay: false, 
			selectedShifts: [], // -> 2º overlay temp shift ids
			blocksTemp: [], // copy of the schedule before the 2 º overlay
			loading: false,
			error: '',
			errorActivate: false,
			capacityError: '',
			searchQuery: '',
			conflictsMessage: {}, // -> messages
			conflicts: [] 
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
		async initialize() {
			try {
				await this.created();
				if (this.student) {
					await this.fetchSchedule();
					this.conflicts = await getStudentConflicts(this.id);
					await this.messagesConflicts();
				}
			} catch (err) {
				console.error('Initialization error:', err);
			}
		},
		async created() {
			try {
				const studentData = await getStudentsById(this.id);
				this.student = studentData;
				this.studentNumber = studentData.email.split('@')[0];

			} catch (err) {
				this.error = 'Failed to load student.';
			console.error(err);
			} finally {
				this.loading = false;
			}
		},
		handleRadioChange( selection ) {
			this.selection = selection;
		},
		async fetchCourses( year, semester ) {
			try {
				const response = await getScheduleYearSemester( year, semester );
				this.coursesList = response; 
			} catch ( error ) {
				console.error( 'Error:', error );
			}
		},
		showOverlay(type) {
			this.activeOverlay = type;
		},
		closeOverlay() { // -> close 1º overlay
			this.scheduleBlocks = JSON.parse(JSON.stringify(this.original));
			this.activeOverlay = null;
			this.selectedShifts = [];
			this.selectedCourse = null;
			this.capacityError = '';
		},
		async handleCourseClick(item) {
			this.selectedCourse = item;

			// Try to restore unconfirmed shifts for this course
			this.selectedShifts = this.scheduleBlocks
				.filter(block => block.course.id == item.course.id)
				.flatMap(block => block.shifts.map(shift => shift.id));

			// copy
			this.blocksTemp = JSON.parse(JSON.stringify(this.scheduleBlocks));
			// Fetch classroom data for each shift in the selected course
			for (const shift of item.shifts) {
				try {
					const classroom = await getShiftsClassroom(shift.id);
					shift.classroomCapacity = classroom.capacity;
				} catch (error) {
					shift.classroomCapacity = 0; // fallback
				}
			}
			this.showShiftsOverlay = true;
		},
		restoreState() {
			this.scheduleBlocks = JSON.parse(JSON.stringify(this.blocksTemp));
		},
		closeShiftsOverlay() { // -> 2º overlay close
			this.showShiftsOverlay = false;
			this.restoreState();
			this.selectedCourse = null;
			this.selectedShifts = [];
			this.errorActivate = false;
			this.error = '';
		},
		isChecked(shiftId) {
			return this.scheduleBlocks
				.flatMap(block => block.shifts)
				.some(shift => shift.id == shiftId);
		},
		validateCourseShifts(courseId) {
			const courseBlock = this.scheduleBlocks.find(block => block.course.id == courseId);

			if (!courseBlock) {
				return true;
			}

			const shifts = courseBlock.shifts;

			if (shifts.length === 1) {
				throw new Error(`Apenas um turno escolhido — pelo menos T e PL são necessários.`);
			}

			const tShifts = shifts.filter(shift => shift.type === 'T');
			const plShifts = shifts.filter(shift => shift.type === 'PL');

			if (tShifts.length > 1) {
				throw new Error(`Há mais que um turno "T" escolhido.`);
			}

			if (plShifts.length > 1) {
				throw new Error(`Há mais que um turno "PL" escolhido.`);
			}

			return true;
		},
		confirmState() {
			this.blocksTemp = JSON.parse(JSON.stringify(this.scheduleBlocks));
		},
		confirmShifts(course) { // 2º overlay confirm
			const courseId = course.id
			if (!this.selectedCourse) return;
			try {
				this.validateCourseShifts(courseId)
				this.errorActivate = false;
				this.error = '';
			} catch (err) {
				this.errorActivate = true;
				this.error = err.message;
				return
			}
			this.confirmState()
			this.showShiftsOverlay = false;
			this.selectedCourse = null;
			this.selectedShifts = [];
		},
		verifyCapacity() {
			try {
				this.scheduleBlocks.forEach(course => {
					course.shifts.forEach(shift => {
						const classroomCapacity = shift.classroom.capacity;
						const totalStudentsRegistered = shift.totalStudentsRegistered;

						if (totalStudentsRegistered >= classroomCapacity) {
	
							throw new Error(`Capacity exceeded for classroom. ` +
							`Shift ${shift.name} has ${totalStudentsRegistered} students registered, but the classroom can only hold ${classroomCapacity}.`);
						}
					});
				});
			} catch (error) {
				console.error('Error verifying room capacity:', error);
				throw error;
			}
		},
		async verifyConflicts() {
			try {
				this.student = await getStudentsById(this.id);
				const enrolledCourses = this.student.enrolled;

				for (const conflict of this.conflicts) {
					const allCoursesEnrolled = conflict.courseIDs.every(courseId =>
						enrolledCourses.includes(courseId)
					);

					if (allCoursesEnrolled) {
						await deleteConflict(conflict.id);
						this.conflicts = this.conflicts.filter(c => c.id != conflict.id);
						delete this.conflictsMessage[conflict.id];
					}
				}
			} catch (error) {
				console.error("Error checking/removing conflicts:", error);
			}
		},
		async publishSchedule() { // confirm 1º overlay
			if (this.loading) return;
			this.loading = true;
			this.error = null;

			await this.$nextTick();
			try {
					this.verifyCapacity();
			} catch (error) {
				this.capacityError = error;
				this.loading = false;
				return;
			}
			try {
				this.capacityError = '';
				await updateSchedule(this.id, this.scheduleBlocks);
				await this.verifyConflicts();
				await this.fetchSchedule();
			} catch (error) {
				console.log(error);
				this.error = "Erro ao publicar horário.";
			} finally {
				this.loading = false;
				this.activeOverlay = null;
				this.selectedShifts = []; 
				this.selectedCourse = null;
			}
		},
		async fetchSchedule() {
			try {
				const response = await getScheduleStudent(this.id);
				this.scheduleBlocks = JSON.parse(JSON.stringify(response));
				this.original = response;
			} catch ( error ) {
				console.error( 'Error:', error );
			}
		},
		onShiftToggle(shift, course, event) {
			const courseId = course.id;
			const shiftId = shift.id;

			const existingBlock = this.scheduleBlocks.find(block => block.course.id == courseId);
			if (event.target.checked) {
				// Add shift to existing course block or create a new one
				if (existingBlock) {
					const alreadyAdded = existingBlock.shifts.some(s => s.id == shiftId);
					if (!alreadyAdded) {
						existingBlock.shifts.push({ ...shift });
						this.selectedShifts.push(shiftId)
					}
				} else {
					this.scheduleBlocks.push({
						course: { ...course },
						shifts: [{ ...shift }]
					});
				}
			} else {
				// Remove shift from course block
				if (existingBlock) {
					existingBlock.shifts = existingBlock.shifts.filter(s => s.id != shiftId);

					// If no shifts left for the course, store in objTemp and remove the block
					if (existingBlock.shifts.length === 0) {
						// Save to objTemp
						if (!this.objTemp) this.objTemp = {};
						this.objTemp[courseId] = { ...existingBlock };
						this.selectedShifts.splice(shiftId, 1);
						// Remove from scheduleBlocks
						this.scheduleBlocks = this.scheduleBlocks.filter(block => block.course.id != courseId);
					}
				}
			}
		},
		async messagesConflicts() {
			try {
				if (!this.conflicts) return;

				this.conflictsMessage = {};

				for (const conflict of this.conflicts) {
					let array = [];

					for (const courseId of conflict.courseIDs) {
						const courses = await getCoursesById(courseId);
						const msg = `${courses.abbreviation} do ${courses.year}º ano ${courses.semester}º semestre`;
						array.push(msg);
					}

					let msg = "Conflito entre: ";
					array.forEach((name, index) => {
						msg += index === array.length - 1 ? name : name + " e ";
					});

					this.conflictsMessage[conflict.id] = msg;
				}
			} catch (error) {
				console.log(error);
			}
		}
	},
	computed: {
		filteredCourses() {
			if (!this.searchQuery) return this.coursesList;
			const query = this.searchQuery.toLowerCase();
			return this.coursesList.filter(item =>
			item.course.abbreviation.toLowerCase().includes(query)
			);
		},
	},
	mounted() {
		this.initialize();
	}
};
</script>
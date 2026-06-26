import axios from 'axios'

/*
===============================================================================

	API

===============================================================================
*/

const API = axios.create( {
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
		"Access-Control-Allow-Credentials" : "true",
		"Access-Control-Allow-Origin": "*",
		"Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type, Authorization",
	},
	baseURL: '/api',
	responseType: 'json',
	withCredentials: true
} )

//#region //---- AUTH ----//
export async function getUser ( email, password ) {
	try {
		const students = await API.get( `/students?email=${ email }` );
		if ( students.data.length > 0 ) {
			const student = students.data[0];
			if ( student.password === password ) {
				return { ...student, role: 'student' };
			}
			else {
				throw new Error( "Invalid password" );
			}
		}

		const director = await API.get( `/directors?email=${ email }` );
		if ( director.data.length > 0 ) {
			const directorData = director.data[0];
			if ( directorData.password === password ) {
				return { ...directorData, role: 'director' };
			} else {
				throw new Error( "Invalid password" );
			}
		}

		throw new Error( "Invalid Email" );
	} catch ( error ) {
		console.error( 'Error fetching user:', error );
		throw error;
	}
}
//#endregion

//#region //---- STUDENTS ----//
export async function getStudents() {	
	try {
		const response = await API.get( '/students' )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching students:', error )
		throw error
	}
}

export async function getStudentsById( studentId ) {
	try {
		const response = await API.get( `/students/${ studentId }` )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching student:', error )
		throw error
	}
}

export async function getStudentShiftsofCourse( studentId, courseId ) {
	try {
		const allocationsRes = await API.get( `/allocations?studentId=${ studentId }` );
		const allocations = allocationsRes.data;


		const shiftPromises = allocations.map( a =>
			API.get( `/shifts/${ a.shiftId }` )
		);
		const shiftResponses = await Promise.all( shiftPromises );
		const shifts = shiftResponses.map( res => res.data );

		const courseShifts = shifts.filter( shift => shift.courseId === courseId );

		return courseShifts;
	} catch ( error ) {
		console.error( 'Error fetching student shifts:', error )
		throw error
	}
}

export async function studentHasConflict( studentId ) {
	try {
		const response = await API.get( `/conflicts?studentId=${ studentId }` );
		const conflicts = response.data;

		if ( conflicts.length > 0 ) {
			return true;
		} else {
			return false;
		}
	} catch ( error ) {
		console.error( 'Error fetching conflicts:', error )
		throw error
	}
}

export async function getStudentConflicts( studentId ) {
	try {
		const conflictsRes = await API.get(`/conflicts?studentId=${studentId}`);
		const conflicts = conflictsRes.data;
		return conflicts;
	} catch ( error ) {
		console.error( 'Error fetching conflicts:', error )
		throw error
	}
}
//#endregion

//#region //---- TEACHERS ----//
export async function getDirector() {
	try {
		const response = await API.get( '/directors' )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching directors:', error )
		throw error
	}
}

export async function getTeachers() {
	try {
		const response = await API.get( '/teachers' )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching teachers:', error )
		throw error
	}
}

export async function getTeachersById( teacherId ) {
	try {
		const response = await API.get( `/teachers/${teacherId}` )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching teacher:', error )
		throw error
	}
}
//#endregion

//#region //---- COURSERS ----//
export async function getCourses() {
	try {
		const response = await API.get( '/courses' )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching courses:', error )
		throw error
	}
}

export async function getDegrees () {
	try {
		const response = await API.get( '/degrees' )
		return response.data
	} catch ( error ) {	
		console.error( 'Error fetching degrees:', error )
		throw error
	}
}

export async function getCoursesById( courseId ) {
	try {
		const response = await API.get( `/courses/${courseId}` )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching course:', error )
		throw error
	}
}

export async function getCoursesShifts( courseId ) {
	try {
		const res = await API.get( `/shifts?courseId=${ courseId }` );
		return res.data;
	} catch ( error ) {
		console.error( 'Error fetching course shifts:', error )
		throw error
	}
}

export async function getCoursesYearSemester( year, semester ) {
	try {
		const response = await API.get( `/courses?year=${ year }&semester=${ semester }` )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching courses:', error )
		throw error
	}
}

export async function getCourseStudents(courseId) {
	try {
	  const res = await API.get('/students');
	  const allStudents = res.data;
	  const enrolledStudents = allStudents.filter(student =>
		student.enrolled.includes(courseId)
	  );
	  return enrolledStudents;
	} catch (error) {
	  console.error(`Failed to get students for course ${courseId}:`, error);
	  throw error;
	}
  }
  
//#endregion

//#region //---- SHIFTS ----//
export async function getShifts() {
	try {
		const response = await API.get( '/shifts' )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching shifts:', error )
		throw error
	}
}

export async function getShiftsById( shiftId ) {
	try {
		const response = await API.get( `/shifts/${ shiftId }` )
		return response.data
	} catch ( error ) {
		console.error( 'Error fetching shift:', error )
		throw error
	}
}

export async function getShiftsClassroom( shiftId ) {
	try {
		const res = await API.get( `/shifts/${ shiftId }` );
		const shift = res.data;
		const classroomRes = await API.get( `/classrooms/${ shift.classroomId }` );
		const classroom = classroomRes.data;
		return classroom;
	} catch ( error ) {
		console.error( 'Error fetching shift classroom:', error )
		throw error
	}
}
//#endregion

//#region //---- REQUESTS ----//
export async function getRequests() {
	const [classroomReqRes, shiftReqRes] = await Promise.all( [
		API.get( '/classroomRequests' ),
		API.get( '/shiftRequests' )
	] );
	
	return {
		classroomRequests: classroomReqRes.data,
		shiftRequests: shiftReqRes.data
	};
}

export async function createShiftRequest(requestData) {
	try {
		const response = await API.post('/shiftRequests', requestData);
		return response.data;
	} catch (error) {
		console.error('Error creating shift request:', error);
		throw error;
	}
}

export async function updateShiftClassroom(shiftId, classroomId) {
    try {
        const res = await API.get(`/shifts/${shiftId}`);
        const shift = res.data;

        if (!shift) {
            throw new Error(`Shift with ID ${shiftId} not found`);
        }

        await API.patch(`/shifts/${shiftId}`, {
            classroomId: classroomId
        });

    } catch (error) {
        console.error('Error updating shift classroom:', error);
        throw error;
    }
}

export async function updateShiftRequest(id, data) {
	const res = await API.patch(`/shiftRequests/${id}`, data);
	return res.data;
}

export async function updateClassroomRequest(id, data) {
	const res = await API.patch(`/classroomRequests/${id}`, data);
	return res.data;
}
//#endregion

//#region //---- CLASSROOMS ----//
export async function getAllClassrooms() {
    try {
		const response = await API.get( '/classrooms' )
		return response.data
	} catch ( error ) {	
		console.error( 'Error fetching classrooms:', error )
		throw error
	}
}
//#endregion

//#region //---- SCHEDULE ----//
export async function getScheduleYearSemester( year, semester ) {
	try {
		const courses = await getCoursesYearSemester( year, semester );

		const courseWithShiftsPromises = courses.map( async ( course ) => {
			const shiftsRes = await API.get( `/shifts?courseId=${ course.id }` );
			const shifts = shiftsRes.data;

			const shiftsWithDetails = await Promise.all(
				shifts.map( async ( shift ) => {

					const classroomRes = await API.get( `/classrooms/${ shift.classroomId }` );
					const classroom = classroomRes.data;

					const buildingRes = await API.get( `/buildings/${ classroom.buildingId }` );
					const building = buildingRes.data;

					return {
						...shift,
						classroom,
						building
					};
				})
			);

			return {
				course,
				shifts: shiftsWithDetails
			};
		});

		const coursesWithShifts = await Promise.all( courseWithShiftsPromises );
		return coursesWithShifts;

	} catch ( error ) {
		console.error( "Error fetching courses and shifts:", error );
		throw error;
	}
}

export async function getScheduleStudent(studentId) {
    try {
        const courses = await getCourses();
        const allocationsRes = await API.get(`/allocations?studentId=${studentId}`);
        const allocations = allocationsRes.data;
        const courseMap = new Map();

        for (const allocation of allocations) {
            const shiftRes = await API.get(`/shifts?id=${allocation.shiftId}`);
            const shift = shiftRes.data[0];
            const courseId = shift.courseId;

            const classroomRes = await API.get(`/classrooms/${shift.classroomId}`);
            const classroom = classroomRes.data;

            const buildingRes = await API.get(`/buildings/${classroom.buildingId}`);
            const building = buildingRes.data;

            const fullShift = {
                ...shift,
                classroom,
                building,
            };


            if (!courseMap.has(courseId)) {
                const course = courses.find((c) => c.id == courseId);
                courseMap.set(courseId, {
                    course,
                    shifts: [fullShift],
                });
            } else {
                courseMap.get(courseId).shifts.push(fullShift);
            }
        }

        return Array.from(courseMap.values());

    } catch (error) {
        console.error("Error fetching student schedule:", error);
        throw error;
    }
}

export async function getScheduleCourse(courseId) {
	try {
		// Get the course itself (optional, you can skip if you already have it)
		const courseRes = await API.get(`/courses/${courseId}`);
		const course = courseRes.data;

		// Get all shifts for this course
		const shiftsRes = await API.get(`/shifts?courseId=${courseId}`);
		const shifts = shiftsRes.data;

		// Get full details for each shift
		const shiftsWithDetails = await Promise.all(
			shifts.map(async (shift) => {
				const classroomRes = await API.get(`/classrooms/${shift.classroomId}`);
				const classroom = classroomRes.data;

				const buildingRes = await API.get(`/buildings/${classroom.buildingId}`);
				const building = buildingRes.data;

				return {
					...shift,
					classroom,
					building,
				};
			})
		);

		return {
			course,
			shifts: shiftsWithDetails,
		};
	} catch (error) {
		console.error("Error fetching course schedule:", error);
		throw error;
	}
}

export async function updateSchedule(studentId, newScheduleBlocks) {
    try {
        const allocationResponse = await API.get(`/allocations?studentId=${studentId}`);
        const studentAllocations = allocationResponse.data;

        const studentResponse = await API.get(`/students/${studentId}`);
        const student = studentResponse.data;

        const currentShiftIds = studentAllocations.map(allocation => allocation.shiftId);
        const shiftsToAdd = [];
        const shiftsToRemove = [];
        const newEnrolled = [...new Set(newScheduleBlocks.map(block => block.course.id))];

        newScheduleBlocks.forEach(block => {
            block.shifts.forEach(shift => {
                if (!currentShiftIds.includes(shift.id)) {
                    shiftsToAdd.push(shift.id);
                }
            });
        });

        studentAllocations.forEach(allocation => {
            const shiftExistsInNewBlocks = newScheduleBlocks.some(block =>
                block.shifts.some(shift => shift.id === allocation.shiftId)
            );

            if (!shiftExistsInNewBlocks) {
                shiftsToRemove.push(allocation.id);
            }
        });

        // Add new shifts
        if (shiftsToAdd.length > 0) {
            const newAllocations = shiftsToAdd.map(shift => ({
                id: generateUniqueId(),
                shiftId: shift,
                studentId: student.id
            }));

            for (const obj of newAllocations) {
                try {
                    await API.post('/allocations', obj);

                    // Increment the number of students registered in the shift
                    const shiftResponse = await API.get(`/shifts/${obj.shiftId}`);
                    const shift = shiftResponse.data;
                    shift.totalStudentsRegistered += 1;
                    await API.put(`/shifts/${shift.id}`, shift);

                } catch (error) {
                    console.error(`Error adding allocation for shift ${obj.shiftId}:`, error);
                }
            }
        }

        // Remove shifts
        if (shiftsToRemove.length > 0) {
            for (const id of shiftsToRemove) {
                try {
                    // First, get the allocation to find the shiftId
                    const allocationResponse = await API.get(`/allocations/${id}`);
                    const allocation = allocationResponse.data;

                    // Delete the allocation
                    await API.delete(`/allocations/${id}`);

                    // Decrement the number of students registered in the shift
                    const shiftResponse = await API.get(`/shifts/${allocation.shiftId}`);
                    const shift = shiftResponse.data;
                    shift.totalStudentsRegistered -= 1;
                    await API.put(`/shifts/${shift.id}`, shift);

                } catch (error) {
                    console.error(`Error removing allocation ${id}:`, error);
                }
            }
        }

        // Update student enrollment if needed
        if (newEnrolled.length > 0) {
            student.enrolled = newEnrolled;
            await API.put(`/students/${student.id}`, student);
        }

    } catch (error) {
        console.error('Error updating student shifts:', error);
        throw error;
    }
}


function generateUniqueId() {
    return Math.floor(Math.random() * 1000000);
}
//#endregion

//#region //---- CONFLICT ----//
export async function deleteConflict( conflictId ) {
	try {
		await API.delete(`/conflicts/${conflictId}`);
	} catch ( error ) {
		console.error('Error deleting conflict:', error);
        throw error;
	}
}
//#endregion
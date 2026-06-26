import { createRouter, createWebHistory } from 'vue-router';
import Cookies from 'js-cookie';

// other pages
import LoginPage from './../views/LoginPage.vue';

// directory pages
import DirectorHomePage from './../views/director/DirectorHomePage.vue';
import DirectorStudentsPage from './../views/director/DirectorStudentsPage.vue';
import DirectorStudentPage from './../views/director/DirectorStudentPage.vue';
import DirectorRequestsPage from './../views/director/DirectorRequestsPage.vue';
import DirectorCoursesPage from './../views/director/DirectorCoursesPage.vue';
import DirectorRequestPage from './../views/director/DirectorRequestPage.vue';
import DirectorCoursePage from './../views/director/DirectorCoursePage.vue';

// student pages
import StudentRequestPage from './../views/student/StudentRequestPage.vue';
import StudentRequestsPage from './../views/student/StudentRequestsPage.vue';
import StudentHomePage from '../views/student/StudentHomePage.vue';
import StudentGeneralSchedule from '../views/student/StudentGeneralSchedule.vue';
const routes = [
    {
        path: '/',
        redirect: '/login',
    },
    {
        path: '/login',
        component: LoginPage,
        meta: { title: 'Login', requiresAuth: false }
    },
    // directory pages
    { 
        path: '/directorhome', 
        component: DirectorHomePage,
        meta:{ title: 'Home', requiresAuth: true, role: 'director' }
    },
    {
        path: '/students', 
        component: DirectorStudentsPage,
        meta: { title: 'Students', requiresAuth: true, role: 'director' }
    },
    {
        path: '/courses', 
        component: DirectorCoursesPage,
        meta: { title: 'UCS' , requiresAuth: true, role: 'director' }
    },
    {
        path: '/requests', 
        component: DirectorRequestsPage,
        meta: { title: 'Requests', requiresAuth: true, role: 'director' }
    },
    {
        path: '/requests/:id',
        name: 'DirectorRequestDetail',
        component: DirectorRequestPage,
        props: true,
        meta: { title: 'Request Detail', requiresAuth: true, role: 'director' }
    },
    {
        path: '/directorrequest', 
        component: DirectorRequestPage,
        meta: { title: 'DirectorRequest', requiresAuth: true, role: 'director' }
    },
    {
        path: '/students/:id',
        name: 'DirectorStudentPage', 
        component: DirectorStudentPage,
        meta: { title: 'DirectorStudentPage', requiresAuth : true,role: 'director'},
        props: true
    },
    {
        path: '/director/courses/:id',
        component: DirectorCoursePage, 
        meta: { title: 'CourseDetail', requiresAuth: true, role: 'director' }
    },  
    // student pages
    {
        path: '/studenthome',
        component: StudentHomePage,
        meta: { title: 'StudentHome', requiresAuth: true, role: 'student' }
    },  
    {
        path: '/studentgeneralschedule',
        component: StudentGeneralSchedule,
        meta: { title: 'StudentGeneralSchedule', requiresAuth: true, role: 'student' }
    },
    {
        path: '/studentrequests', 
        component: StudentRequestsPage,
        meta: { title: 'StudentRequests', requiresAuth: true, role: 'student' }
    },
    {
        path: '/studentrequest',
        name: 'StudentRequestCreate',
        component: StudentRequestPage,
        meta: { title: 'Criar Pedido', requiresAuth: true, role: 'student' }
      },
      {
        path: '/studentrequest/:id',
        name: 'StudentRequestDetail',
        component: StudentRequestPage,
        meta: { title: 'Pedido', requiresAuth: true, role: 'student' },
        props: true
      }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach( ( to, from, next ) => {
    const user = Cookies.get( 'user' ) ? JSON.parse( Cookies.get( 'user' ) ) : null;

    document.title = to.meta.title || 'Default Title';

    if ( to.meta.requiresAuth ) {
        if (!user) {
            next('/login');
        } else {
            if ( to.meta.role && user.role !== to.meta.role ) {
                if ( user.role === 'student' ) {
                    next( '/studenthome' );
                } else if ( user.role === 'director' ) {
                    next( '/directorhome' );
                }
            } else {
                next();
            }
        }
    } else {
        next();
    }
});

export default router;

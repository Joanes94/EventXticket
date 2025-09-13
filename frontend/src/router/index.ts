// src/router/index.ts
import { createRouter, createWebHistory } from "vue-router";
import EventDetail from "../views/EventDetail.vue";
import Home from "../views/Home.vue";
import Login from "../views/Login.vue";
import Profile from "../views/Profile.vue";
import DashboardOrganisateur from "../views/DashboardOrganisateur.vue";
import ForgotPassword from "../views/ForgotPassword.vue";
import Register from "../views/Register.vue";
import MyReservations from "../views/MyReservations.vue";
import AddEvent from "../views/AddEvent.vue";
import ReservationsEvent from "../views/ReservationsEvent.vue";
import StatsEvent from "../views/StatsEvent.vue";
import EditEvent from "../views/EditEvent.vue";
import DashboardAdmin from "../views/DashboardAdmin.vue";
import ReservationsAdmin from "../views/ReservationsAdmin.vue";




const routes = [
  {
    path: "/",
    redirect: "/login", // par défaut on redirige vers login
  },
  {
    path: "/event/:id",
    name: "EventDetail",
    component: EventDetail,
  },
  {
    path: "/home",
    name: "Home",
    component: Home,
  },
  {
    path: "/login",
    name: "Login",
    component: Login,
  },
  {
    path: "/mon-profile",
    name: "Profile",
    component: Profile,
  },
  {
    path: "/mes-reservations",
    name: "MyReservations",
    component: MyReservations,
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: ForgotPassword,
  },
  {
    path: "/dashboard-organisateur",
    name: "DashboardOrganisateur",
    component: DashboardOrganisateur,
  },
  {
    path: "/organisateur/add-event",
    name: "AddEvent",
    component: AddEvent,
  },
  {
    path: "/organisateur/edit-event/:id",
    name: "EditEvent",
    component: EditEvent,
  },
  {
    path: "/register",
    name: "Register",
    component: Register,
  },
  {
  path: "/organisateur/stats/:id",
  name: "StatsEvent",
  component: StatsEvent,
  },
  {
    path: "/organisateur/reservations/:id",
    name: "ReservationsEvent",
    component: ReservationsEvent,
  },
  {
    path: "/dashboard-admin",
    name: "DashboardAdmin",
    component: DashboardAdmin,
  },
  {
  path: "/reservations/admin/event/:id",
  name: "ReservationsAdmin",
  component: ReservationsAdmin,
}


];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;

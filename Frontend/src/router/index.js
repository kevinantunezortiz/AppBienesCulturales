import { createRouter, createWebHistory } from 'vue-router'
import PiezasView from '../components/PiezasView.vue'
import RegistroForm from '../components/RegistroForm.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'piezas',
      component: PiezasView
    },
    {
      path: '/registro',
      name: 'registro',
      component: RegistroForm
    }
  ]
})

export default router

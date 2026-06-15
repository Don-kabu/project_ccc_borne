import { createRouter, createWebHashHistory } from 'vue-router'
import { useFormateurStore } from '../stores/formateur.js'

const routes = [
  // Mode public
  { path: '/',             name: 'accueil',    component: () => import('../views/public/ViewAccueil.vue') },
  { path: '/nom',          name: 'nom',        component: () => import('../views/public/ViewNom.vue') },
  { path: '/session',      name: 'session',    component: () => import('../views/public/ViewSession.vue') },
  { path: '/profil',       name: 'profil',     component: () => import('../views/public/ViewProfil.vue') },
  { path: '/enquete',      name: 'enquete',    component: () => import('../views/public/ViewEnquete.vue') },
  { path: '/analyse',      name: 'analyse',    component: () => import('../views/public/ViewAnalyse.vue') },
  { path: '/resultats',    name: 'resultats',  component: () => import('../views/public/ViewResultats.vue') },
  { path: '/fin',          name: 'fin',        component: () => import('../views/public/ViewFin.vue') },
  // Mode formateur
  { path: '/login',        name: 'login',      component: () => import('../views/formateur/ViewLogin.vue') },
  {
    path: '/formateur',
    name: 'formateur',
    component: () => import('../views/formateur/ViewTerminal.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/stats',
    name: 'stats',
    component: () => import('../views/formateur/ViewStatistiques.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// Guard JWT pour les routes formateur
router.beforeEach((to) => {
  if (to.meta.requiresAuth) {
    const formateur = useFormateurStore()
    if (!formateur.estConnecte) {
      return { name: 'login' }
    }
  }
})

export default router

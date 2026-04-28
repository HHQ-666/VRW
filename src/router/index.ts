import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomePage.vue')
  },
  {
    path: '/select',
    name: 'SelectFile',
    component: () => import('@/views/SelectFilePage.vue')
  },
  {
    path: '/image-editor',
    name: 'ImageEditor',
    component: () => import('@/views/ImageEditorPage.vue')
  },
  {
    path: '/video-editor',
    name: 'VideoEditor',
    component: () => import('@/views/VideoEditorPage.vue')
  },
  {
    path: '/processing',
    name: 'Processing',
    component: () => import('@/views/ProcessingPage.vue')
  },
  {
    path: '/download',
    name: 'Download',
    component: () => import('@/views/DownloadPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router


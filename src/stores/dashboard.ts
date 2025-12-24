import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getDashboardData } from '../api/dashboard'
import type { DashboardData } from '../types/dashboard'

export const useDashboardStore = defineStore('dashboard', () => {
  // 状态
  const dashboardData = ref<DashboardData | null>(null)
  const loading = ref<boolean>(false)
  
  // 获取仪表盘数据
  const fetchDashboardData = async () => {
    loading.value = true
    try {
      const res = await getDashboardData()
      if (res.code === 200) {
        dashboardData.value = res.data
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      loading.value = false
    }
  }
  
  // 刷新仪表盘数据
  const refreshDashboardData = async () => {
    return await fetchDashboardData()
  }
  
  // 重置仪表盘数据
  const resetDashboardData = () => {
    dashboardData.value = null
  }
  
  return {
    // 状态
    dashboardData,
    loading,
    // 方法
    fetchDashboardData,
    refreshDashboardData,
    resetDashboardData
  }
})

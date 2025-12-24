import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import {
  getProxyConfigList,
  getProxyConfigDetail,
  saveProxyConfig,
  deleteProxyConfig,
  applyProxyConfig
} from '../api/proxy'
import type {
  ProxyConfig,
  GetProxyConfigListParams,
  SaveProxyConfigParams
} from '../types/proxy'

export const useProxyStore = defineStore('proxy', () => {
  // 状态
  const proxyConfigList = ref<ProxyConfig[]>([])
  const total = ref<number>(0)
  const loading = ref<boolean>(false)
  const currentConfig = ref<ProxyConfig | null>(null)
  const filters = reactive<GetProxyConfigListParams>({
    page: 1,
    pageSize: 10,
    name: '',
    status: undefined
  })
  
  // 获取代理配置列表
  const fetchProxyConfigList = async (params?: Partial<GetProxyConfigListParams>) => {
    loading.value = true
    try {
      const queryParams = { ...filters, ...params }
      const res = await getProxyConfigList(queryParams)
      if (res.code === 200) {
        proxyConfigList.value = res.data.list
        total.value = res.data.total
      }
      return res
    } catch (error) {
      return null
    } finally {
      loading.value = false
    }
  }
  
  // 获取代理配置详情
  const fetchProxyConfigDetail = async (id: string) => {
    try {
      const res = await getProxyConfigDetail({ id })
      if (res.code === 200) {
        currentConfig.value = res.data
      }
      return res
    } catch (error) {
      return null
    }
  }
  
  // 保存代理配置
  const saveNewProxyConfig = async (data: SaveProxyConfigParams) => {
    try {
      const res = await saveProxyConfig(data)
      if (res.code === 200) {
        await fetchProxyConfigList()
      }
      return res
    } catch (error) {
      return null
    }
  }
  
  // 更新代理配置
  const updateExistingProxyConfig = async (id: string, data: SaveProxyConfigParams) => {
    try {
      const res = await saveProxyConfig({ ...data, id })
      if (res.code === 200) {
        await fetchProxyConfigList()
      }
      return res
    } catch (error) {
      return null
    }
  }
  
  // 删除代理配置
  const removeProxyConfig = async (id: string) => {
    try {
      const res = await deleteProxyConfig({ id })
      if (res.code === 200) {
        await fetchProxyConfigList()
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }
  
  // 应用代理配置
  const applyExistingProxyConfig = async (id: string) => {
    try {
      const res = await applyProxyConfig({ id })
      if (res.code === 200) {
        await fetchProxyConfigList()
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }
  
  // 设置过滤器
  const setFilters = (newFilters: Partial<GetProxyConfigListParams>) => {
    Object.assign(filters, newFilters)
    if (newFilters.page) {
      filters.page = newFilters.page
    }
  }
  
  // 重置过滤器
  const resetFilters = () => {
    filters.page = 1
    filters.pageSize = 10
    filters.name = ''
    filters.status = undefined
  }
  
  // 清除当前配置
  const clearCurrentConfig = () => {
    currentConfig.value = null
  }
  
  return {
    // 状态
    proxyConfigList,
    total,
    loading,
    currentConfig,
    filters,
    // 方法
    fetchProxyConfigList,
    fetchProxyConfigDetail,
    saveNewProxyConfig,
    updateExistingProxyConfig,
    removeProxyConfig,
    applyExistingProxyConfig,
    setFilters,
    resetFilters,
    clearCurrentConfig
  }
})

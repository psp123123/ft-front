import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import {
  deployService,
  getServiceList,
  getServiceDetail,
  startService,
  stopService,
  restartService,
  deleteService,
  batchDeleteServices,
  getLinuxServiceList,
  operateLinuxService
} from '../api/index'
import type {
  DeployServiceParams,
  GetServiceListParams,
  ServiceInfo,
  GetLinuxServiceListParams,
  LinuxServiceInfo,
  LinuxServiceOperationParams
} from '../types/service'

export const useServiceStore = defineStore('service', () => {
  // 状态
  const serviceList = ref<ServiceInfo[]>([])
  const linuxServiceList = ref<LinuxServiceInfo[]>([])
  const total = ref<number>(0)
  const linuxTotal = ref<number>(0)
  const loading = ref<boolean>(false)
  const linuxLoading = ref<boolean>(false)
  const filters = reactive<GetServiceListParams>({
    page: 1,
    pageSize: 10,
    name: '',
    status: undefined
  })
  const linuxFilters = reactive<GetLinuxServiceListParams>({
    page: 1,
    pageSize: 10,
    name: '',
    status: undefined,
    machineId: ''
  })

  // 获取服务列表
  const fetchServiceList = async (params?: Partial<GetServiceListParams>) => {
    loading.value = true
    try {
      const queryParams = { ...filters, ...params }
      const res = await getServiceList(queryParams)
      serviceList.value = res.data.list
      total.value = res.data.total
      return res
    } catch (error) {
      return null
    } finally {
      loading.value = false
    }
  }

  // 部署服务
  const deployNewService = async (data: DeployServiceParams) => {
    try {
      const res = await deployService(data)
      await fetchServiceList()
      return res
    } catch (error) {
      return null
    }
  }

  // 获取服务详情
  const fetchServiceDetail = async (serviceId: string) => {
    try {
      const res = await getServiceDetail({ serviceId })
      return res
    } catch (error) {
      return null
    }
  }

  // 启动服务
  const startExistingService = async (serviceId: string) => {
    try {
      const res = await startService({ serviceId })
      await fetchServiceList()
      return res
    } catch (error) {
      return null
    }
  }

  // 停止服务
  const stopExistingService = async (serviceId: string) => {
    try {
      const res = await stopService({ serviceId })
      await fetchServiceList()
      return res
    } catch (error) {
      return null
    }
  }

  // 重启服务
  const restartExistingService = async (serviceId: string) => {
    try {
      const res = await restartService({ serviceId })
      await fetchServiceList()
      return res
    } catch (error) {
      return null
    }
  }

  // 删除服务
  const removeService = async (serviceId: string) => {
    try {
      await deleteService({ serviceId })
      await fetchServiceList()
      return true
    } catch (error) {
      return false
    }
  }

  // 批量删除服务
  const batchRemoveServices = async (serviceIds: string[]) => {
    try {
      await batchDeleteServices({ serviceIds })
      await fetchServiceList()
      return true
    } catch (error) {
      return false
    }
  }

  // 获取Linux服务列表
  const fetchLinuxServiceList = async (params?: Partial<GetLinuxServiceListParams>) => {
    linuxLoading.value = true
    try {
      const queryParams = { ...linuxFilters, ...params }
      const res = await getLinuxServiceList(queryParams)
      linuxServiceList.value = res.data.list
      linuxTotal.value = res.data.total
      return res
    } catch (error) {
      return null
    } finally {
      linuxLoading.value = false
    }
  }

  // Linux服务操作
  const handleLinuxServiceOperation = async (params: LinuxServiceOperationParams) => {
    try {
      const res = await operateLinuxService(params)
      await fetchLinuxServiceList()
      return res
    } catch (error) {
      return null
    }
  }

  // 设置过滤器
  const setFilters = (newFilters: Partial<GetServiceListParams>) => {
    Object.assign(filters, newFilters)
    if (newFilters.page) {
      filters.page = newFilters.page
    }
  }

  // 设置Linux服务过滤器
  const setLinuxFilters = (newFilters: Partial<GetLinuxServiceListParams>) => {
    Object.assign(linuxFilters, newFilters)
    if (newFilters.page) {
      linuxFilters.page = newFilters.page
    }
  }

  // 重置过滤器
  const resetFilters = () => {
    filters.page = 1
    filters.pageSize = 10
    filters.name = ''
    filters.status = undefined
    filters.startTime = ''
    filters.endTime = ''
  }

  // 重置Linux服务过滤器
  const resetLinuxFilters = () => {
    linuxFilters.page = 1
    linuxFilters.pageSize = 10
    linuxFilters.name = ''
    linuxFilters.status = undefined
    linuxFilters.machineId = ''
  }

  return {
    // 状态
    serviceList,
    linuxServiceList,
    total,
    linuxTotal,
    loading,
    linuxLoading,
    filters,
    linuxFilters,
    // 方法
    fetchServiceList,
    deployNewService,
    fetchServiceDetail,
    startExistingService,
    stopExistingService,
    restartExistingService,
    removeService,
    batchRemoveServices,
    fetchLinuxServiceList,
    handleLinuxServiceOperation,
    setFilters,
    setLinuxFilters,
    resetFilters,
    resetLinuxFilters
  }
})
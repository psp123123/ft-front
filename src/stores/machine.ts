import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import { getMachineList, addMachine, updateMachine, deleteMachine, batchDeleteMachine, updateMachineStatus, registerMachine as registerMachineApi } from '../api/index'
import type { Machine, MachineListParams, MachineListResponse, MachineForm } from '../types'

export const useMachineStore = defineStore('machine', () => {
  // 状态
  const machineList = ref<Machine[]>([])
  const total = ref<number>(0)
  const loading = ref<boolean>(false)
  const filters = reactive<MachineListParams>({
    page: 1,
    pageSize: 10,
    name: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  // 获取机器列表
  const fetchMachineList = async (params?: Partial<MachineListParams>) => {
    loading.value = true
    try {
      const queryParams = { ...filters, ...params }
      const res: MachineListResponse = await getMachineList(queryParams)
      machineList.value = res.list
      total.value = res.total
      return res
    } catch (error) {
      return null
    } finally {
      loading.value = false
    }
  }

  // 添加机器
  const addNewMachine = async (data: MachineForm) => {
    try {
      const res = await addMachine(data)
      await fetchMachineList()
      return res
    } catch (error) {
      return null
    }
  }

  // 更新机器
  const updateExistingMachine = async (id: number, data: MachineForm) => {
    try {
      const res = await updateMachine(id, data)
      await fetchMachineList()
      return res
    } catch (error) {
      return null
    }
  }

  // 删除机器
  const removeMachine = async (id: number) => {
    try {
      await deleteMachine(id)
      await fetchMachineList()
      return true
    } catch (error) {
      return false
    }
  }

  // 批量删除机器
  const batchRemoveMachine = async (ids: (number | string)[]) => {
    try {
      // 将字符串ID转换为数字
      const numericIds = ids.map(id => typeof id === 'number' ? id : parseInt(id.toString()))
      await batchDeleteMachine(numericIds)
      await fetchMachineList()
      return true
    } catch (error) {
      return false
    }
  }

  // 更新机器状态
  const changeMachineStatus = async (id: number, status: string) => {
    try {
      const res = await updateMachineStatus(id, status)
      await fetchMachineList()
      return res
    } catch (error) {
      return null
    }
  }

  // 获取单个机器的详细信息
  const getMachineDetail = async (id: number) => {
    try {
      // 由于当前API没有单独的getMachineDetail方法，我们可以通过获取整个列表然后过滤来实现
      // 实际项目中应该调用专门的API获取单个机器信息
      const res = await fetchMachineList()
      if (res) {
        const machine = machineList.value.find(item => item.id === id)
        return machine || null
      }
      return null
    } catch (error) {
      return null
    }
  }

  // 注册机器
  const registerMachine = async (id: number) => {
    try {
      await registerMachineApi(id)
      await fetchMachineList()
      return true
    } catch (error) {
      return false
    }
  }

  // 设置过滤器
  const setFilters = (newFilters: Partial<MachineListParams>) => {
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
    filters.status = ''
    filters.startDate = ''
    filters.endDate = ''
  }

  return {
    machineList,
    total,
    loading,
    filters,
    fetchMachineList,
    addNewMachine,
    updateExistingMachine,
    removeMachine,
    batchRemoveMachine,
    changeMachineStatus,
    getMachineDetail,
    registerMachine,
    setFilters,
    resetFilters
  }
})

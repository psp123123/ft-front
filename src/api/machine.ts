import request from '../utils/request'
import type { Machine, MachineListParams, MachineListResponse, MachineForm } from '../types'

// 获取机器列表
export const getMachineList = (params: MachineListParams): Promise<MachineListResponse> => {
  return request.get('/api/machine', { params })
}

// 获取机器详情
export const getMachineDetail = (id: number): Promise<Machine> => {
  return request.get(`/api/machine/${id}`)
}

// 添加机器
export const addMachine = (data: MachineForm): Promise<Machine> => {
  return request.post('/api/machine', data)
}

// 更新机器
export const updateMachine = (id: number, data: MachineForm): Promise<Machine> => {
  return request.put(`/api/machine/${id}`, data)
}

// 删除机器
export const deleteMachine = (id: number): Promise<void> => {
  return request.delete(`/api/machine/${id}`)
}

// 批量删除机器
export const batchDeleteMachine = (ids: number[]): Promise<void> => {
  return request.delete('/api/machine/batch', { data: { ids } })
}

// 更新机器状态
export const updateMachineStatus = (id: number, status: string): Promise<Machine> => {
  return request.patch(`/api/machine/${id}/status`, { status })
}

// API响应通用类型
export interface ApiResponse<T = any> {
  code: number
  data: T
  msg: string
}

// 机器相关类型
export interface Machine {
  id: number | string
  name: string
  ip: string
  cpu: number
  memory: number
  disk: number
  status: 'online' | 'offline' | 'maintenance'
  createTime: string
  updateTime: string
  isChild?: boolean
}

export interface MachineListParams {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface MachineListResponse {
  list: Machine[]
  total: number
}

export interface MachineForm {
  id?: number
  name: string
  ip: string
  cpu: number
  memory: number
  disk: number
  status: 'online' | 'offline' | 'maintenance'
}

// 用户相关类型
export interface User {
  id: number
  username: string
  phone: string
  role: 'admin' | 'user'
  createTime: string
  updateTime: string
}

export interface UserListParams {
  page?: number
  pageSize?: number
  username?: string
  role?: string
}

export interface UserListResponse {
  list: User[]
  total: number
}

export interface UserForm {
  id?: number
  username: string
  password?: string
  phone: string
  role: 'admin' | 'user'
}

// 登录相关类型
export interface LoginForm {
  username: string
  password: string
  remember: boolean
}

export interface LoginResponse {
  token: string
  user: User
}

// 服务部署相关类型
export interface DeployForm {
  name: string
  image: string
  replicas: number
  port: number
  env?: Record<string, string>
  volume?: Array<{
    name: string
    mountPath: string
    hostPath?: string
  }>
}

// 安全与审计模块 - 操作日志相关类型
export interface OperationLog {
  id: number
  username: string
  operation: string
  resource: string
  resourceId: number
  ip: string
  userAgent: string
  status: 'success' | 'fail'
  errorMessage?: string
  createTime: string
}

export interface OperationLogParams {
  page?: number
  pageSize?: number
  username?: string
  operation?: string
  resource?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface OperationLogListResponse {
  list: OperationLog[]
  total: number
}

// 安全与审计模块 - 权限管理相关类型
export interface Permission {
  id: number
  name: string
  code: string
  description?: string
  createTime: string
  updateTime: string
}

export interface PermissionListParams {
  page?: number
  pageSize?: number
  name?: string
  code?: string
}

export interface PermissionListResponse {
  list: Permission[]
  total: number
}

// 高级功能模块 - 备份与恢复相关类型
export interface Backup {
  id: number
  name: string
  description?: string
  size: number
  status: 'completed' | 'running' | 'failed'
  createTime: string
  updateTime: string
  backupTime: string
}

export interface BackupParams {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface BackupListResponse {
  list: Backup[]
  total: number
}

// 高级功能模块 - 性能分析相关类型
export interface PerformanceData {
  id: number
  machineId: number
  machineName: string
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  networkIn: number
  networkOut: number
  timestamp: string
}

export interface PerformanceParams {
  machineId?: number
  startTime?: string
  endTime?: string
  interval?: string
  metrics?: Array<'cpu' | 'memory' | 'disk' | 'network'>
}

export interface PerformanceDataResponse {
  data: PerformanceData[]
  metrics: string[]
  machines: Array<{ id: number; name: string }>
}

export interface PerformanceReport {
  id: number
  name: string
  description?: string
  startTime: string
  endTime: string
  reportData: {
    cpu: { average: number; max: number; min: number }
    memory: { average: number; max: number; min: number }
    disk: { average: number; max: number; min: number }
    network: { in: { average: number }; out: { average: number } }
  }
  createTime: string
}

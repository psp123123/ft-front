import request from '../utils/request'
import type {
  // Auth
  LoginForm, LoginResponse, User,
  // Machine
  Machine, MachineListParams, MachineListResponse, MachineForm,
  // User
  UserListParams, UserListResponse, UserForm,
  // Security Audit
  OperationLog, OperationLogParams, OperationLogListResponse, Permission, PermissionListParams, PermissionListResponse,
  // Advanced
  Backup, BackupParams, BackupListResponse, PerformanceData, PerformanceParams, PerformanceDataResponse, PerformanceReport
} from '../types'

// Dashboard
import type { GetDashboardDataResponse } from '../types/dashboard'

// Service
import type {
  DeployServiceParams, DeployServiceResponse, GetServiceListParams, GetServiceListResponse,
  GetServiceDetailParams, GetServiceDetailResponse, ServiceOperationParams, ServiceOperationResponse,
  BatchDeleteServicesParams, BatchDeleteServicesResponse, GetLinuxServiceListParams, GetLinuxServiceListResponse,
  LinuxServiceOperationParams, LinuxServiceOperationResponse
} from '../types/service'

// K8s Deploy
import type {
  GetK8sVersionsParams, GetK8sVersionsResponse, GetMachinesParams, GetMachinesResponse,
  CheckClusterNameParams, CheckClusterNameResponse, SubmitDeployConfigParams, SubmitDeployConfigResponse,
  GetDeployProgressParams, GetDeployProgressResponse, GetDeployLogsParams, GetDeployLogsResponse
} from '../types/k8s-deploy'

// Monitoring
import type {
  GetMonitoringConfigListResponse, GetMonitoringConfigResponse, CreateMonitoringConfigRequest,
  CreateMonitoringConfigResponse, DeleteMonitoringConfigResponse, GetAlertRulesResponse,
  SaveAlertRuleResponse, DeleteAlertRuleResponse
} from '../types/monitoring'

// Proxy
import type {
  GetProxyConfigListParams, GetProxyConfigListResponse, SaveProxyConfigParams, SaveProxyConfigResponse,
  GetProxyConfigDetailParams, GetProxyConfigDetailResponse, DeleteProxyConfigParams, DeleteProxyConfigResponse,
  ApplyProxyConfigParams, ApplyProxyConfigResponse
} from '../types/proxy'

// ====================== API接口标准信息定义 ======================

/**
 * API接口标准信息类型定义
 */
export interface ApiInterfaceInfo {
  name: string;              // 接口名称
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';  // 请求方法
  url: string;               // 请求地址
  description: string;       // 接口描述
  requestType: string;       // 请求参数类型
  responseType: string;      // 响应参数类型
  module: string;            // 所属模块
}

/**
 * 接口信息的JSON数据格式示例
 * 所有API接口的标准信息都按照此格式组织
 */
export const API_INTERFACE_INFO_JSON = {
  "auth": [
    {
      "name": "login",
      "method": "POST",
      "url": "/api/auth/login",
      "description": "用户登录，获取访问令牌",
      "requestType": "LoginForm",
      "responseType": "LoginResponse",
      "module": "认证"
    },
    {
      "name": "logout",
      "method": "POST",
      "url": "/api/auth/logout",
      "description": "用户登出，清除会话信息",
      "requestType": "void",
      "responseType": "void",
      "module": "认证"
    },
    {
      "name": "getUserInfo",
      "method": "GET",
      "url": "/api/auth/info",
      "description": "获取当前登录用户的详细信息",
      "requestType": "void",
      "responseType": "User",
      "module": "认证"
    }
  ],
  "dashboard": [
    {
      "name": "getDashboardData",
      "method": "GET",
      "url": "/api/dashboard/data",
      "description": "获取仪表盘展示的各项统计数据",
      "requestType": "void",
      "responseType": "GetDashboardDataResponse",
      "module": "仪表盘"
    }
  ],
  "machine": [
    {
      "name": "getMachineList",
      "method": "GET",
      "url": "/api/machine",
      "description": "获取所有机器的列表数据，支持分页和筛选",
      "requestType": "MachineListParams",
      "responseType": "MachineListResponse",
      "module": "机器管理"
    },
    {
      "name": "getMachineDetail",
      "method": "GET",
      "url": "/api/machine/:id",
      "description": "获取指定机器的详细信息",
      "requestType": "number",
      "responseType": "Machine",
      "module": "机器管理"
    },
    {
      "name": "machineStatusWebSocket",
      "method": "WEBSOCKET",
      "url": "/ws/machine/status",
      "description": "通过WebSocket实时获取机器状态更新",
      "requestType": "void",
      "responseType": "{ machineId: number, status: string, timestamp: number }[]",
      "module": "机器管理"
    }
  ],
  "service": [
    {
      "name": "deployService",
      "method": "POST",
      "url": "/api/service/deploy",
      "description": "部署新的服务",
      "requestType": "DeployServiceParams",
      "responseType": "DeployServiceResponse",
      "module": "服务管理"
    },
    {
      "name": "getServiceList",
      "method": "GET",
      "url": "/api/service/list",
      "description": "获取所有服务的列表数据，支持分页和筛选",
      "requestType": "GetServiceListParams",
      "responseType": "GetServiceListResponse",
      "module": "服务管理"
    }
  ],
  "k8sDeploy": [
    {
      "name": "getK8sVersions",
      "method": "GET",
      "url": "/api/k8s/deploy/versions",
      "description": "获取支持的Kubernetes版本列表",
      "requestType": "GetK8sVersionsParams",
      "responseType": "GetK8sVersionsResponse",
      "module": "Kubernetes部署"
    },
    {
      "name": "submitDeployConfig",
      "method": "POST",
      "url": "/api/k8s/deploy/submit",
      "description": "提交Kubernetes集群部署配置",
      "requestType": "SubmitDeployConfigParams",
      "responseType": "SubmitDeployConfigResponse",
      "module": "Kubernetes部署"
    }
  ],
  "monitoring": [
    {
      "name": "getMonitoringConfigList",
      "method": "GET",
      "url": "/api/monitoring/configs",
      "description": "获取所有监控配置的列表",
      "requestType": "void",
      "responseType": "GetMonitoringConfigListResponse",
      "module": "监控告警"
    }
  ],
  "proxy": [
    {
      "name": "getProxyConfigList",
      "method": "GET",
      "url": "/api/proxy/config/list",
      "description": "获取所有代理配置的列表，支持分页和筛选",
      "requestType": "GetProxyConfigListParams",
      "responseType": "GetProxyConfigListResponse",
      "module": "代理配置"
    }
  ],
  "user": [
    {
      "name": "getUserList",
      "method": "GET",
      "url": "/api/user",
      "description": "获取所有用户的列表数据，支持分页和筛选",
      "requestType": "UserListParams",
      "responseType": "UserListResponse",
      "module": "用户管理"
    }
  ],
  "job": [
    {
      "name": "getAvailableMachines",
      "method": "GET",
      "url": "/api/job/machines",
      "description": "获取当前用户权限下的可用机器列表",
      "requestType": "void",
      "responseType": "Machine[]",
      "module": "作业中心"
    },
    {
      "name": "executeCommand",
      "method": "POST",
      "url": "/api/job/execute",
      "description": "在选择的机器上执行命令",
      "requestType": "ExecuteCommandParams",
      "responseType": "ExecuteCommandResponse",
      "module": "作业中心"
    },
    {
      "name": "getExecutionResult",
      "method": "GET",
      "url": "/api/job/result/:jobId",
      "description": "获取命令执行结果",
      "requestType": "string",
      "responseType": "ExecutionResultResponse",
      "module": "作业中心"
    }
  ],
  "initTools": [
    {
      "name": "getSystemParams",
      "method": "GET",
      "url": "/api/init-tools/system-params",
      "description": "获取系统参数优化配置",
      "requestType": "void",
      "responseType": "SystemParam[]",
      "module": "初始化工具"
    },
    {
      "name": "updateSystemParams",
      "method": "POST",
      "url": "/api/init-tools/system-params",
      "description": "更新系统参数优化配置",
      "requestType": "SystemParamUpdateParams",
      "responseType": "UpdateResponse",
      "module": "初始化工具"
    },
    {
      "name": "syncTime",
      "method": "POST",
      "url": "/api/init-tools/time-sync",
      "description": "执行时间同步操作",
      "requestType": "TimeSyncParams",
      "responseType": "UpdateResponse",
      "module": "初始化工具"
    },
    {
      "name": "hardenSecurity",
      "method": "POST",
      "url": "/api/init-tools/security-harden",
      "description": "执行系统安全加固",
      "requestType": "SecurityHardenParams",
      "responseType": "UpdateResponse",
      "module": "初始化工具"
    },
    {
      "name": "optimizeDisk",
      "method": "POST",
      "url": "/api/init-tools/disk-optimize",
      "description": "执行磁盘分区优化",
      "requestType": "DiskOptimizeParams",
      "responseType": "UpdateResponse",
      "module": "初始化工具"
    }
  ],
  "securityAudit": [
    {
      "name": "getOperationLogs",
      "method": "GET",
      "url": "/api/security-audit/operation-logs",
      "description": "获取操作日志列表，支持分页和筛选",
      "requestType": "OperationLogParams",
      "responseType": "OperationLogListResponse",
      "module": "安全与审计"
    },
    {
      "name": "getOperationLogDetail",
      "method": "GET",
      "url": "/api/security-audit/operation-logs/:id",
      "description": "获取操作日志详情",
      "requestType": "number",
      "responseType": "OperationLog",
      "module": "安全与审计"
    },
    {
      "name": "exportOperationLogs",
      "method": "GET",
      "url": "/api/security-audit/operation-logs/export",
      "description": "导出操作日志",
      "requestType": "OperationLogParams",
      "responseType": "Blob",
      "module": "安全与审计"
    },
    {
      "name": "getPermissions",
      "method": "GET",
      "url": "/api/security-audit/permissions",
      "description": "获取权限列表，支持分页和筛选",
      "requestType": "PermissionListParams",
      "responseType": "PermissionListResponse",
      "module": "安全与审计"
    },
    {
      "name": "addPermission",
      "method": "POST",
      "url": "/api/security-audit/permissions",
      "description": "添加权限",
      "requestType": "Permission",
      "responseType": "Permission",
      "module": "安全与审计"
    },
    {
      "name": "updatePermission",
      "method": "PUT",
      "url": "/api/security-audit/permissions/:id",
      "description": "更新权限",
      "requestType": "number, Permission",
      "responseType": "Permission",
      "module": "安全与审计"
    },
    {
      "name": "deletePermission",
      "method": "DELETE",
      "url": "/api/security-audit/permissions/:id",
      "description": "删除权限",
      "requestType": "number",
      "responseType": "void",
      "module": "安全与审计"
    },
    {
      "name": "batchDeletePermissions",
      "method": "DELETE",
      "url": "/api/security-audit/permissions/batch",
      "description": "批量删除权限",
      "requestType": "number[]",
      "responseType": "void",
      "module": "安全与审计"
    }
  ],
  "advanced": [
    {
      "name": "getBackups",
      "method": "GET",
      "url": "/api/advanced/backups",
      "description": "获取备份列表，支持分页和筛选",
      "requestType": "BackupParams",
      "responseType": "BackupListResponse",
      "module": "高级功能"
    },
    {
      "name": "createBackup",
      "method": "POST",
      "url": "/api/advanced/backups",
      "description": "创建备份",
      "requestType": "{ name: string; description?: string }",
      "responseType": "Backup",
      "module": "高级功能"
    },
    {
      "name": "restoreBackup",
      "method": "POST",
      "url": "/api/advanced/backups/:id/restore",
      "description": "恢复备份",
      "requestType": "number",
      "responseType": "void",
      "module": "高级功能"
    },
    {
      "name": "deleteBackup",
      "method": "DELETE",
      "url": "/api/advanced/backups/:id",
      "description": "删除备份",
      "requestType": "number",
      "responseType": "void",
      "module": "高级功能"
    },
    {
      "name": "batchDeleteBackups",
      "method": "DELETE",
      "url": "/api/advanced/backups/batch",
      "description": "批量删除备份",
      "requestType": "number[]",
      "responseType": "void",
      "module": "高级功能"
    },
    {
      "name": "getPerformanceData",
      "method": "GET",
      "url": "/api/advanced/performance",
      "description": "获取性能数据",
      "requestType": "PerformanceParams",
      "responseType": "PerformanceDataResponse",
      "module": "高级功能"
    },
    {
      "name": "generatePerformanceReport",
      "method": "POST",
      "url": "/api/advanced/performance/report/generate",
      "description": "生成性能报告",
      "requestType": "PerformanceParams",
      "responseType": "PerformanceReport",
      "module": "高级功能"
    }
  ]
}

// ====================== 认证相关接口 ======================

export const API_AUTH = {
  /**
   * 用户登录接口
   */
  login: {
    name: 'login',
    method: 'POST' as const,
    url: '/api/auth/login',
    description: '用户登录，获取访问令牌',
    requestType: 'LoginForm',
    responseType: 'LoginResponse',
    module: '认证'
  },
  /**
   * 用户登出接口
   */
  logout: {
    name: 'logout',
    method: 'POST' as const,
    url: '/api/auth/logout',
    description: '用户登出，清除会话信息',
    requestType: 'void',
    responseType: 'void',
    module: '认证'
  },
  /**
   * 获取用户信息接口
   */
  getUserInfo: {
    name: 'getUserInfo',
    method: 'GET' as const,
    url: '/api/auth/info',
    description: '获取当前登录用户的详细信息',
    requestType: 'void',
    responseType: 'User',
    module: '认证'
  }
}

// ====================== 仪表盘相关接口 ======================

export const API_DASHBOARD = {
  /**
   * 获取仪表盘数据接口
   */
  getDashboardData: {
    name: 'getDashboardData',
    method: 'GET' as const,
    url: '/api/dashboard/data',
    description: '获取仪表盘展示的各项统计数据',
    requestType: 'void',
    responseType: 'GetDashboardDataResponse',
    module: '仪表盘'
  }
}

// ====================== 机器管理相关接口 ======================

export const API_MACHINE = {
  /**
   * 获取机器列表接口
   */
  getMachineList: {
    name: 'getMachineList',
    method: 'GET' as const,
    url: '/api/machine',
    description: '获取所有机器的列表数据，支持分页和筛选',
    requestType: 'MachineListParams',
    responseType: 'MachineListResponse',
    module: '机器管理'
  },
  /**
   * 注册机器接口
   */
  registerMachine: {
    name: 'registerMachine',
    method: 'POST' as const,
    url: '/api/machine/:id/register',
    description: '注册指定机器',
    requestType: 'number',
    responseType: 'Machine',
    module: '机器管理'
  },
  /**
   * 获取机器详情接口
   */
  getMachineDetail: {
    name: 'getMachineDetail',
    method: 'GET' as const,
    url: '/api/machine/:id',
    description: '获取指定机器的详细信息',
    requestType: 'number',
    responseType: 'Machine',
    module: '机器管理'
  },
  /**
   * 添加机器接口
   */
  addMachine: {
    name: 'addMachine',
    method: 'POST' as const,
    url: '/api/machine',
    description: '添加新的机器信息',
    requestType: 'MachineForm',
    responseType: 'Machine',
    module: '机器管理'
  },
  /**
   * 更新机器接口
   */
  updateMachine: {
    name: 'updateMachine',
    method: 'PUT' as const,
    url: '/api/machine/:id',
    description: '更新指定机器的信息',
    requestType: 'number, MachineForm',
    responseType: 'Machine',
    module: '机器管理'
  },
  /**
   * 删除机器接口
   */
  deleteMachine: {
    name: 'deleteMachine',
    method: 'DELETE' as const,
    url: '/api/machine/:id',
    description: '删除指定的机器信息',
    requestType: 'number',
    responseType: 'void',
    module: '机器管理'
  },
  /**
   * 批量删除机器接口
   */
  batchDeleteMachine: {
    name: 'batchDeleteMachine',
    method: 'DELETE' as const,
    url: '/api/machine/batch',
    description: '批量删除多个机器信息',
    requestType: 'number[]',
    responseType: 'void',
    module: '机器管理'
  },
  /**
   * 更新机器状态接口
   */
  updateMachineStatus: {
    name: 'updateMachineStatus',
    method: 'PATCH' as const,
    url: '/api/machine/:id/status',
    description: '更新指定机器的在线状态',
    requestType: 'number, string',
    responseType: 'Machine',
    module: '机器管理'
  }
}

// ====================== 服务管理相关接口 ======================

export const API_SERVICE = {
  /**
   * 部署服务接口
   */
  deployService: {
    name: 'deployService',
    method: 'POST' as const,
    url: '/api/service/deploy',
    description: '部署新的服务',
    requestType: 'DeployServiceParams',
    responseType: 'DeployServiceResponse',
    module: '服务管理'
  },
  /**
   * 获取服务列表接口
   */
  getServiceList: {
    name: 'getServiceList',
    method: 'GET' as const,
    url: '/api/service/list',
    description: '获取所有服务的列表数据，支持分页和筛选',
    requestType: 'GetServiceListParams',
    responseType: 'GetServiceListResponse',
    module: '服务管理'
  },
  /**
   * 获取服务详情接口
   */
  getServiceDetail: {
    name: 'getServiceDetail',
    method: 'GET' as const,
    url: '/api/service/detail',
    description: '获取指定服务的详细信息',
    requestType: 'GetServiceDetailParams',
    responseType: 'GetServiceDetailResponse',
    module: '服务管理'
  },
  /**
   * 启动服务接口
   */
  startService: {
    name: 'startService',
    method: 'POST' as const,
    url: '/api/service/start',
    description: '启动指定的服务',
    requestType: 'ServiceOperationParams',
    responseType: 'ServiceOperationResponse',
    module: '服务管理'
  },
  /**
   * 停止服务接口
   */
  stopService: {
    name: 'stopService',
    method: 'POST' as const,
    url: '/api/service/stop',
    description: '停止指定的服务',
    requestType: 'ServiceOperationParams',
    responseType: 'ServiceOperationResponse',
    module: '服务管理'
  },
  /**
   * 重启服务接口
   */
  restartService: {
    name: 'restartService',
    method: 'POST' as const,
    url: '/api/service/restart',
    description: '重启指定的服务',
    requestType: 'ServiceOperationParams',
    responseType: 'ServiceOperationResponse',
    module: '服务管理'
  },
  /**
   * 删除服务接口
   */
  deleteService: {
    name: 'deleteService',
    method: 'DELETE' as const,
    url: '/api/service/delete',
    description: '删除指定的服务',
    requestType: 'ServiceOperationParams',
    responseType: 'ServiceOperationResponse',
    module: '服务管理'
  },
  /**
   * 批量删除服务接口
   */
  batchDeleteServices: {
    name: 'batchDeleteServices',
    method: 'POST' as const,
    url: '/api/service/batch-delete',
    description: '批量删除多个服务',
    requestType: 'BatchDeleteServicesParams',
    responseType: 'BatchDeleteServicesResponse',
    module: '服务管理'
  },
  /**
   * 获取Linux服务列表接口
   */
  getLinuxServiceList: {
    name: 'getLinuxServiceList',
    method: 'GET' as const,
    url: '/api/service/linux/list',
    description: '获取Linux系统服务列表',
    requestType: 'GetLinuxServiceListParams',
    responseType: 'GetLinuxServiceListResponse',
    module: '服务管理'
  },
  /**
   * Linux服务操作接口
   */
  operateLinuxService: {
    name: 'operateLinuxService',
    method: 'POST' as const,
    url: '/api/service/linux/operate',
    description: '对Linux系统服务进行操作（启动/停止/重启/启用/禁用）',
    requestType: 'LinuxServiceOperationParams',
    responseType: 'LinuxServiceOperationResponse',
    module: '服务管理'
  }
}

// ====================== Kubernetes部署相关接口 ======================

export const API_K8S_DEPLOY = {
  /**
   * 获取K8s版本列表接口
   */
  getK8sVersions: {
    name: 'getK8sVersions',
    method: 'GET' as const,
    url: '/api/k8s/deploy/versions',
    description: '获取支持的Kubernetes版本列表',
    requestType: 'GetK8sVersionsParams',
    responseType: 'GetK8sVersionsResponse',
    module: 'Kubernetes部署'
  },
  /**
   * 获取集群机器列表接口
   */
  getMachines: {
    name: 'getMachines',
    method: 'GET' as const,
    url: '/api/k8s/deploy/machines',
    description: '获取可用于部署K8s集群的机器列表',
    requestType: 'GetMachinesParams',
    responseType: 'GetMachinesResponse',
    module: 'Kubernetes部署'
  },
  /**
   * 校验集群名称唯一性接口
   */
  checkClusterName: {
    name: 'checkClusterName',
    method: 'GET' as const,
    url: '/api/k8s/deploy/check-name',
    description: '校验集群名称是否唯一',
    requestType: 'CheckClusterNameParams',
    responseType: 'CheckClusterNameResponse',
    module: 'Kubernetes部署'
  },
  /**
   * 提交K8s集群部署配置接口
   */
  submitDeployConfig: {
    name: 'submitDeployConfig',
    method: 'POST' as const,
    url: '/api/k8s/deploy/submit',
    description: '提交Kubernetes集群部署配置',
    requestType: 'SubmitDeployConfigParams',
    responseType: 'SubmitDeployConfigResponse',
    module: 'Kubernetes部署'
  },
  /**
   * 获取K8s集群部署进度接口
   */
  getDeployProgress: {
    name: 'getDeployProgress',
    method: 'GET' as const,
    url: '/api/k8s/deploy/progress',
    description: '获取Kubernetes集群部署进度',
    requestType: 'GetDeployProgressParams',
    responseType: 'GetDeployProgressResponse',
    module: 'Kubernetes部署'
  },
  /**
   * 获取K8s集群部署日志接口
   */
  getDeployLogs: {
    name: 'getDeployLogs',
    method: 'GET' as const,
    url: '/api/k8s/deploy/logs',
    description: '获取Kubernetes集群部署日志',
    requestType: 'GetDeployLogsParams',
    responseType: 'GetDeployLogsResponse',
    module: 'Kubernetes部署'
  }
}

// ====================== 监控告警相关接口 ======================

export const API_MONITORING = {
  /**
   * 获取监控配置列表接口
   */
  getMonitoringConfigList: {
    name: 'getMonitoringConfigList',
    method: 'GET' as const,
    url: '/api/monitoring/configs',
    description: '获取所有监控配置的列表',
    requestType: 'void',
    responseType: 'GetMonitoringConfigListResponse',
    module: '监控告警'
  },
  /**
   * 获取单个监控配置接口
   */
  getMonitoringConfig: {
    name: 'getMonitoringConfig',
    method: 'GET' as const,
    url: '/api/monitoring/configs/:id',
    description: '获取指定监控配置的详细信息',
    requestType: 'string',
    responseType: 'GetMonitoringConfigResponse',
    module: '监控告警'
  },
  /**
   * 创建监控配置接口
   */
  createMonitoringConfig: {
    name: 'createMonitoringConfig',
    method: 'POST' as const,
    url: '/api/monitoring/configs',
    description: '创建新的监控配置',
    requestType: 'CreateMonitoringConfigRequest',
    responseType: 'CreateMonitoringConfigResponse',
    module: '监控告警'
  },
  /**
   * 更新监控配置接口
   */
  updateMonitoringConfig: {
    name: 'updateMonitoringConfig',
    method: 'PUT' as const,
    url: '/api/monitoring/configs/:id',
    description: '更新指定的监控配置',
    requestType: 'string, CreateMonitoringConfigRequest',
    responseType: 'CreateMonitoringConfigResponse',
    module: '监控告警'
  },
  /**
   * 删除监控配置接口
   */
  deleteMonitoringConfig: {
    name: 'deleteMonitoringConfig',
    method: 'DELETE' as const,
    url: '/api/monitoring/configs/:id',
    description: '删除指定的监控配置',
    requestType: 'string',
    responseType: 'DeleteMonitoringConfigResponse',
    module: '监控告警'
  },
  /**
   * 获取告警规则列表接口
   */
  getAlertRules: {
    name: 'getAlertRules',
    method: 'GET' as const,
    url: '/api/monitoring/alert-rules',
    description: '获取所有告警规则的列表',
    requestType: 'void',
    responseType: 'GetAlertRulesResponse',
    module: '监控告警'
  },
  /**
   * 创建告警规则接口
   */
  createAlertRule: {
    name: 'createAlertRule',
    method: 'POST' as const,
    url: '/api/monitoring/alert-rules',
    description: '创建新的告警规则',
    requestType: 'any',
    responseType: 'SaveAlertRuleResponse',
    module: '监控告警'
  },
  /**
   * 更新告警规则接口
   */
  updateAlertRule: {
    name: 'updateAlertRule',
    method: 'PUT' as const,
    url: '/api/monitoring/alert-rules/:id',
    description: '更新指定的告警规则',
    requestType: 'string, any',
    responseType: 'SaveAlertRuleResponse',
    module: '监控告警'
  },
  /**
   * 删除告警规则接口
   */
  deleteAlertRule: {
    name: 'deleteAlertRule',
    method: 'DELETE' as const,
    url: '/api/monitoring/alert-rules/:id',
    description: '删除指定的告警规则',
    requestType: 'string',
    responseType: 'DeleteAlertRuleResponse',
    module: '监控告警'
  }
}

// ====================== 代理配置相关接口 ======================

export const API_PROXY = {
  /**
   * 获取代理配置列表接口
   */
  getProxyConfigList: {
    name: 'getProxyConfigList',
    method: 'GET' as const,
    url: '/api/proxy/config/list',
    description: '获取所有代理配置的列表，支持分页和筛选',
    requestType: 'GetProxyConfigListParams',
    responseType: 'GetProxyConfigListResponse',
    module: '代理配置'
  },
  /**
   * 获取代理配置详情接口
   */
  getProxyConfigDetail: {
    name: 'getProxyConfigDetail',
    method: 'GET' as const,
    url: '/api/proxy/config/detail',
    description: '获取指定代理配置的详细信息',
    requestType: 'GetProxyConfigDetailParams',
    responseType: 'GetProxyConfigDetailResponse',
    module: '代理配置'
  },
  /**
   * 保存代理配置接口
   */
  saveProxyConfig: {
    name: 'saveProxyConfig',
    method: 'POST' as const,
    url: '/api/proxy/config/save',
    description: '保存代理配置（新增或更新）',
    requestType: 'SaveProxyConfigParams',
    responseType: 'SaveProxyConfigResponse',
    module: '代理配置'
  },
  /**
   * 删除代理配置接口
   */
  deleteProxyConfig: {
    name: 'deleteProxyConfig',
    method: 'DELETE' as const,
    url: '/api/proxy/config/delete',
    description: '删除指定的代理配置',
    requestType: 'DeleteProxyConfigParams',
    responseType: 'DeleteProxyConfigResponse',
    module: '代理配置'
  },
  /**
   * 应用代理配置接口
   */
  applyProxyConfig: {
    name: 'applyProxyConfig',
    method: 'POST' as const,
    url: '/api/proxy/config/apply',
    description: '应用指定的代理配置',
    requestType: 'ApplyProxyConfigParams',
    responseType: 'ApplyProxyConfigResponse',
    module: '代理配置'
  }
}

// ====================== 用户管理相关接口 ======================

export const API_USER = {
  /**
   * 获取用户列表接口
   */
  getUserList: {
    name: 'getUserList',
    method: 'GET' as const,
    url: '/api/user',
    description: '获取所有用户的列表数据，支持分页和筛选',
    requestType: 'UserListParams',
    responseType: 'UserListResponse',
    module: '用户管理'
  },
  /**
   * 获取用户详情接口
   */
  getUserDetail: {
    name: 'getUserDetail',
    method: 'GET' as const,
    url: '/api/user/:id',
    description: '获取指定用户的详细信息',
    requestType: 'number',
    responseType: 'User',
    module: '用户管理'
  },
  /**
   * 添加用户接口
   */
  addUser: {
    name: 'addUser',
    method: 'POST' as const,
    url: '/api/user',
    description: '添加新的用户信息',
    requestType: 'UserForm',
    responseType: 'User',
    module: '用户管理'
  },
  /**
   * 更新用户接口
   */
  updateUser: {
    name: 'updateUser',
    method: 'PUT' as const,
    url: '/api/user/:id',
    description: '更新指定用户的信息',
    requestType: 'number, UserForm',
    responseType: 'User',
    module: '用户管理'
  },
  /**
   * 删除用户接口
   */
  deleteUser: {
    name: 'deleteUser',
    method: 'DELETE' as const,
    url: '/api/user/:id',
    description: '删除指定的用户信息',
    requestType: 'number',
    responseType: 'void',
    module: '用户管理'
  },
  /**
   * 批量删除用户接口
   */
  batchDeleteUser: {
    name: 'batchDeleteUser',
    method: 'DELETE' as const,
    url: '/api/user/batch',
    description: '批量删除多个用户信息',
    requestType: 'number[]',
    responseType: 'void',
    module: '用户管理'
  },
  /**
   * 更新用户角色接口
   */
  updateUserRole: {
    name: 'updateUserRole',
    method: 'PATCH' as const,
    url: '/api/user/:id/role',
    description: '更新指定用户的角色',
    requestType: 'number, string',
    responseType: 'User',
    module: '用户管理'
  }
}

// ====================== 作业中心相关接口 ======================

export const API_JOB = {
  /**
   * 获取可用机器列表接口
   */
  getAvailableMachines: {
    name: 'getAvailableMachines',
    method: 'GET' as const,
    url: '/api/job/machines',
    description: '获取当前用户权限下的可用机器列表',
    requestType: 'void',
    responseType: 'Machine[]',
    module: '作业中心'
  },
  /**
   * 执行命令接口
   */
  executeCommand: {
    name: 'executeCommand',
    method: 'POST' as const,
    url: '/api/job/execute',
    description: '在选择的机器上执行命令',
    requestType: 'ExecuteCommandParams',
    responseType: 'ExecuteCommandResponse',
    module: '作业中心'
  },
  /**
   * 获取执行结果接口
   */
  getExecutionResult: {
    name: 'getExecutionResult',
    method: 'GET' as const,
    url: '/api/job/result/:jobId',
    description: '获取命令执行结果',
    requestType: 'string',
    responseType: 'ExecutionResultResponse',
    module: '作业中心'
  }
}

// ====================== 初始化工具相关接口 ======================

export const API_INIT_TOOLS = {
  /**
   * 获取系统参数接口
   */
  getSystemParams: {
    name: 'getSystemParams',
    method: 'GET' as const,
    url: '/api/init-tools/system-params',
    description: '获取系统参数优化配置',
    requestType: 'void',
    responseType: 'SystemParam[]',
    module: '初始化工具'
  },
  /**
   * 更新系统参数接口
   */
  updateSystemParams: {
    name: 'updateSystemParams',
    method: 'POST' as const,
    url: '/api/init-tools/system-params',
    description: '更新系统参数优化配置',
    requestType: 'SystemParamUpdateParams',
    responseType: 'UpdateResponse',
    module: '初始化工具'
  },
  /**
   * 时间同步接口
   */
  syncTime: {
    name: 'syncTime',
    method: 'POST' as const,
    url: '/api/init-tools/time-sync',
    description: '执行时间同步操作',
    requestType: 'TimeSyncParams',
    responseType: 'UpdateResponse',
    module: '初始化工具'
  },
  /**
   * 安全加固接口
   */
  hardenSecurity: {
    name: 'hardenSecurity',
    method: 'POST' as const,
    url: '/api/init-tools/security-harden',
    description: '执行系统安全加固',
    requestType: 'SecurityHardenParams',
    responseType: 'UpdateResponse',
    module: '初始化工具'
  },
  /**
   * 磁盘优化接口
   */
  optimizeDisk: {
    name: 'optimizeDisk',
    method: 'POST' as const,
    url: '/api/init-tools/disk-optimize',
    description: '执行磁盘分区优化',
    requestType: 'DiskOptimizeParams',
    responseType: 'UpdateResponse',
    module: '初始化工具'
  }
}

// ====================== 安全与审计相关接口 ======================

export const API_SECURITY_AUDIT = {
  /**
   * 获取操作日志列表接口
   */
  getOperationLogs: {
    name: 'getOperationLogs',
    method: 'GET' as const,
    url: '/api/security-audit/operation-logs',
    description: '获取操作日志列表，支持分页和筛选',
    requestType: 'OperationLogParams',
    responseType: 'OperationLogListResponse',
    module: '安全与审计'
  },
  /**
   * 获取操作日志详情接口
   */
  getOperationLogDetail: {
    name: 'getOperationLogDetail',
    method: 'GET' as const,
    url: '/api/security-audit/operation-logs/:id',
    description: '获取操作日志详情',
    requestType: 'number',
    responseType: 'OperationLog',
    module: '安全与审计'
  },
  /**
   * 导出操作日志接口
   */
  exportOperationLogs: {
    name: 'exportOperationLogs',
    method: 'GET' as const,
    url: '/api/security-audit/operation-logs/export',
    description: '导出操作日志',
    requestType: 'OperationLogParams',
    responseType: 'Blob',
    module: '安全与审计'
  },
  /**
   * 获取权限列表接口
   */
  getPermissions: {
    name: 'getPermissions',
    method: 'GET' as const,
    url: '/api/security-audit/permissions',
    description: '获取权限列表，支持分页和筛选',
    requestType: 'PermissionListParams',
    responseType: 'PermissionListResponse',
    module: '安全与审计'
  },
  /**
   * 添加权限接口
   */
  addPermission: {
    name: 'addPermission',
    method: 'POST' as const,
    url: '/api/security-audit/permissions',
    description: '添加权限',
    requestType: 'Permission',
    responseType: 'Permission',
    module: '安全与审计'
  },
  /**
   * 更新权限接口
   */
  updatePermission: {
    name: 'updatePermission',
    method: 'PUT' as const,
    url: '/api/security-audit/permissions/:id',
    description: '更新权限',
    requestType: 'number, Permission',
    responseType: 'Permission',
    module: '安全与审计'
  },
  /**
   * 删除权限接口
   */
  deletePermission: {
    name: 'deletePermission',
    method: 'DELETE' as const,
    url: '/api/security-audit/permissions/:id',
    description: '删除权限',
    requestType: 'number',
    responseType: 'void',
    module: '安全与审计'
  },
  /**
   * 批量删除权限接口
   */
  batchDeletePermissions: {
    name: 'batchDeletePermissions',
    method: 'DELETE' as const,
    url: '/api/security-audit/permissions/batch',
    description: '批量删除权限',
    requestType: 'number[]',
    responseType: 'void',
    module: '安全与审计'
  },
  /**
   * 获取角色权限列表接口
   */
  getRolePermissions: {
    name: 'getRolePermissions',
    method: 'GET' as const,
    url: '/api/security-audit/roles/:role/permissions',
    description: '获取角色权限列表',
    requestType: 'string',
    responseType: 'PermissionListResponse',
    module: '安全与审计'
  },
  /**
   * 分配角色权限接口
   */
  assignRolePermissions: {
    name: 'assignRolePermissions',
    method: 'POST' as const,
    url: '/api/security-audit/roles/:role/permissions',
    description: '分配角色权限',
    requestType: 'string, number[]',
    responseType: 'void',
    module: '安全与审计'
  }
}

// ====================== 高级功能相关接口 ======================

export const API_ADVANCED = {
  /**
   * 获取备份列表接口
   */
  getBackups: {
    name: 'getBackups',
    method: 'GET' as const,
    url: '/api/advanced/backups',
    description: '获取备份列表，支持分页和筛选',
    requestType: 'BackupParams',
    responseType: 'BackupListResponse',
    module: '高级功能'
  },
  /**
   * 获取备份详情接口
   */
  getBackupDetail: {
    name: 'getBackupDetail',
    method: 'GET' as const,
    url: '/api/advanced/backups/:id',
    description: '获取备份详情',
    requestType: 'number',
    responseType: 'Backup',
    module: '高级功能'
  },
  /**
   * 创建备份接口
   */
  createBackup: {
    name: 'createBackup',
    method: 'POST' as const,
    url: '/api/advanced/backups',
    description: '创建备份',
    requestType: '{ name: string; description?: string }',
    responseType: 'Backup',
    module: '高级功能'
  },
  /**
   * 恢复备份接口
   */
  restoreBackup: {
    name: 'restoreBackup',
    method: 'POST' as const,
    url: '/api/advanced/backups/:id/restore',
    description: '恢复备份',
    requestType: 'number',
    responseType: 'void',
    module: '高级功能'
  },
  /**
   * 删除备份接口
   */
  deleteBackup: {
    name: 'deleteBackup',
    method: 'DELETE' as const,
    url: '/api/advanced/backups/:id',
    description: '删除备份',
    requestType: 'number',
    responseType: 'void',
    module: '高级功能'
  },
  /**
   * 批量删除备份接口
   */
  batchDeleteBackups: {
    name: 'batchDeleteBackups',
    method: 'DELETE' as const,
    url: '/api/advanced/backups/batch',
    description: '批量删除备份',
    requestType: 'number[]',
    responseType: 'void',
    module: '高级功能'
  },
  /**
   * 获取备份进度接口
   */
  getBackupProgress: {
    name: 'getBackupProgress',
    method: 'GET' as const,
    url: '/api/advanced/backups/:id/progress',
    description: '获取备份进度',
    requestType: 'number',
    responseType: '{ progress: number; status: string }',
    module: '高级功能'
  },
  /**
   * 获取性能数据接口
   */
  getPerformanceData: {
    name: 'getPerformanceData',
    method: 'GET' as const,
    url: '/api/advanced/performance',
    description: '获取性能数据',
    requestType: 'PerformanceParams',
    responseType: 'PerformanceDataResponse',
    module: '高级功能'
  },
  /**
   * 获取性能报告接口
   */
  getPerformanceReport: {
    name: 'getPerformanceReport',
    method: 'GET' as const,
    url: '/api/advanced/performance/report/:id',
    description: '获取性能报告',
    requestType: 'number',
    responseType: 'PerformanceReport',
    module: '高级功能'
  },
  /**
   * 生成性能报告接口
   */
  generatePerformanceReport: {
    name: 'generatePerformanceReport',
    method: 'POST' as const,
    url: '/api/advanced/performance/report/generate',
    description: '生成性能报告',
    requestType: 'PerformanceParams',
    responseType: 'PerformanceReport',
    module: '高级功能'
  },
  /**
   * 导出性能报告接口
   */
  exportPerformanceReport: {
    name: 'exportPerformanceReport',
    method: 'GET' as const,
    url: '/api/advanced/performance/report/:id/export',
    description: '导出性能报告',
    requestType: 'number',
    responseType: 'Blob',
    module: '高级功能'
  },
  /**
   * 获取系统性能指标接口
   */
  getSystemPerformanceMetrics: {
    name: 'getSystemPerformanceMetrics',
    method: 'GET' as const,
    url: '/api/advanced/performance/metrics',
    description: '获取系统性能指标',
    requestType: 'void',
    responseType: 'PerformanceData',
    module: '高级功能'
  }
}

// ====================== API请求函数实现 ======================

// 认证相关接口
export const login = (data: LoginForm): Promise<LoginResponse> => {
  return request.post(API_AUTH.login.url, data)
}

export const logout = (): Promise<void> => {
  return request.post(API_AUTH.logout.url)
}

export const getUserInfo = (): Promise<User> => {
  return request.get(API_AUTH.getUserInfo.url)
}

// 仪表盘相关接口
export const getDashboardData = (): Promise<GetDashboardDataResponse> => {
  return request.get(API_DASHBOARD.getDashboardData.url)
}

// 机器管理相关接口
export const getMachineList = (params: MachineListParams): Promise<MachineListResponse> => {
  return request.get(API_MACHINE.getMachineList.url, { params })
}

export const getMachineDetail = (id: number): Promise<Machine> => {
  return request.get(API_MACHINE.getMachineDetail.url.replace(':id', id.toString()))
}

export const addMachine = (data: MachineForm): Promise<Machine> => {
  return request.post(API_MACHINE.addMachine.url, data)
}

export const updateMachine = (id: number, data: MachineForm): Promise<Machine> => {
  return request.put(API_MACHINE.updateMachine.url.replace(':id', id.toString()), data)
}

export const deleteMachine = (id: number): Promise<void> => {
  return request.delete(API_MACHINE.deleteMachine.url.replace(':id', id.toString()))
}

export const batchDeleteMachine = (ids: number[]): Promise<void> => {
  return request.delete(API_MACHINE.batchDeleteMachine.url, { data: { ids } })
}

export const updateMachineStatus = (id: number, status: string): Promise<Machine> => {
  return request.patch(API_MACHINE.updateMachineStatus.url.replace(':id', id.toString()), { status })
}

export const registerMachine = (id: number): Promise<Machine> => {
  return request.post(API_MACHINE.registerMachine.url.replace(':id', id.toString()))
}

// 服务管理相关接口
export const deployService = (data: DeployServiceParams): Promise<DeployServiceResponse> => {
  return request.post(API_SERVICE.deployService.url, data)
}

export const getServiceList = (params?: GetServiceListParams): Promise<GetServiceListResponse> => {
  return request.get(API_SERVICE.getServiceList.url, { params })
}

export const getServiceDetail = (params: GetServiceDetailParams): Promise<GetServiceDetailResponse> => {
  return request.get(API_SERVICE.getServiceDetail.url, { params })
}

export const startService = (params: ServiceOperationParams): Promise<ServiceOperationResponse> => {
  return request.post(API_SERVICE.startService.url, params)
}

export const stopService = (params: ServiceOperationParams): Promise<ServiceOperationResponse> => {
  return request.post(API_SERVICE.stopService.url, params)
}

export const restartService = (params: ServiceOperationParams): Promise<ServiceOperationResponse> => {
  return request.post(API_SERVICE.restartService.url, params)
}

export const deleteService = (params: ServiceOperationParams): Promise<ServiceOperationResponse> => {
  return request.delete(API_SERVICE.deleteService.url, { params })
}

export const batchDeleteServices = (data: BatchDeleteServicesParams): Promise<BatchDeleteServicesResponse> => {
  return request.post(API_SERVICE.batchDeleteServices.url, data)
}

export const getLinuxServiceList = (params?: GetLinuxServiceListParams): Promise<GetLinuxServiceListResponse> => {
  return request.get(API_SERVICE.getLinuxServiceList.url, { params })
}

export const operateLinuxService = (data: LinuxServiceOperationParams): Promise<LinuxServiceOperationResponse> => {
  return request.post(API_SERVICE.operateLinuxService.url, data)
}

// Kubernetes部署相关接口
export const getK8sVersions = (params?: GetK8sVersionsParams): Promise<GetK8sVersionsResponse> => {
  return request.get(API_K8S_DEPLOY.getK8sVersions.url, { params })
}

export const getMachines = (params?: GetMachinesParams): Promise<GetMachinesResponse> => {
  return request.get(API_K8S_DEPLOY.getMachines.url, { params })
}

export const checkClusterName = (params: CheckClusterNameParams): Promise<CheckClusterNameResponse> => {
  return request.get(API_K8S_DEPLOY.checkClusterName.url, { params })
}

export const submitDeployConfig = (data: SubmitDeployConfigParams): Promise<SubmitDeployConfigResponse> => {
  return request.post(API_K8S_DEPLOY.submitDeployConfig.url, data)
}

export const getDeployProgress = (params: GetDeployProgressParams): Promise<GetDeployProgressResponse> => {
  return request.get(API_K8S_DEPLOY.getDeployProgress.url, { params })
}

export const getDeployLogs = (params: GetDeployLogsParams): Promise<GetDeployLogsResponse> => {
  return request.get(API_K8S_DEPLOY.getDeployLogs.url, { params })
}

// 监控告警相关接口
export const getMonitoringConfigList = (): Promise<GetMonitoringConfigListResponse> => {
  return request.get(API_MONITORING.getMonitoringConfigList.url)
}

export const getMonitoringConfig = (id: string): Promise<GetMonitoringConfigResponse> => {
  return request.get(API_MONITORING.getMonitoringConfig.url.replace(':id', id))
}

export const createMonitoringConfig = (data: CreateMonitoringConfigRequest): Promise<CreateMonitoringConfigResponse> => {
  return request.post(API_MONITORING.createMonitoringConfig.url, data)
}

export const updateMonitoringConfig = (id: string, data: CreateMonitoringConfigRequest): Promise<CreateMonitoringConfigResponse> => {
  return request.put(API_MONITORING.updateMonitoringConfig.url.replace(':id', id), data)
}

export const deleteMonitoringConfig = (id: string): Promise<DeleteMonitoringConfigResponse> => {
  return request.delete(API_MONITORING.deleteMonitoringConfig.url.replace(':id', id))
}

export const getAlertRules = (): Promise<GetAlertRulesResponse> => {
  return request.get(API_MONITORING.getAlertRules.url)
}

export const createAlertRule = (data: any): Promise<SaveAlertRuleResponse> => {
  return request.post(API_MONITORING.createAlertRule.url, data)
}

export const updateAlertRule = (id: string, data: any): Promise<SaveAlertRuleResponse> => {
  return request.put(API_MONITORING.updateAlertRule.url.replace(':id', id), data)
}

export const deleteAlertRule = (id: string): Promise<DeleteAlertRuleResponse> => {
  return request.delete(API_MONITORING.deleteAlertRule.url.replace(':id', id))
}

// 代理配置相关接口
export const getProxyConfigList = (params?: GetProxyConfigListParams): Promise<GetProxyConfigListResponse> => {
  return request.get(API_PROXY.getProxyConfigList.url, { params })
}

export const getProxyConfigDetail = (params: GetProxyConfigDetailParams): Promise<GetProxyConfigDetailResponse> => {
  return request.get(API_PROXY.getProxyConfigDetail.url, { params })
}

export const saveProxyConfig = (data: SaveProxyConfigParams): Promise<SaveProxyConfigResponse> => {
  return request.post(API_PROXY.saveProxyConfig.url, data)
}

export const deleteProxyConfig = (params: DeleteProxyConfigParams): Promise<DeleteProxyConfigResponse> => {
  return request.delete(API_PROXY.deleteProxyConfig.url, { params })
}

export const applyProxyConfig = (data: ApplyProxyConfigParams): Promise<ApplyProxyConfigResponse> => {
  return request.post(API_PROXY.applyProxyConfig.url, data)
}

// 用户管理相关接口
export const getUserList = (params: UserListParams): Promise<UserListResponse> => {
  return request.get(API_USER.getUserList.url, { params })
}

export const getUserDetail = (id: number): Promise<User> => {
  return request.get(API_USER.getUserDetail.url.replace(':id', id.toString()))
}

export const addUser = (data: UserForm): Promise<User> => {
  return request.post(API_USER.addUser.url, data)
}

export const updateUser = (id: number, data: UserForm): Promise<User> => {
  return request.put(API_USER.updateUser.url.replace(':id', id.toString()), data)
}

export const deleteUser = (id: number): Promise<void> => {
  return request.delete(API_USER.deleteUser.url.replace(':id', id.toString()))
}

export const batchDeleteUser = (ids: number[]): Promise<void> => {
  return request.delete(API_USER.batchDeleteUser.url, { data: { ids } })
}

export const updateUserRole = (id: number, role: string): Promise<User> => {
  return request.patch(API_USER.updateUserRole.url.replace(':id', id.toString()), { role })
}

// 作业中心相关接口
export const getAvailableMachines = (): Promise<Machine[]> => {
  return request.get(API_JOB.getAvailableMachines.url)
}

export const executeCommand = (data: any): Promise<any> => {
  return request.post(API_JOB.executeCommand.url, data)
}

export const getExecutionResult = (jobId: string): Promise<any> => {
  return request.get(API_JOB.getExecutionResult.url.replace(':jobId', jobId))
}

// 初始化工具相关接口
export const getSystemParams = (): Promise<any> => {
  return request.get(API_INIT_TOOLS.getSystemParams.url)
}

export const updateSystemParams = (data: any): Promise<any> => {
  return request.post(API_INIT_TOOLS.updateSystemParams.url, data)
}

export const syncTime = (data: any): Promise<any> => {
  return request.post(API_INIT_TOOLS.syncTime.url, data)
}

export const hardenSecurity = (data: any): Promise<any> => {
  return request.post(API_INIT_TOOLS.hardenSecurity.url, data)
}

export const optimizeDisk = (data: any): Promise<any> => {
  return request.post(API_INIT_TOOLS.optimizeDisk.url, data)
}

// 安全与审计相关接口
export const getOperationLogs = (params: OperationLogParams): Promise<OperationLogListResponse> => {
  return request.get(API_SECURITY_AUDIT.getOperationLogs.url, { params })
}

export const getOperationLogDetail = (id: number): Promise<OperationLog> => {
  return request.get(API_SECURITY_AUDIT.getOperationLogDetail.url.replace(':id', id.toString()))
}

export const exportOperationLogs = (params: OperationLogParams): Promise<Blob> => {
  return request.get(API_SECURITY_AUDIT.exportOperationLogs.url, { params, responseType: 'blob' })
}

export const getPermissions = (params: PermissionListParams): Promise<PermissionListResponse> => {
  return request.get(API_SECURITY_AUDIT.getPermissions.url, { params })
}

export const addPermission = (data: Permission): Promise<Permission> => {
  return request.post(API_SECURITY_AUDIT.addPermission.url, data)
}

export const updatePermission = (id: number, data: Permission): Promise<Permission> => {
  return request.put(API_SECURITY_AUDIT.updatePermission.url.replace(':id', id.toString()), data)
}

export const deletePermission = (id: number): Promise<void> => {
  return request.delete(API_SECURITY_AUDIT.deletePermission.url.replace(':id', id.toString()))
}

export const batchDeletePermissions = (ids: number[]): Promise<void> => {
  return request.delete(API_SECURITY_AUDIT.batchDeletePermissions.url, { data: { ids } })
}

export const getRolePermissions = (role: string): Promise<PermissionListResponse> => {
  return request.get(API_SECURITY_AUDIT.getRolePermissions.url.replace(':role', role))
}

export const assignRolePermissions = (role: string, permissionIds: number[]): Promise<void> => {
  return request.post(API_SECURITY_AUDIT.assignRolePermissions.url.replace(':role', role), { permissionIds })
}

// 高级功能相关接口
export const getBackups = (params: BackupParams): Promise<BackupListResponse> => {
  return request.get(API_ADVANCED.getBackups.url, { params })
}

export const getBackupDetail = (id: number): Promise<Backup> => {
  return request.get(API_ADVANCED.getBackupDetail.url.replace(':id', id.toString()))
}

export const createBackup = (data: { name: string; description?: string }): Promise<Backup> => {
  return request.post(API_ADVANCED.createBackup.url, data)
}

export const restoreBackup = (id: number): Promise<void> => {
  return request.post(API_ADVANCED.restoreBackup.url.replace(':id', id.toString()))
}

export const deleteBackup = (id: number): Promise<void> => {
  return request.delete(API_ADVANCED.deleteBackup.url.replace(':id', id.toString()))
}

export const batchDeleteBackups = (ids: number[]): Promise<void> => {
  return request.delete(API_ADVANCED.batchDeleteBackups.url, { data: { ids } })
}

export const getBackupProgress = (id: number): Promise<{ progress: number; status: string }> => {
  return request.get(API_ADVANCED.getBackupProgress.url.replace(':id', id.toString()))
}

export const getPerformanceData = (params: PerformanceParams): Promise<PerformanceDataResponse> => {
  return request.get(API_ADVANCED.getPerformanceData.url, { params })
}

export const getPerformanceReport = (id: number): Promise<PerformanceReport> => {
  return request.get(API_ADVANCED.getPerformanceReport.url.replace(':id', id.toString()))
}

export const generatePerformanceReport = (params: PerformanceParams): Promise<PerformanceReport> => {
  return request.post(API_ADVANCED.generatePerformanceReport.url, params)
}

export const exportPerformanceReport = (id: number): Promise<Blob> => {
  return request.get(API_ADVANCED.exportPerformanceReport.url.replace(':id', id.toString()), { responseType: 'blob' })
}

export const getSystemPerformanceMetrics = (): Promise<PerformanceData> => {
  return request.get(API_ADVANCED.getSystemPerformanceMetrics.url)
}

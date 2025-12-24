import request from '../utils/request'
import type {
  GetK8sVersionsParams,
  GetK8sVersionsResponse,
  GetMachinesParams,
  GetMachinesResponse,
  CheckClusterNameParams,
  CheckClusterNameResponse,
  SubmitDeployConfigParams,
  SubmitDeployConfigResponse,
  GetDeployProgressParams,
  GetDeployProgressResponse,
  GetDeployLogsParams,
  GetDeployLogsResponse
} from '../types/k8s-deploy'

/**
 * 获取支持的K8s版本列表
 * @param params 请求参数
 * @returns K8s版本列表
 */
export const getK8sVersions = (params?: GetK8sVersionsParams): Promise<GetK8sVersionsResponse> => {
  return request.get('/api/k8s/deploy/versions', { params })
}

/**
 * 获取集群机器列表
 * @param params 请求参数（可选：状态、关键词、CPU最小值、内存最小值）
 * @returns 机器列表
 */
export const getMachines = (params?: GetMachinesParams): Promise<GetMachinesResponse> => {
  return request.get('/api/k8s/deploy/machines', { params })
}

/**
 * 校验集群名称唯一性
 * @param params 请求参数（集群名称）
 * @returns 是否唯一（true表示唯一，false表示已存在）
 */
export const checkClusterName = (params: CheckClusterNameParams): Promise<CheckClusterNameResponse> => {
  return request.get('/api/k8s/deploy/check-name', { params })
}

/**
 * 提交K8s集群部署配置
 * @param data 部署配置数据
 * @returns 部署ID
 */
export const submitDeployConfig = (data: SubmitDeployConfigParams): Promise<SubmitDeployConfigResponse> => {
  return request.post('/api/k8s/deploy/submit', data)
}

/**
 * 获取K8s集群部署进度
 * @param params 请求参数（部署ID）
 * @returns 部署进度信息
 */
export const getDeployProgress = (params: GetDeployProgressParams): Promise<GetDeployProgressResponse> => {
  return request.get('/api/k8s/deploy/progress', { params })
}

/**
 * 获取K8s集群部署日志
 * @param params 请求参数（部署ID、偏移量、限制条数）
 * @returns 部署日志信息
 */
export const getDeployLogs = (params: GetDeployLogsParams): Promise<GetDeployLogsResponse> => {
  return request.get('/api/k8s/deploy/logs', { params })
}

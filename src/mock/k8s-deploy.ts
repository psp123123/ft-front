import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟K8s版本列表
const mockK8sVersions = [
  {
    version: 'v1.27.8',
    description: '推荐版本 - 稳定可靠，支持最新特性',
    recommended: true
  },
  {
    version: 'v1.26.10',
    description: '长期支持版本 - 稳定可靠',
    recommended: false
  },
  {
    version: 'v1.28.4',
    description: '最新版本 - 包含最新功能，适合测试环境',
    recommended: false
  },
  {
    version: 'v1.25.15',
    description: '旧版稳定版 - 维护周期即将结束',
    recommended: false
  }
]

// 模拟机器列表（用于K8s部署）
const mockMachines = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      'name': '@ctitle(4, 8)',
      'ip': '@ip',
      'cpu|2-16': 2,
      'memory|4096-65536': 4096,
      'disk|100-2000': 100,
      'status|1': ['online', 'offline', 'maintenance'],
      'os': '@pick(["Ubuntu 20.04", "Ubuntu 22.04", "CentOS 7", "CentOS 8", "Debian 11"])',
      'kernel': '4.15.0-192-generic',
    }
  ]
})

// 已存在的集群名称列表
const existingClusterNames = ['k8s-cluster-1', 'k8s-cluster-2', 'test-cluster']

// 模拟部署进度
const deployProgressMap = new Map<string, any>()

// 模拟部署日志
const deployLogsMap = new Map<string, any>()

const mockK8sDeploy: MockMethod[] = [
  // 获取支持的K8s版本列表
  {
    url: '/ft-api/k8s/deploy/versions',
    method: 'get',
    response: () => {
      return {
        code: 200,
        data: mockK8sVersions,
        msg: '获取成功'
      }
    }
  },

  // 获取集群机器列表
  {
    url: '/ft-api/k8s/deploy/machines',
    method: 'get',
    response: ({ query }: any) => {
      const { status = '', keyword = '', minCpu = 0, minMemory = 0 } = query
      
      let filteredList = [...mockMachines.list]
      
      // 按状态筛选
      if (status) {
        filteredList = filteredList.filter(item => item.status === status)
      }
      
      // 按关键词筛选（名称或IP）
      if (keyword) {
        filteredList = filteredList.filter(item => 
          item.name.includes(keyword) || item.ip.includes(keyword)
        )
      }
      
      // 按CPU最小值筛选
      if (minCpu) {
        filteredList = filteredList.filter(item => item.cpu >= Number(minCpu))
      }
      
      // 按内存最小值筛选
      if (minMemory) {
        filteredList = filteredList.filter(item => item.memory >= Number(minMemory))
      }
      
      return {
        code: 200,
        data: filteredList,
        msg: '获取成功'
      }
    }
  },

  // 校验集群名称唯一性
  {
    url: '/ft-api/k8s/deploy/check-name',
    method: 'get',
    response: ({ query }: any) => {
      const { clusterName } = query
      
      if (!clusterName) {
        return {
          code: 400,
          data: false,
          msg: '集群名称不能为空'
        }
      }
      
      const isUnique = !existingClusterNames.includes(clusterName)
      
      return {
        code: 200,
        data: isUnique,
        msg: isUnique ? '集群名称可用' : '集群名称已存在'
      }
    }
  },

  // 提交K8s集群部署配置
  {
    url: '/ft-api/k8s/deploy/submit',
    method: 'post',
    response: ({ body }: any) => {
      // 生成唯一部署ID
      const deployId = Mock.mock('@guid')
      
      // 保存部署配置
      // deployConfig变量移除，因为未使用
      
      // 初始化部署进度
      deployProgressMap.set(deployId, {
        progress: 0,
        status: 'pending',
        currentStep: '初始化部署',
        stepProgress: 0,
        startTime: new Date().toISOString(),
        endTime: null,
        error: null
      })
      
      // 初始化部署日志
      deployLogsMap.set(deployId, [
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: `开始部署K8s集群: ${body.clusterName}`,
          step: '初始化部署'
        },
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: `使用K8s版本: ${body.version}`,
          step: '初始化部署'
        },
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: `部署模式: ${body.deployMode === 'single' ? '单节点' : '集群'}`,
          step: '初始化部署'
        }
      ])
      
      // 模拟部署进度更新
      setTimeout(() => {
        const progress = deployProgressMap.get(deployId)
        if (progress) {
          progress.status = 'running'
          progress.progress = 5
          progress.currentStep = '准备环境'
          deployProgressMap.set(deployId, progress)
          
          deployLogsMap.get(deployId).push({
            timestamp: new Date().toISOString(),
            level: 'info',
            message: '开始准备部署环境',
            step: '准备环境'
          })
        }
      }, 2000)
      
      return {
        code: 200,
        data: { deployId },
        msg: '部署配置提交成功'
      }
    }
  },

  // 获取K8s集群部署进度
  {
    url: '/ft-api/k8s/deploy/progress',
    method: 'get',
    response: ({ query }: any) => {
      const { deployId } = query
      
      if (!deployId || !deployProgressMap.has(deployId)) {
        return {
          code: 404,
          data: null,
          msg: '部署任务不存在'
        }
      }
      
      const progress = deployProgressMap.get(deployId)
      
      // 模拟进度更新
      if (progress.status === 'running' && progress.progress < 100) {
        const steps = [
          { name: '准备环境', progress: 20 },
          { name: '安装Master节点', progress: 45 },
          { name: '安装Worker节点', progress: 70 },
          { name: '配置网络', progress: 85 },
          { name: '完成部署', progress: 100 }
        ]
        
        for (const step of steps) {
          if (progress.progress < step.progress) {
            progress.currentStep = step.name
            const stepIndex = steps.indexOf(step)
            const previousStep = stepIndex > 0 ? steps[stepIndex - 1] : undefined
            const previousProgress = previousStep ? previousStep.progress : 0
            progress.stepProgress = Math.min(100, (progress.progress - previousProgress) / (step.progress - previousProgress) * 100)
            progress.progress += 2
            break
          }
        }
        
        // 完成部署
        if (progress.progress >= 100) {
          progress.progress = 100
          progress.status = 'success'
          progress.currentStep = '部署完成'
          progress.stepProgress = 100
          progress.endTime = new Date().toISOString()
          
          deployLogsMap.get(deployId).push({
            timestamp: new Date().toISOString(),
            level: 'info',
            message: 'Kubernetes集群部署完成',
            step: '部署完成'
          })
        } else {
          // 添加日志
          deployLogsMap.get(deployId).push({
            timestamp: new Date().toISOString(),
            level: 'info',
            message: `${progress.currentStep} - ${Math.round(progress.stepProgress)}%`,
            step: progress.currentStep
          })
        }
        
        deployProgressMap.set(deployId, progress)
      }
      
      return {
        code: 200,
        data: progress,
        msg: '获取成功'
      }
    }
  },

  // 获取K8s集群部署日志
  {
    url: '/ft-api/k8s/deploy/logs',
    method: 'get',
    response: ({ query }: any) => {
      const { deployId, offset = 0, limit = 50 } = query
      
      if (!deployId || !deployLogsMap.has(deployId)) {
        return {
          code: 404,
          data: null,
          msg: '部署任务不存在'
        }
      }
      
      const logs = deployLogsMap.get(deployId)
      const total = logs.length
      const startIndex = Number(offset)
      const endIndex = startIndex + Number(limit)
      const paginatedLogs = logs.slice(startIndex, endIndex)
      const hasMore = endIndex < total
      
      return {
        code: 200,
        data: { logs: paginatedLogs, total, hasMore },
        msg: '获取成功'
      }
    }
  }
]

export default mockK8sDeploy
import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟仪表盘数据
const mockDashboardData = () => {
  return {
    resourceUsage: {
      cpu: Mock.Random.float(10, 80, 0, 2), // CPU使用率百分比
      memory: Mock.Random.float(20, 90, 0, 2), // 内存使用率百分比
      disk: Mock.Random.float(30, 70, 0, 2), // 磁盘使用率百分比
      network: {
        in: Mock.Random.float(10, 1000, 0, 2), // 网络入流量 (MB)
        out: Mock.Random.float(10, 1000, 0, 2), // 网络出流量 (MB)
      },
    },
    kubernetesOverview: {
      nodes: Mock.Random.integer(1, 10), // 节点数量
      pods: Mock.Random.integer(10, 100), // Pod总数
      runningPods: Mock.Random.integer(8, 95), // 运行中的Pod数量
      services: Mock.Random.integer(5, 50), // 服务数量
      deployments: Mock.Random.integer(5, 30), // 部署数量
      replicasets: Mock.Random.integer(5, 50), // ReplicaSet数量
    },
    serviceStatusStats: {
      running: Mock.Random.integer(10, 30), // 运行中服务数量
      stopped: Mock.Random.integer(1, 5), // 已停止服务数量
      error: Mock.Random.integer(0, 3), // 错误服务数量
      total: 0, // 总服务数量，将在响应时计算
    },
    recentDeployments: Mock.mock({
      'list|5': [
        {
          'id': '@guid()',
          'name': '@ctitle(4, 10)',
          'image': '@word(5, 10):@word(3, 5)',
          'replicas|1-5': 1,
          'status|1': ['running', 'stopped', 'error'],
          'createTime': '@datetime()',
          'updateTime': '@datetime()',
        }
      ]
    }).list,
    activeAlerts: Mock.Random.integer(0, 10), // 活跃告警数量
  }
}

// Mock API配置
const dashboardMock: MockMethod[] = [
  // 获取仪表盘数据
  {
    url: '/ft-api/api/dashboard/data',
    method: 'get',
    response: () => {
      const dashboardData = mockDashboardData()
      // 计算总服务数量
      dashboardData.serviceStatusStats.total = 
        dashboardData.serviceStatusStats.running + 
        dashboardData.serviceStatusStats.stopped + 
        dashboardData.serviceStatusStats.error
      
      return {
        code: 200,
        data: dashboardData,
        msg: '获取仪表盘数据成功'
      }
    }
  },
]

export default dashboardMock

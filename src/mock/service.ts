import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟服务列表
const mockServices = Mock.mock({
  'list|15': [
    {
      'id': '@guid()',
      'name': '@ctitle(4, 10)',
      'image': '@word(5, 10):@word(3, 5)',
      'replicas|1-5': 1,
      'desiredReplicas|1-5': 1,
      'availableReplicas|1-5': 1,
      'port|1000-65535': 8080,
      'status|1': ['running', 'stopped', 'error'],
      'createTime': '@datetime()',
      'updateTime': '@datetime()',
      'env': {
        'NODE_ENV|1': ['production', 'development'],
        'PORT|1000-65535': 8080,
        '@word(5, 10)': '@sentence(3, 5)'
      },
      'volume': [
        {
          'name': '@word(5, 8)',
          'mountPath': '/app/data',
          'hostPath': '/data/@word(5, 8)'
        }
      ]
    }
  ]
})

// 模拟Linux服务列表
const mockLinuxServices = Mock.mock({
  'list|20': [
    {
      'id': '@guid()',
      'name': '@word(5, 15)',
      'status|1': ['active', 'inactive', 'failed'],
      'description': '@sentence(5, 10)',
      'machineId': '@guid()',
      'machineName': '@ctitle(4, 8)',
      'pid|1000-9999': 1000,
      'startCmd': '/usr/bin/@word(5, 10) --config /etc/@word(5, 8)/config.conf',
      'createTime': '@datetime()',
      'updateTime': '@datetime()'
    }
  ]
})

// Mock API配置
const serviceMock: MockMethod[] = [
  // 部署服务
  {
    url: '/ft-api/api/service/deploy',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: {
          deploymentId: Mock.Random.guid(),
          serviceId: Mock.Random.guid()
        },
        msg: '服务部署成功'
      }
    }
  },

  // 获取服务列表
  {
    url: '/ft-api/api/service/list',
    method: 'get',
    response: (config: any) => {
      const { page = 1, pageSize = 10, name, status } = config.query
      
      let filteredList = [...mockServices.list]
      
      // 按名称过滤
      if (name) {
        filteredList = filteredList.filter(service => 
          service.name.includes(name)
        )
      }
      
      // 按状态过滤
      if (status) {
        filteredList = filteredList.filter(service => 
          service.status === status
        )
      }
      
      // 分页处理
      const total = filteredList.length
      const startIndex = (Number(page) - 1) * Number(pageSize)
      const endIndex = startIndex + Number(pageSize)
      const paginatedList = filteredList.slice(startIndex, endIndex)
      
      return {
        code: 200,
        data: {
          list: paginatedList,
          total
        },
        msg: '获取服务列表成功'
      }
    }
  },

  // 获取服务详情
  {
    url: '/ft-api/api/service/detail',
    method: 'get',
    response: (config: any) => {
      const { serviceId } = config.query
      const service = mockServices.list.find((s: any) => s.id === serviceId)
      
      if (service) {
        return {
          code: 200,
          data: service,
          msg: '获取服务详情成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '服务不存在'
        }
      }
    }
  },

  // 启动服务
  {
    url: '/ft-api/api/service/start',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '服务启动成功'
      }
    }
  },

  // 停止服务
  {
    url: '/ft-api/api/service/stop',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '服务停止成功'
      }
    }
  },

  // 重启服务
  {
    url: '/ft-api/api/service/restart',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '服务重启成功'
      }
    }
  },

  // 删除服务
  {
    url: '/ft-api/api/service/delete',
    method: 'delete',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '服务删除成功'
      }
    }
  },

  // 批量删除服务
  {
    url: '/ft-api/api/service/batch-delete',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '服务批量删除成功'
      }
    }
  },

  // 获取Linux服务列表
  {
    url: '/ft-api/api/service/linux/list',
    method: 'get',
    response: (config: any) => {
      const { page = 1, pageSize = 10, name, status, machineId } = config.query
      
      let filteredList = [...mockLinuxServices.list]
      
      // 按名称过滤
      if (name) {
        filteredList = filteredList.filter(service => 
          service.name.includes(name)
        )
      }
      
      // 按状态过滤
      if (status) {
        filteredList = filteredList.filter(service => 
          service.status === status
        )
      }
      
      // 按机器ID过滤
      if (machineId) {
        filteredList = filteredList.filter(service => 
          service.machineId === machineId
        )
      }
      
      // 分页处理
      const total = filteredList.length
      const startIndex = (Number(page) - 1) * Number(pageSize)
      const endIndex = startIndex + Number(pageSize)
      const paginatedList = filteredList.slice(startIndex, endIndex)
      
      return {
        code: 200,
        data: {
          list: paginatedList,
          total
        },
        msg: '获取Linux服务列表成功'
      }
    }
  },

  // Linux服务操作（启动/停止/重启/启用/禁用）
  {
    url: '/ft-api/api/service/linux/operate',
    method: 'post',
    response: (config: any) => {
      const { operation } = config.body
      
      const operationMessages = {
        start: '服务启动成功',
        stop: '服务停止成功',
        restart: '服务重启成功',
        enable: '服务已设置为开机自启',
        disable: '服务已取消开机自启'
      }
      
      return {
        code: 200,
        data: null,
        msg: operationMessages[operation as keyof typeof operationMessages] || '操作成功'
      }
    }
  }
]

export default serviceMock
import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 生成模拟机器数据
const mockMachines = Mock.mock({
  'list|50': [
    {
      'id|+1': 1,
      'name': '@ctitle(4, 8)',
      'cpu|1-64': 1,
      'memory|1-1024': 1,
      'disk|10-10240': 1,
      'status|1': ['online', 'offline', 'maintenance'],
      'createTime': '@datetime("yyyy-MM-dd HH:mm:ss")',
      'updateTime': '@datetime("yyyy-MM-dd HH:mm:ss")'
    }
  ]
})

let machineList = [...mockMachines.list]

const mockMachine: MockMethod[] = [
  // 获取机器列表
  {
    url: '/ft-api/api/machine',
    method: 'get',
    response: ({ query }: any) => {
      const { page = 1, pageSize = 10, name = '', status = '', startDate = '', endDate = '' } = query
      
      let filteredList = [...machineList]
      
      // 按名称筛选
      if (name) {
        filteredList = filteredList.filter(item => item.name.includes(name))
      }
      
      // 按状态筛选
      if (status) {
        filteredList = filteredList.filter(item => item.status === status)
      }
      
      // 按日期范围筛选
      if (startDate && endDate) {
        filteredList = filteredList.filter(item => {
          const createTime = new Date(item.createTime)
          return createTime >= new Date(startDate) && createTime <= new Date(endDate)
        })
      }
      
      // 分页
      const total = filteredList.length
      const startIndex = (Number(page) - 1) * Number(pageSize)
      const endIndex = startIndex + Number(pageSize)
      const list = filteredList.slice(startIndex, endIndex)
      
      return {
        code: 200,
        data: { list, total },
        msg: '获取成功'
      }
    }
  },
  
  // 获取机器详情
  {
    url: '/ft-api/api/machine/:id',
    method: 'get',
    response: ({ params }: any) => {
      const { id } = params
      const machine = machineList.find(item => item.id === Number(id))
      
      if (machine) {
        return {
          code: 200,
          data: machine,
          msg: '获取成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '机器不存在'
        }
      }
    }
  },
  
  // 添加机器
  {
    url: '/ft-api/api/machine',
    method: 'post',
    response: ({ body }: any) => {
      const newMachine = {
        id: machineList.length > 0 ? Math.max(...machineList.map(item => item.id)) + 1 : 1,
        ...body,
        createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
        updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      }
      
      machineList.push(newMachine)
      
      return {
        code: 200,
        data: newMachine,
        msg: '添加成功'
      }
    }
  },
  
  // 更新机器
  {
    url: '/ft-api/api/machine/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const { id } = params
      const index = machineList.findIndex(item => item.id === Number(id))
      
      if (index !== -1) {
        const updatedMachine = {
          ...machineList[index],
          ...body,
          updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
        }
        
        machineList.splice(index, 1, updatedMachine)
        
        return {
          code: 200,
          data: updatedMachine,
          msg: '更新成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '机器不存在'
        }
      }
    }
  },
  
  // 删除机器
  {
    url: '/ft-api/api/machine/:id',
    method: 'delete',
    response: ({ params }: any) => {
      const { id } = params
      const index = machineList.findIndex(item => item.id === Number(id))
      
      if (index !== -1) {
        machineList.splice(index, 1)
        return {
          code: 200,
          data: null,
          msg: '删除成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '机器不存在'
        }
      }
    }
  },
  
  // 批量删除机器
  {
    url: '/ft-api/api/machine/batch',
    method: 'delete',
    response: ({ body }: any) => {
      const { ids } = body
      if (Array.isArray(ids)) {
        machineList = machineList.filter(item => !ids.includes(item.id))
        return {
          code: 200,
          data: null,
          msg: `成功删除 ${ids.length} 台机器`
        }
      } else {
        return {
          code: 400,
          data: null,
          msg: '参数错误'
        }
      }
    }
  },
  
  // 更新机器状态
  {
    url: '/ft-api/api/machine/:id/status',
    method: 'patch',
    response: ({ params, body }: any) => {
      const { id } = params
      const { status } = body
      const index = machineList.findIndex(item => item.id === Number(id))
      
      if (index !== -1 && ['online', 'offline', 'maintenance'].includes(status)) {
        const updatedMachine = {
          ...machineList[index],
          status,
          updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
        }
        
        machineList.splice(index, 1, updatedMachine)
        
        return {
          code: 200,
          data: updatedMachine,
          msg: '状态更新成功'
        }
      } else {
        return {
          code: 400,
          data: null,
          msg: '参数错误'
        }
      }
    }
  }
]

export default mockMachine
import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 生成模拟用户数据
const mockUsers = Mock.mock({
  'list|10': [
    {
      'id|+1': 1,
      'username': '@cname()',
      'phone': '1380013800@integer(0, 99)',
      'role|1': ['admin', 'user'],
      'createTime': '@datetime("yyyy-MM-dd HH:mm:ss")',
      'updateTime': '@datetime("yyyy-MM-dd HH:mm:ss")'
    }
  ]
})

let userList = [...mockUsers.list]

// 确保admin用户存在
if (!userList.find(user => user.username === 'admin')) {
  userList.unshift({
    id: 1,
    username: 'admin',
    phone: '13800138000',
    role: 'admin',
    createTime: '2025-01-01 00:00:00',
    updateTime: '2025-01-01 00:00:00'
  })
}

const mockUser: MockMethod[] = [
  // 获取用户列表
  {
    url: '/ft-api/api/user',
    method: 'get',
    response: ({ query }: any) => {
      const { page = 1, pageSize = 10, username = '', role = '' } = query
      
      let filteredList = [...userList]
      
      // 按用户名筛选
      if (username) {
        filteredList = filteredList.filter(item => item.username.includes(username))
      }
      
      // 按角色筛选
      if (role) {
        filteredList = filteredList.filter(item => item.role === role)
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
  
  // 获取用户详情
  {
    url: '/ft-api/api/user/:id',
    method: 'get',
    response: ({ params }: any) => {
      const { id } = params
      const user = userList.find(item => item.id === Number(id))
      
      if (user) {
        return {
          code: 200,
          data: user,
          msg: '获取成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '用户不存在'
        }
      }
    }
  },
  
  // 添加用户
  {
    url: '/ft-api/api/user',
    method: 'post',
    response: ({ body }: any) => {
      const newUser = {
        id: userList.length > 0 ? Math.max(...userList.map(item => item.id)) + 1 : 1,
        ...body,
        createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
        updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      }
      
      userList.push(newUser)
      
      return {
        code: 200,
        data: newUser,
        msg: '添加成功'
      }
    }
  },
  
  // 更新用户
  {
    url: '/ft-api/api/user/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const { id } = params
      const index = userList.findIndex(item => item.id === Number(id))
      
      if (index !== -1) {
        const updatedUser = {
          ...userList[index],
          ...body,
          updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
        }
        
        userList.splice(index, 1, updatedUser)
        
        return {
          code: 200,
          data: updatedUser,
          msg: '更新成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '用户不存在'
        }
      }
    }
  },
  
  // 删除用户
  {
    url: '/ft-api/api/user/:id',
    method: 'delete',
    response: ({ params }: any) => {
      const { id } = params
      if (Number(id) === 1) {
        return {
          code: 400,
          data: null,
          msg: '管理员用户不能删除'
        }
      }
      const index = userList.findIndex(item => item.id === Number(id))
      
      if (index !== -1) {
        userList.splice(index, 1)
        return {
          code: 200,
          data: null,
          msg: '删除成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '用户不存在'
        }
      }
    }
  },
  
  // 批量删除用户
  {
    url: '/ft-api/api/user/batch',
    method: 'delete',
    response: ({ body }: any) => {
      const { ids } = body
      if (Array.isArray(ids)) {
        // 过滤掉管理员用户
        const filteredIds = ids.filter(id => id !== 1)
        userList = userList.filter(item => !filteredIds.includes(item.id))
        return {
          code: 200,
          data: null,
          msg: `成功删除 ${filteredIds.length} 个用户`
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
  
  // 更新用户角色
  {
    url: '/ft-api/api/user/:id/role',
    method: 'patch',
    response: ({ params, body }: any) => {
      const { id } = params
      const { role } = body
      if (Number(id) === 1) {
        return {
          code: 400,
          data: null,
          msg: '管理员用户角色不能修改'
        }
      }
      const index = userList.findIndex(item => item.id === Number(id))
      
      if (index !== -1 && ['admin', 'user'].includes(role)) {
        const updatedUser = {
          ...userList[index],
          role,
          updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
        }
        
        userList.splice(index, 1, updatedUser)
        
        return {
          code: 200,
          data: updatedUser,
          msg: '角色更新成功'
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

export default mockUser
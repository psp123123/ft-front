import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

const mockAuth: MockMethod[] = [
  // 登录
  {
    url: '/ft-api/api/auth/login',
    method: 'post',
    response: ({ body }: any) => {
      if (body.username === 'admin' && body.password === '123456') {
        return {
          code: 200,
          data: {
            token: 'mock-token-' + Mock.Random.string(32),
            user: {
              id: 1,
              username: 'admin',
              phone: '13800138000',
              role: 'admin',
              createTime: '2025-01-01 00:00:00',
              updateTime: '2025-01-01 00:00:00'
            }
          },
          msg: '登录成功'
        }
      } else {
        return {
          code: 400,
          data: null,
          msg: '用户名或密码错误'
        }
      }
    }
  },
  
  // 登出
  {
    url: '/ft-api/api/auth/logout',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '登出成功'
      }
    }
  },
  
  // 获取用户信息
  {
    url: '/ft-api/api/auth/info',
    method: 'get',
    response: () => {
      return {
        code: 200,
        data: {
          id: 1,
          username: 'admin',
          phone: '13800138000',
          role: 'admin',
          createTime: '2025-01-01 00:00:00',
          updateTime: '2025-01-01 00:00:00'
        },
        msg: '获取成功'
      }
    }
  }
]

export default mockAuth

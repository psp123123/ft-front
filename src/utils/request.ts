import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import type { ApiResponse } from '../types'

// 请求计数器，用于处理并发请求
let requestCount = 0

// Trae Library - 自定义API请求库
class Trae {
  private instance: AxiosInstance

  constructor() {
    // 创建axios实例
    this.instance = axios.create({
      baseURL: import.meta.env.VITE_BASE_API || '/ft-api',
      timeout: 10000
    })

    // 配置请求拦截器
    this.setupRequestInterceptor()
    
    // 配置响应拦截器
    this.setupResponseInterceptor()
  }

  // 请求拦截器
  private setupRequestInterceptor() {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // 增加请求计数器
        requestCount++
        // 启动进度条
        NProgress.start()
        
        // 从localStorage获取token
        const token = localStorage.getItem('token')
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        // 请求失败时减少计数器
        requestCount--
        if (requestCount <= 0) {
          NProgress.done()
        }
        return Promise.reject(error)
      }
    )
  }

  // 响应拦截器
  private setupResponseInterceptor() {
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        const res = response.data
        // 减少请求计数器
        requestCount--
        // 如果所有请求都完成，停止进度条
        if (requestCount <= 0) {
          NProgress.done()
        }
        
        // 根据code判断请求是否成功
        if (res.code !== 200) {
          ElMessage.error(res.msg || '请求失败')
          // 处理401未授权
          if (res.code === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            window.location.href = '/login'
          }
          return Promise.reject(new Error(res.msg || '请求失败'))
        } else {
          // 直接返回业务数据
          return res.data
        }
      },
      (error) => {
        // 减少请求计数器
        requestCount--
        // 如果所有请求都完成，停止进度条
        if (requestCount <= 0) {
          NProgress.done()
        }
        
        let errorMsg = '网络错误'
        if (error.response) {
          switch (error.response.status) {
            case 401:
              errorMsg = '未授权，请重新登录'
              localStorage.removeItem('token')
              localStorage.removeItem('userInfo')
              window.location.href = '/login'
              break
            case 403:
              errorMsg = '拒绝访问'
              break
            case 404:
              errorMsg = '请求地址不存在'
              break
            case 500:
              errorMsg = '服务器内部错误'
              break
            default:
              errorMsg = error.response.data?.msg || '请求失败'
          }
        } else if (error.request) {
          errorMsg = '网络连接失败，请检查网络设置'
        } else {
          errorMsg = error.message || '请求失败'
        }
        ElMessage.error(errorMsg)
        return Promise.reject(error)
      }
    )
  }

  // GET请求
  get<T = any>(url: string, params?: any): Promise<T> {
    return this.instance.get(url, { params })
  }

  // POST请求
  post<T = any>(url: string, data?: any): Promise<T> {
    return this.instance.post(url, data)
  }

  // PUT请求
  put<T = any>(url: string, data?: any): Promise<T> {
    return this.instance.put(url, data)
  }

  // DELETE请求
  delete<T = any>(url: string, config?: { params?: any; data?: any }): Promise<T> {
    return this.instance.delete(url, config)
  }

  // PATCH请求
  patch<T = any>(url: string, data?: any): Promise<T> {
    return this.instance.patch(url, data)
  }

  // HEAD请求
  head<T = any>(url: string, params?: any): Promise<T> {
    return this.instance.head(url, { params })
  }

  // OPTIONS请求
  options<T = any>(url: string, params?: any): Promise<T> {
    return this.instance.options(url, { params })
  }
}

// 创建Trae实例
const trae = new Trae()

export default trae

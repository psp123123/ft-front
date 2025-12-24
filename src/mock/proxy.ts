import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟代理配置数据
const mockProxyConfigs = Mock.mock({
  'list|10': [
    {
      'id': '@guid()',
      'name': '@ctitle(4, 10)',
      'description': '@sentence(5, 15)',
      'created_at': '@datetime()',
      'updated_at': '@datetime()',
      'status|1': ['active', 'inactive', 'draft'],
      'global': {
        'worker_processes': '@pick(["auto", "1", "2", "4"])'
      },
      'events': {
        'worker_connections': '@integer(1024, 8192)',
        'use': 'epoll'
      },
      'http': {
        'include': ['mime.types'],
        'default_type': 'application/octet-stream',
        'log_format': {
          'main': '$remote_addr - $remote_user [$time_local] "$request" $status $body_bytes_sent "$http_referer" "$http_user_agent" '
        },
        'access_log': 'logs/access.log main',
        'sendfile': true,
        'tcp_nopush': true,
        'tcp_nodelay': true,
        'keepalive_timeout': '@integer(10, 60)',
        'gzip': true,
        'gzip_comp_level': '@integer(1, 9)',
        'gzip_types': ['text/plain', 'text/css', 'application/json', 'application/javascript', 'text/xml', 'text/javascript'],
        'server_tokens': false
      },
      'upstream': [
        {
          'name': '@word(5, 10)',
          'server': ['127.0.0.1:8080', '127.0.0.1:8081'],
          'least_conn': true
        }
      ],
      'server': [
        {
          'id': '@guid()',
          'listen': '@integer(80, 8080)',
          'server_name': ['@domain()', '@domain()'],
          'root': '/var/www/html',
          'index': ['index.html', 'index.htm', 'index.php'],
          'location': [
            {
              'path': '/',
              'root': '/var/www/html',
              'index': ['index.html', 'index.htm'],
              'try_files': ['$uri', '$uri/', '/index.html']
            },
            {
              'path': '/api',
              'proxy_pass': 'http://@word(5, 10)',
              'proxy_set_header': {
                'Host': '$host',
                'X-Real-IP': '$remote_addr',
                'X-Forwarded-For': '$proxy_add_x_forwarded_for'
              }
            }
          ],
          'error_page': {
            '404': '/404.html',
            '500 502 503 504': '/50x.html'
          },
          'access_log': 'logs/@word(5, 10).access.log main'
        }
      ]
    }
  ]
})

// Mock API配置
const proxyMock: MockMethod[] = [
  // 获取代理配置列表
  {
    url: '/ft-api/api/proxy/config/list',
    method: 'get',
    response: (config: any) => {
      const { page = 1, pageSize = 10, name, status } = config.query
      
      let filteredList = [...mockProxyConfigs.list]
      
      // 按名称过滤
      if (name) {
        filteredList = filteredList.filter(config => 
          config.name.includes(name)
        )
      }
      
      // 按状态过滤
      if (status) {
        filteredList = filteredList.filter(config => 
          config.status === status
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
        msg: '获取代理配置列表成功'
      }
    }
  },
  
  // 获取代理配置详情
  {
    url: '/ft-api/api/proxy/config/detail',
    method: 'get',
    response: (config: any) => {
      const { id } = config.query
      const proxyConfig = mockProxyConfigs.list.find((s: any) => s.id === id)
      
      if (proxyConfig) {
        return {
          code: 200,
          data: proxyConfig,
          msg: '获取代理配置详情成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '代理配置不存在'
        }
      }
    }
  },
  
  // 保存代理配置
  {
    url: '/ft-api/api/proxy/config/save',
    method: 'post',
    response: (config: any) => {
      const { id, name, description, config: proxyConfig, status } = config.body
      
      // 模拟保存配置
      if (id) {
        // 更新已有配置
        const index = mockProxyConfigs.list.findIndex((s: any) => s.id === id)
        if (index !== -1) {
          mockProxyConfigs.list[index] = {
            ...mockProxyConfigs.list[index],
            name,
            description,
            ...proxyConfig,
            status,
            updated_at: new Date().toISOString()
          }
        }
      } else {
        // 添加新配置
        const newConfig = {
          id: Mock.Random.guid(),
          name,
          description,
          ...proxyConfig,
          status,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
        mockProxyConfigs.list.unshift(newConfig)
      }
      
      return {
        code: 200,
        data: { id: id || Mock.Random.guid() },
        msg: '保存代理配置成功'
      }
    }
  },
  
  // 删除代理配置
  {
    url: '/ft-api/api/proxy/config/delete',
    method: 'delete',
    response: (config: any) => {
      const { id } = config.query
      
      // 模拟删除配置
      const index = mockProxyConfigs.list.findIndex((s: any) => s.id === id)
      if (index !== -1) {
        mockProxyConfigs.list.splice(index, 1)
        return {
          code: 200,
          data: null,
          msg: '删除代理配置成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '代理配置不存在'
        }
      }
    }
  },
  
  // 应用代理配置
  {
    url: '/ft-api/api/proxy/config/apply',
    method: 'post',
    response: (config: any) => {
      const { id } = config.body
      
      // 模拟应用配置
      const proxyConfig = mockProxyConfigs.list.find((s: any) => s.id === id)
      if (proxyConfig) {
        // 更新状态为active
        proxyConfig.status = 'active'
        return {
          code: 200,
          data: { success: true },
          msg: '应用代理配置成功'
        }
      } else {
        return {
          code: 404,
          data: { success: false },
          msg: '代理配置不存在'
        }
      }
    }
  }
]

export default proxyMock

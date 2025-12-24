import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

// 模拟监控配置数据
const mockMonitoringConfigs = () => {
  return Mock.mock({
    'list|6': [
      {
        // Prometheus 配置
        id: '@guid()',
        type: 'prometheus',
        name: 'Prometheus 主实例',
        description: '全局 Prometheus 监控系统',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        global: {
          scrapeInterval: '15s',
          evaluationInterval: '15s',
          scrapeTimeout: '10s'
        },
        scrapeConfigs: [
          {
            jobName: 'prometheus',
            scrapeInterval: '15s',
            scrapeTimeout: '10s',
            metricsPath: '/metrics',
            staticConfigs: [
              {
                targets: ['localhost:9090'],
                labels: {
                  instance: 'prometheus'
                }
              }
            ]
          },
          {
            jobName: 'node-exporter',
            scrapeInterval: '15s',
            scrapeTimeout: '10s',
            metricsPath: '/metrics',
            staticConfigs: [
              {
                targets: ['localhost:9100'],
                labels: {
                  instance: 'node-exporter'
                }
              }
            ]
          }
        ],
        alerting: {
          alertmanagers: [
            {
              staticConfigs: [
                {
                  targets: ['localhost:9093']
                }
              ]
            }
          ]
        },
        ruleFiles: ['/etc/prometheus/alert-rules.yml']
      },
      {
        // Node Exporter 配置
        id: '@guid()',
        type: 'node-exporter',
        name: 'Node Exporter',
        description: '服务器节点监控',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        port: 9100,
        path: '/metrics',
        collectors: ['cpu', 'meminfo', 'diskstats', 'netdev', 'loadavg'],
        noCollectors: ['arp', 'entropy']
      },
      {
        // JMX Exporter 配置
        id: '@guid()',
        type: 'jmx-exporter',
        name: 'JMX Exporter',
        description: 'Java 应用监控',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        port: 9404,
        configFile: '/etc/jmx-exporter/config.yml',
        jvmArgs: '-Dcom.sun.management.jmxremote'
      },
      {
        // Redis Exporter 配置
        id: '@guid()',
        type: 'redis-exporter',
        name: 'Redis Exporter',
        description: 'Redis 数据库监控',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        port: 9121,
        redisAddr: 'redis://localhost:6379',
        redisPassword: '',
        redisUser: ''
      },
      {
        // MongoDB Exporter 配置
        id: '@guid()',
        type: 'mongodb-exporter',
        name: 'MongoDB Exporter',
        description: 'MongoDB 数据库监控',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        port: 9216,
        mongodbUri: 'mongodb://localhost:27017',
        collectDatabase: true,
        collectCollection: true
      },
      {
        // Blackbox Exporter 配置
        id: '@guid()',
        type: 'blackbox-exporter',
        name: 'Blackbox Exporter',
        description: '网络服务监控',
        enabled: true,
        createTime: '@datetime()',
        updateTime: '@datetime()',
        port: 9115,
        configFile: '/etc/blackbox-exporter/config.yml'
      }
    ]
  }).list
}

// 模拟告警规则数据
const mockAlertRules = () => {
  return [
    {
      name: 'HostHighCpuLoad',
      rules: Mock.mock({
        'list|3': [
          {
            id: '@guid()',
            name: '@ctitle(4, 10)',
            expr: '100 - (avg by(instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80',
            for: '5m',
            labels: {
              severity: 'warning',
              alerttype: 'cpu'
            },
            annotations: {
              summary: 'High CPU load',
              description: '{{ $labels.instance }} has high CPU load (current value: {{ $value }}%)'
            },
            enabled: true
          }
        ]
      }).list
    },
    {
      name: 'HostHighMemoryUsage',
      rules: Mock.mock({
        'list|2': [
          {
            id: '@guid()',
            name: '@ctitle(4, 10)',
            expr: '(100 - (avg by(instance) (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100)) > 80',
            for: '5m',
            labels: {
              severity: 'warning',
              alerttype: 'memory'
            },
            annotations: {
              summary: 'High memory usage',
              description: '{{ $labels.instance }} has high memory usage (current value: {{ $value }}%)'
            },
            enabled: true
          }
        ]
      }).list
    },
    {
      name: 'HostHighDiskUsage',
      rules: Mock.mock({
        'list|2': [
          {
            id: '@guid()',
            name: '@ctitle(4, 10)',
            expr: '100 - (node_filesystem_avail_bytes{fstype!="tmpfs"} / node_filesystem_size_bytes{fstype!="tmpfs"} * 100) > 80',
            for: '5m',
            labels: {
              severity: 'warning',
              alerttype: 'disk'
            },
            annotations: {
              summary: 'High disk usage',
              description: '{{ $labels.instance }} {{ $labels.mountpoint }} has high disk usage (current value: {{ $value }}%)'
            },
            enabled: true
          }
        ]
      }).list
    }
  ]
}

// Mock API配置
const monitoringMock: MockMethod[] = [
  // 获取监控配置列表
  {
    url: '/ft-api/api/monitoring/configs',
    method: 'get',
    response: () => {
      const configs = mockMonitoringConfigs()
      return {
        code: 200,
        data: {
          list: configs,
          total: configs.length
        },
        msg: '获取监控配置列表成功'
      }
    }
  },
  
  // 获取单个监控配置
  {
    url: '/ft-api/api/monitoring/configs/(.*)',
    method: 'get',
    response: (req: any) => {
      const configs = mockMonitoringConfigs()
      const id = req.url.split('/').pop()
      const config = configs.find((item: any) => item.id === id)
      
      if (config) {
        return {
          code: 200,
          data: config,
          msg: '获取监控配置成功'
        }
      } else {
        return {
          code: 404,
          data: null,
          msg: '监控配置不存在'
        }
      }
    }
  },
  
  // 创建监控配置
  {
    url: '/ft-api/api/monitoring/configs',
    method: 'post',
    response: (req: any) => {
      const newConfig = {
        ...req.body,
        id: Mock.mock('@guid()'),
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
      
      return {
        code: 200,
        data: newConfig,
        msg: '创建监控配置成功'
      }
    }
  },
  
  // 更新监控配置
  {
    url: '/ft-api/api/monitoring/configs/(.*)',
    method: 'put',
    response: (req: any) => {
      const id = req.url.split('/').pop()
      const updatedConfig = {
        ...req.body,
        id: id,
        updateTime: new Date().toISOString()
      }
      
      return {
        code: 200,
        data: updatedConfig,
        msg: '更新监控配置成功'
      }
    }
  },
  
  // 删除监控配置
  {
    url: '/ft-api/api/monitoring/configs/(.*)',
    method: 'delete',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '删除监控配置成功'
      }
    }
  },
  
  // 获取告警规则列表
  {
    url: '/ft-api/api/monitoring/alert-rules',
    method: 'get',
    response: () => {
      const alertRules = mockAlertRules()
      return {
        code: 200,
        data: alertRules,
        msg: '获取告警规则列表成功'
      }
    }
  },
  
  // 创建告警规则
  {
    url: '/ft-api/api/monitoring/alert-rules',
    method: 'post',
    response: (req: any) => {
      const newRule = {
        ...req.body,
        id: Mock.mock('@guid()')
      }
      
      return {
        code: 200,
        data: newRule,
        msg: '创建告警规则成功'
      }
    }
  },
  
  // 更新告警规则
  {
    url: '/ft-api/api/monitoring/alert-rules/(.*)',
    method: 'put',
    response: (req: any) => {
      const id = req.url.split('/').pop()
      const updatedRule = {
        ...req.body,
        id: id
      }
      
      return {
        code: 200,
        data: updatedRule,
        msg: '更新告警规则成功'
      }
    }
  },
  
  // 删除告警规则
  {
    url: '/ft-api/api/monitoring/alert-rules/(.*)',
    method: 'delete',
    response: () => {
      return {
        code: 200,
        data: null,
        msg: '删除告警规则成功'
      }
    }
  }
]

export default monitoringMock

import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getMonitoringConfigList,
  getMonitoringConfig,
  createMonitoringConfig,
  updateMonitoringConfig,
  deleteMonitoringConfig,
  getAlertRules,
  createAlertRule,
  updateAlertRule,
  deleteAlertRule
} from '../api/monitoring'
import type { ExporterConfig, AlertRuleGroup } from '../types/monitoring'

export const useMonitoringStore = defineStore('monitoring', () => {
  // 监控配置状态
  const configs = ref<ExporterConfig[]>([])
  const currentConfig = ref<ExporterConfig | null>(null)
  const configLoading = ref<boolean>(false)
  const configTotal = ref<number>(0)
  
  // 告警规则状态
  const alertRules = ref<AlertRuleGroup[]>([])
  const alertRuleLoading = ref<boolean>(false)
  
  // 抽屉状态
  const drawerVisible = ref<boolean>(false)
  const currentDrawerItem = ref<string>('')
  
  // 获取监控配置列表
  const fetchConfigs = async () => {
    configLoading.value = true
    try {
      const res = await getMonitoringConfigList()
      if (res.code === 200) {
        configs.value = res.data.list
        configTotal.value = res.data.total
        return res.data.list
      }
      return []
    } catch (error) {
      return []
    } finally {
      configLoading.value = false
    }
  }
  
  // 获取单个监控配置
  const fetchConfig = async (id: string) => {
    configLoading.value = true
    try {
      const res = await getMonitoringConfig(id)
      if (res.code === 200) {
        currentConfig.value = res.data
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      configLoading.value = false
    }
  }
  
  // 创建监控配置
  const addConfig = async (data: any) => {
    configLoading.value = true
    try {
      const res = await createMonitoringConfig(data)
      if (res.code === 200) {
        configs.value.push(res.data)
        configTotal.value++
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      configLoading.value = false
    }
  }
  
  // 更新监控配置
  const updateConfig = async (id: string, data: any) => {
    configLoading.value = true
    try {
      const res = await updateMonitoringConfig(id, data)
      if (res.code === 200) {
        const index = configs.value.findIndex(item => item.id === id)
        if (index !== -1) {
          configs.value[index] = res.data
        }
        if (currentConfig.value?.id === id) {
          currentConfig.value = res.data
        }
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      configLoading.value = false
    }
  }
  
  // 删除监控配置
  const removeConfig = async (id: string) => {
    configLoading.value = true
    try {
      const res = await deleteMonitoringConfig(id)
      if (res.code === 200) {
        const index = configs.value.findIndex(item => item.id === id)
        if (index !== -1) {
          configs.value.splice(index, 1)
          configTotal.value--
        }
        if (currentConfig.value?.id === id) {
          currentConfig.value = null
        }
        return true
      }
      return false
    } catch (error) {
      return false
    } finally {
      configLoading.value = false
    }
  }
  
  // 获取告警规则列表
  const fetchAlertRules = async () => {
    alertRuleLoading.value = true
    try {
      const res = await getAlertRules()
      if (res.code === 200) {
        alertRules.value = res.data
        return res.data
      }
      return []
    } catch (error) {
      return []
    } finally {
      alertRuleLoading.value = false
    }
  }
  
  // 创建告警规则
  const addAlertRule = async (data: any) => {
    alertRuleLoading.value = true
    try {
      const res = await createAlertRule(data)
      if (res.code === 200) {
        // 找到对应的规则组并添加新规则
        const ruleGroup = alertRules.value.find(group => group.name === data.ruleGroupName)
        if (ruleGroup) {
          ruleGroup.rules.push(res.data)
        }
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      alertRuleLoading.value = false
    }
  }
  
  // 更新告警规则
  const updateAlertRuleById = async (id: string, data: any) => {
    alertRuleLoading.value = true
    try {
      const res = await updateAlertRule(id, data)
      if (res.code === 200) {
        // 找到对应的规则并更新
        for (const group of alertRules.value) {
          const index = group.rules.findIndex(rule => rule.id === id)
          if (index !== -1) {
            group.rules[index] = res.data
            break
          }
        }
        return res.data
      }
      return null
    } catch (error) {
      return null
    } finally {
      alertRuleLoading.value = false
    }
  }
  
  // 删除告警规则
  const removeAlertRule = async (id: string) => {
    alertRuleLoading.value = true
    try {
      const res = await deleteAlertRule(id)
      if (res.code === 200) {
        // 找到对应的规则并删除
        for (const group of alertRules.value) {
          const index = group.rules.findIndex(rule => rule.id === id)
          if (index !== -1) {
            group.rules.splice(index, 1)
            break
          }
        }
        return true
      }
      return false
    } catch (error) {
      return false
    } finally {
      alertRuleLoading.value = false
    }
  }
  
  // 设置抽屉可见性
  const setDrawerVisible = (visible: boolean) => {
    drawerVisible.value = visible
  }
  
  // 设置当前抽屉项
  const setCurrentDrawerItem = (item: string) => {
    currentDrawerItem.value = item
    drawerVisible.value = true
  }
  
  // 重置当前配置
  const resetCurrentConfig = () => {
    currentConfig.value = null
  }
  
  // 重置所有状态
  const resetAll = () => {
    configs.value = []
    currentConfig.value = null
    configLoading.value = false
    configTotal.value = 0
    alertRules.value = []
    alertRuleLoading.value = false
    drawerVisible.value = false
    currentDrawerItem.value = ''
  }
  
  return {
    // 监控配置状态
    configs,
    currentConfig,
    configLoading,
    configTotal,
    
    // 告警规则状态
    alertRules,
    alertRuleLoading,
    
    // 抽屉状态
    drawerVisible,
    currentDrawerItem,
    
    // 方法
    fetchConfigs,
    fetchConfig,
    addConfig,
    updateConfig,
    removeConfig,
    fetchAlertRules,
    addAlertRule,
    updateAlertRuleById,
    removeAlertRule,
    setDrawerVisible,
    setCurrentDrawerItem,
    resetCurrentConfig,
    resetAll
  }
})

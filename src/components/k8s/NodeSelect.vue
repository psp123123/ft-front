<template>
  <div class="node-select-container">
    <el-card class="node-card">
      <template #header>
        <div class="card-header">
          <span>{{ masterTitle }}</span>
          <el-button
            type="primary"
            size="small"
            @click="selectAllMasters"
            :disabled="masterNodes.length >= filteredMasters.length"
          >
            全选
          </el-button>
          <el-button
            size="small"
            @click="clearAllMasters"
            :disabled="masterNodes.length === 0"
          >
            清空
          </el-button>
        </div>
      </template>
      <el-checkbox-group v-model="masterNodes" @change="handleMasterChange">
        <div v-for="machine in filteredMasters" :key="machine.id" class="machine-checkbox-item">
          <el-checkbox
            :label="machine.id"
            class="machine-checkbox"
          >
          </el-checkbox>
          <div class="machine-item">
            <div class="machine-info">
              <div class="machine-name">{{ machine.name || '未命名机器' }}</div>
              <div class="machine-ip">{{ machine.ip || '未配置IP' }}</div>
            </div>
            <div class="machine-spec">
              <span>CPU: {{ machine.cpu || 0 }}核</span>
              <span>内存: {{ machine.memory || 0 }}GB</span>
              <span>磁盘: {{ machine.disk || 0 }}GB</span>
            </div>
            <div class="machine-status">
              <el-tag :type="getStatusTagType(machine.status)">
                {{ getStatusText(machine.status) }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-checkbox-group>
      <div v-if="filteredMasters.length === 0" class="empty-text">
        暂无可用机器
      </div>
    </el-card>

    <el-card class="node-card">
      <template #header>
        <div class="card-header">
          <span>{{ workerTitle }}</span>
          <el-button
            type="primary"
            size="small"
            @click="selectAllWorkers"
            :disabled="workerNodes.length >= filteredWorkers.length"
          >
            全选
          </el-button>
          <el-button
            size="small"
            @click="clearAllWorkers"
            :disabled="workerNodes.length === 0"
          >
            清空
          </el-button>
        </div>
      </template>
      <el-checkbox-group v-model="workerNodes" @change="handleWorkerChange">
        <div v-for="machine in filteredWorkers" :key="machine.id" class="machine-checkbox-item">
          <el-checkbox
            :label="machine.id"
            class="machine-checkbox"
          >
          </el-checkbox>
          <div class="machine-item">
            <div class="machine-info">
              <div class="machine-name">{{ machine.name || '未命名机器' }}</div>
              <div class="machine-ip">{{ machine.ip || '未配置IP' }}</div>
            </div>
            <div class="machine-spec">
              <span>CPU: {{ machine.cpu || 0 }}核</span>
              <span>内存: {{ machine.memory || 0 }}GB</span>
              <span>磁盘: {{ machine.disk || 0 }}GB</span>
            </div>
            <div class="machine-status">
              <el-tag :type="getStatusTagType(machine.status)">
                {{ getStatusText(machine.status) }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-checkbox-group>
      <div v-if="filteredWorkers.length === 0" class="empty-text">
        暂无可用机器
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { K8sMachineInfo } from '../../types/k8s-deploy'

interface Props {
  machines: K8sMachineInfo[]
  modelValue: { masterNodes: number[]; workerNodes: number[] }
  masterTitle?: string
  workerTitle?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  masterTitle: '主节点',
  workerTitle: '工作节点',
  disabled: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: { masterNodes: number[]; workerNodes: number[] }): void
}>()

const masterNodes = ref<number[]>(props.modelValue.masterNodes)
const workerNodes = ref<number[]>(props.modelValue.workerNodes)

// 监听父组件modelValue变化，更新本地状态
watch(() => props.modelValue, (newValue) => {
  masterNodes.value = [...newValue.masterNodes]
  workerNodes.value = [...newValue.workerNodes]
}, { deep: true })

const filteredMasters = computed(() => {
  return props.machines.filter(machine => 
    machine.status === 'online' && 
    (machine.cpu || 0) >= 1 && 
    (machine.memory || 0) >= 2
  )
})

const filteredWorkers = computed(() => {
  return props.machines.filter(machine => machine.status === 'online')
})

const getStatusTagType = (status: string): 'success' | 'danger' | 'warning' => {
  switch (status) {
    case 'online':
      return 'success'
    case 'offline':
      return 'danger'
    case 'maintenance':
      return 'warning'
    default:
      return 'danger'
  }
}

const getStatusText = (status: string): string => {
  switch (status) {
    case 'online':
      return '在线'
    case 'offline':
      return '离线'
    case 'maintenance':
      return '维护中'
    default:
      return '未知'
  }
}

const handleMasterChange = () => {
  emitUpdate()
}

const handleWorkerChange = () => {
  emitUpdate()
}

const emitUpdate = () => {
  emit('update:modelValue', {
    masterNodes: masterNodes.value,
    workerNodes: workerNodes.value
  })
}

const selectAllMasters = () => {
  masterNodes.value = filteredMasters.value.map(machine => machine.id)
  emitUpdate()
}

const clearAllMasters = () => {
  masterNodes.value = []
  emitUpdate()
}

const selectAllWorkers = () => {
  const availableWorkers = filteredWorkers.value.map(machine => machine.id)
  workerNodes.value = [...workerNodes.value, ...availableWorkers]
  emitUpdate()
}

const clearAllWorkers = () => {
  workerNodes.value = []
  emitUpdate()
}
</script>

<style scoped>
.node-select-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.node-card {
  max-height: 300px;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.machine-checkbox-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  padding: 0 5px;
}

.machine-checkbox {
  margin-right: 10px;
  margin-top: 6px;
  flex: 0 0 auto;
}

.machine-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background-color: #f9fafb;
  width: 100%;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
}

.machine-info {
  flex: 1;
  min-width: 120px;
  margin-right: 12px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.machine-name {
  font-weight: bold;
  font-size: 14px;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.machine-ip {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.machine-spec {
  flex: 2;
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
  flex-wrap: wrap;
}

.machine-spec span {
  display: inline-block;
}

.machine-status {
  margin-left: auto;
  flex-shrink: 0;
}

.empty-text {
  text-align: center;
  color: #9ca3af;
  padding: 20px;
}

@media (max-width: 1200px) {
  .node-select-container {
    grid-template-columns: 1fr;
  }
}
</style>
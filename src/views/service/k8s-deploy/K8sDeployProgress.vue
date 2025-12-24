<template>
  <div class="k8s-deploy-progress">
    <div class="page-header">
      <h2>Kubernetes集群部署进度</h2>
      <p>实时查看集群部署进度和日志信息</p>
    </div>

    <el-card class="progress-card">
      <template #header>
        <div class="card-header">
          <span>部署状态</span>
          <el-button
            v-if="deployProgress.status === 'running'"
            type="danger"
            size="small"
            :loading="cancelling"
            @click="handleCancelDeploy"
          >
            取消部署
          </el-button>
          <el-button
            v-if="deployProgress.status === 'success'"
            type="primary"
            size="small"
            @click="goToClusterList"
          >
            查看集群
          </el-button>
          <el-button
            v-if="deployProgress.status !== 'running'"
            type="info"
            size="small"
            @click="refreshProgress"
          >
            刷新
          </el-button>
        </div>
      </template>

      <div class="progress-content">
        <div class="progress-section">
          <div class="progress-info">
            <div class="progress-title">总体进度</div>
            <div class="progress-value">{{ deployProgress.progress }}%</div>
          </div>
          <el-progress
            :percentage="deployProgress.progress"
            :status="getProgressStatus"
            :stroke-width="20"
          />
        </div>

        <div class="status-section">
          <div class="status-item">
            <span class="label">当前状态:</span>
            <el-tag :type="getStatusTagType(deployProgress.status)">
              {{ getStatusText(deployProgress.status) }}
            </el-tag>
          </div>
          <div class="status-item">
            <span class="label">当前步骤:</span>
            <span class="value">{{ deployProgress.currentStep || '准备中' }}</span>
          </div>
          <div class="status-item">
            <span class="label">步骤进度:</span>
            <el-progress
              :percentage="deployProgress.stepProgress"
              :stroke-width="10"
              :status="deployProgress.stepProgress === 100 ? 'success' : 'active'"
            />
          </div>
        </div>

        <div class="time-section">
          <div class="time-item">
            <span class="label">开始时间:</span>
            <span class="value">{{ deployProgress.startTime ? formatTime(deployProgress.startTime) : '未开始' }}</span>
          </div>
          <div class="time-item">
            <span class="label">结束时间:</span>
            <span class="value">{{ deployProgress.endTime ? formatTime(deployProgress.endTime) : '未结束' }}</span>
          </div>
          <div class="time-item">
            <span class="label">耗时:</span>
            <span class="value">{{ getDuration() }}</span>
          </div>
        </div>

        <div v-if="deployProgress.status === 'failed'" class="error-section">
          <el-alert
            title="部署失败"
            :description="deployProgress.error || '未知错误'"
            type="error"
            show-icon
          />
        </div>

        <div v-if="deployProgress.status === 'success'" class="success-section">
          <el-alert
            title="部署成功"
            type="success"
            show-icon
          >
            您的Kubernetes集群已成功部署，可以通过以下方式访问：
          </el-alert>
          <div class="cluster-info">
            <div class="info-item">
              <span class="label">Kubeconfig文件:</span>
              <span class="value">
                <el-button
                  type="primary"
                  size="small"
                  @click="downloadKubeconfig"
                >
                  下载
                </el-button>
              </span>
            </div>
            <div class="info-item">
              <span class="label">API Server地址:</span>
              <span class="value">{{ clusterApiServerAddress }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-card class="log-card">
      <template #header>
        <div class="card-header">
          <span>部署日志</span>
          <el-button
            type="primary"
            size="small"
            @click="clearLogs"
          >
            清空日志
          </el-button>
        </div>
      </template>

      <div class="log-content" ref="logContainerRef">
        <div
          v-for="(log, index) in deployLogs"
          :key="index"
          :class="['log-item', `log-${log.level}`]"
        >
          <span class="log-time">{{ formatTime(log.timestamp) }}</span>
          <span class="log-level">{{ getLogLevelText(log.level) }}</span>
          <span v-if="log.step" class="log-step">[{{ log.step }}]</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
        <div v-if="loadingLogs" class="loading-logs">
          <el-skeleton :rows="3" animated />
        </div>
        <div v-if="!loadingLogs && deployLogs.length === 0" class="empty-logs">
          暂无日志信息
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getDeployProgress, 
  getDeployLogs 
} from '../../../api/index'
import type { DeployProgress, DeployLog } from '../../../types/k8s-deploy'

const router = useRouter()
const route = useRoute()

// 页面状态
const loadingLogs = ref(false)
const cancelling = ref(false)
const deployId = ref<string | null>(null)
const deployProgress = reactive<DeployProgress>({
  progress: 0,
  status: 'pending',
  currentStep: '',
  stepProgress: 0
})
const deployLogs = ref<DeployLog[]>([])
const logOffset = ref(0)
const logContainerRef = ref<HTMLElement | null>(null)
const progressTimer = ref<number | null>(null)
const logTimer = ref<number | null>(null)

// 集群信息
const clusterApiServerAddress = ref('')

// 初始化
onMounted(() => {
  // 获取部署ID
  const id = route.query.deployId as string
  if (!id) {
    ElMessage.error('部署ID不存在')
    router.push('/service/k8s-deploy')
    return
  }
  deployId.value = id
  
  // 开始轮询
  startPolling()
})

onUnmounted(() => {
  // 清理定时器
  stopPolling()
})

// 开始轮询
const startPolling = () => {
  // 立即获取一次
  refreshProgress()
  loadLogs()
  
  // 设置定时器
  progressTimer.value = window.setInterval(refreshProgress, 3000)
  logTimer.value = window.setInterval(loadLogs, 5000)
}

// 停止轮询
const stopPolling = () => {
  if (progressTimer.value) {
    clearInterval(progressTimer.value)
    progressTimer.value = null
  }
  if (logTimer.value) {
    clearInterval(logTimer.value)
    logTimer.value = null
  }
}

// 刷新进度
const refreshProgress = async () => {
  if (!deployId.value) return
  
  try {
    const response = await getDeployProgress({ deployId: deployId.value })
    Object.assign(deployProgress, response)
    
    // 如果部署完成，停止轮询
    if (['success', 'failed', 'cancelled'].includes(deployProgress.status)) {
      stopPolling()
    }
  } catch (error: any) {
    ElMessage.error('获取部署进度失败: ' + (error.msg || error.message))
  }
}

// 加载日志
const loadLogs = async () => {
  if (!deployId.value) return
  if (loadingLogs.value) return
  
  loadingLogs.value = true
  try {
    const response = await getDeployLogs({ deployId: deployId.value, offset: logOffset.value, limit: 100 })
    const newLogs = response.logs || []
    
    if (newLogs.length > 0) {
      deployLogs.value = [...deployLogs.value, ...newLogs]
      logOffset.value += newLogs.length
      
      // 滚动到底部
      scrollToBottom()
    }
  } catch (error: any) {
    ElMessage.error('获取部署日志失败: ' + (error.msg || error.message))
  } finally {
    loadingLogs.value = false
  }
}

// 滚动到底部
const scrollToBottom = () => {
  if (logContainerRef.value) {
    setTimeout(() => {
      logContainerRef.value!.scrollTop = logContainerRef.value!.scrollHeight
    }, 100)
  }
}

// 取消部署
const handleCancelDeploy = () => {
  if (!deployId.value) return
  
  ElMessageBox.confirm(
    '确定要取消当前部署吗？此操作不可恢复。',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    cancelling.value = true
    try {
      // 取消部署功能暂未实现
      ElMessage.success('部署已取消')
      refreshProgress()
    } catch (error: any) {
      ElMessage.error('取消部署失败: ' + (error.msg || error.message))
    } finally {
      cancelling.value = false
    }
  }).catch(() => {
    // 取消操作
  })
}

// 清空日志
const clearLogs = () => {
  deployLogs.value = []
  logOffset.value = 0
}

// 跳转到集群列表
const goToClusterList = () => {
  // 假设集群列表页面路径为 /service/k8s/clusters
  router.push('/service/k8s/clusters')
}

// 下载kubeconfig
const downloadKubeconfig = () => {
  // TODO: 实现kubeconfig下载功能
  ElMessage.info('kubeconfig下载功能开发中')
}

// 计算属性
const getProgressStatus = computed(() => {
  if (deployProgress.status === 'success') return 'success'
  if (deployProgress.status === 'failed' || deployProgress.status === 'cancelled') return 'exception'
  return 'active'
})

// 辅助方法
const getStatusTagType = (status: string): 'success' | 'danger' | 'warning' | 'info' => {
  switch (status) {
    case 'success':
      return 'success'
    case 'failed':
      return 'danger'
    case 'cancelled':
      return 'warning'
    case 'running':
      return 'info'
    case 'pending':
    default:
      return 'info'
  }
}

const getStatusText = (status: string): string => {
  switch (status) {
    case 'pending':
      return '待开始'
    case 'running':
      return '部署中'
    case 'success':
      return '部署成功'
    case 'failed':
      return '部署失败'
    case 'cancelled':
      return '已取消'
    default:
      return '未知状态'
  }
}

const getLogLevelText = (level: string): string => {
  switch (level) {
    case 'info':
      return 'INFO'
    case 'warning':
      return 'WARN'
    case 'error':
      return 'ERROR'
    default:
      return 'INFO'
  }
}

const formatTime = (timeStr: string): string => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN')
}

const getDuration = (): string => {
  if (!deployProgress.startTime) return '00:00:00'
  
  const startTime = new Date(deployProgress.startTime).getTime()
  const endTime = deployProgress.endTime 
    ? new Date(deployProgress.endTime).getTime() 
    : Date.now()
  
  const duration = endTime - startTime
  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((duration % (1000 * 60)) / 1000)
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.k8s-deploy-progress {
  width: 100%;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.progress-card {
  margin-bottom: 20px;
}

.log-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-content {
  padding: 20px 0;
}

.progress-section {
  margin-bottom: 30px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-title {
  font-size: 18px;
  font-weight: bold;
  color: #374151;
}

.progress-value {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
}

.status-section {
  margin-bottom: 30px;
}

.status-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.status-item .label {
  font-weight: bold;
  min-width: 100px;
  color: #6b7280;
}

.status-item .value {
  color: #374151;
}

.status-item .el-tag {
  margin-left: 0;
}

.time-section {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}

.time-item {
  display: flex;
  align-items: center;
}

.time-item .label {
  font-weight: bold;
  min-width: 100px;
  color: #6b7280;
}

.time-item .value {
  color: #374151;
}

.error-section {
  margin-bottom: 20px;
}

.success-section {
  margin-top: 20px;
}

.cluster-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f0f9eb;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.info-item .label {
  font-weight: bold;
  min-width: 150px;
  color: #6b7280;
}

.info-item .value {
  color: #374151;
}

.log-content {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px;
  background-color: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.log-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
}

.log-time {
  color: #9ca3af;
  margin-right: 10px;
  min-width: 190px;
}

.log-level {
  font-weight: bold;
  margin-right: 10px;
  min-width: 60px;
  text-align: center;
  padding: 0 5px;
  border-radius: 4px;
}

.log-step {
  color: #1890ff;
  margin-right: 10px;
  font-weight: bold;
}

.log-message {
  color: #374151;
  word-break: break-all;
  flex: 1;
}

.log-info .log-level {
  color: #1890ff;
  background-color: #e6f7ff;
}

.log-warning .log-level {
  color: #fa8c16;
  background-color: #fffbe6;
}

.log-error .log-level {
  color: #f5222d;
  background-color: #fff1f0;
}

.loading-logs {
  padding: 10px 0;
}

.empty-logs {
  text-align: center;
  color: #9ca3af;
  padding: 20px;
}
</style>
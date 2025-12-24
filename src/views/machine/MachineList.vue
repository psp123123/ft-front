<template>
  <div class="machine-list">
    <div class="page-header">
      <h2>机器管理</h2>
    </div>
    
    <!-- 搜索和筛选区域 -->
    <div class="search-filters">
      <el-input
        v-model="machineStore.filters.name"
        placeholder="搜索机器名称"
        prefix-icon="Search"
        clearable
        @clear="handleSearch"
        @keyup.enter="handleSearch"
        class="search-input"
      />
      
      <el-select
        v-model="machineStore.filters.status"
        placeholder="选择状态"
        clearable
        @change="handleSearch"
        class="filter-select"
      >
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="维护中" value="maintenance" />
      </el-select>
      
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        @change="handleDateChange"
        class="date-picker"
      />
      
      <el-button type="primary" @click="handleSearch">
        <el-icon><Search /></el-icon>
        搜索
      </el-button>
      
      <el-button @click="handleReset">
        <el-icon><RefreshRight /></el-icon>
        重置
      </el-button>
      
      <el-button type="success" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增机器
      </el-button>
    </div>
    
    <!-- 机器列表表格 -->
    <div class="machine-table">
      <el-table
        v-loading="machineStore.loading"
        :data="machineStore.machineList"
        stripe
        border
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        style="width: 100%"
        row-key="id"
        :expand-row-keys="expandedRowKeys"
      >
        <el-table-column type="selection" min-width="40" />
        
        <el-table-column prop="id" label="ID" min-width="60" align="center" />
        
        <el-table-column prop="name" label="机器名称" min-width="120" align="left">
          <template #default="scope">
            <el-tooltip effect="dark" :content="scope.row.name" placement="top">
              <span class="machine-name" style="display: inline-block; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                {{ scope.row.name }}
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        
        <el-table-column prop="ip" label="IP地址" min-width="100" align="center" />
        
        <el-table-column prop="cpu" label="CPU (核)" min-width="80" align="center">
          <template #default="scope">
            <span>{{ scope.row.cpu }}核</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="memory" label="内存 (GB)" min-width="90" align="center">
          <template #default="scope">
            <span>{{ scope.row.memory }}GB</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="disk" label="磁盘 (GB)" min-width="90" align="center">
          <template #default="scope">
            <span>{{ scope.row.disk }}GB</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
              size="small"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createTime" label="创建时间" min-width="140" align="center" />
        
        <el-table-column label="操作" min-width="150" align="center">
          <template #default="scope">
            <!-- 只在主行显示刷新和注册按钮，子行只显示删除按钮 -->
            <template v-if="!scope.row.isChild">
              <el-button
                size="small"
                @click="handleRefresh(scope.row.id)"
                :icon="RefreshRight"
                title="刷新"
              >
              </el-button>
              
              <el-button
              size="small"
              type="success"
              @click="handleRegister(scope.row.id)"
              :icon="CircleCheck"
              title="注册"
            >
            </el-button>
            </template>
            
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(scope.row.id)"
              :icon="Delete"
              title="删除"
            >
            </el-button>
          </template>
        </el-table-column>
        
        <!-- 展开行模板 -->
        <template #expand="scope">
          <el-table
            :data="getChildren(scope.row)"
            stripe
            style="width: 100%"
            row-key="id"
          >
            <el-table-column prop="id" label="ID" min-width="60" align="center" />
            <el-table-column prop="name" label="机器名称" min-width="120" align="left">
              <template #default="scope">
                <el-tooltip effect="dark" :content="scope.row.name" placement="top">
                  <span class="machine-name" style="display: inline-block; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    {{ scope.row.name }}
                  </span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="ip" label="IP地址" min-width="100" align="center" />
            <el-table-column prop="cpu" label="CPU (核)" min-width="80" align="center">
              <template #default="scope">
                <span>{{ scope.row.cpu }}核</span>
              </template>
            </el-table-column>
            <el-table-column prop="memory" label="内存 (GB)" min-width="90" align="center">
              <template #default="scope">
                <span>{{ scope.row.memory }}GB</span>
              </template>
            </el-table-column>
            <el-table-column prop="disk" label="磁盘 (GB)" min-width="90" align="center">
              <template #default="scope">
                <span>{{ scope.row.disk }}GB</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" min-width="100" align="center">
              <template #default="scope">
                <el-tag
                  :type="getStatusType(scope.row.status)"
                  size="small"
                >
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" min-width="140" align="center" />
            <el-table-column label="操作" min-width="150" align="center">
              <template #default="scope">
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDelete(scope.row.id)"
                  :icon="Delete"
                  title="删除"
                >
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table>
    </div>
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="machineStore.filters.page"
        v-model:page-size="machineStore.filters.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="machineStore.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    
    <!-- 批量操作 -->
    <div class="batch-actions" v-if="selectedIds.length > 0">
      <el-button type="danger" @click="handleBatchDelete">
        <el-icon><Delete /></el-icon>
        批量删除 ({{ selectedIds.length }})
      </el-button>
    </div>
    
    <!-- 添加/编辑机器对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑机器' : '新增机器'"
      width="500px"
    >
      <el-form
        ref="machineFormRef"
        :model="machineForm"
        :rules="machineRules"
        label-position="top"
      >
        <el-form-item label="机器名称" prop="name">
          <el-input
            v-model="machineForm.name"
            placeholder="请输入机器名称"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="IP地址" prop="ip">
          <el-input
            v-model="machineForm.ip"
            placeholder="请输入IP地址"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="CPU (核)" prop="cpu">
          <el-input-number
            v-model="machineForm.cpu"
            :min="1"
            :max="128"
            placeholder="请输入CPU核数"
          />
        </el-form-item>
        
        <el-form-item label="内存 (GB)" prop="memory">
          <el-input-number
            v-model="machineForm.memory"
            :min="1"
            :max="1024"
            placeholder="请输入内存大小"
          />
        </el-form-item>
        
        <el-form-item label="磁盘 (GB)" prop="disk">
          <el-input-number
            v-model="machineForm.disk"
            :min="10"
            :max="10240"
            placeholder="请输入磁盘大小"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="machineForm.status"
            placeholder="请选择状态"
          >
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="维护中" value="maintenance" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="dialogLoading"
            @click="handleDialogSubmit"
          >
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, RefreshRight, Plus, Delete, CircleCheck } from '@element-plus/icons-vue'
import { useMachineStore } from '../../stores/machine'
import type { Machine, MachineForm } from '../../types'

const machineStore = useMachineStore()
const machineFormRef = ref()
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const selectedIds = ref<(number | string)[]>([])
const expandedRowKeys = ref<number[]>([])
const isEdit = ref(false)
const dateRange = ref<[string, string] | null>(null)

// 机器表单
const machineForm = reactive<MachineForm>({
  id: undefined,
  name: '',
  ip: '',
  cpu: 1,
  memory: 4,
  disk: 100,
  status: 'online'
})

// 机器表单验证规则
const machineRules = reactive({
  name: [
    { required: true, message: '请输入机器名称', trigger: 'blur' },
    { min: 2, max: 50, message: '机器名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  ip: [
    { required: true, message: '请输入IP地址', trigger: 'blur' },
    { pattern: /^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$/, message: '请输入正确的IP地址格式', trigger: 'blur' }
  ],
  cpu: [
    { required: true, message: '请输入CPU核数', trigger: 'blur' },
    { type: 'number', min: 1, message: 'CPU核数至少为1', trigger: 'blur' }
  ],
  memory: [
    { required: true, message: '请输入内存大小', trigger: 'blur' },
    { type: 'number', min: 1, message: '内存大小至少为1GB', trigger: 'blur' }
  ],
  disk: [
    { required: true, message: '请输入磁盘大小', trigger: 'blur' },
    { type: 'number', min: 10, message: '磁盘大小至少为10GB', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择机器状态', trigger: 'change' }
  ]
})

// 加载机器列表
onMounted(async () => {
  await fetchMachineList()
  // 将所有机器的ID添加到expandedRowKeys数组中，实现默认展开
  machineStore.machineList.forEach(machine => {
    // 转换id为数字类型用于expandedRowKeys数组
    let rowId: number
    if (typeof machine.id === 'number') {
      rowId = machine.id
    } else {
      const idStr = machine.id.toString()
      const parts = idStr.split('-')
      rowId = parseInt(parts[0] || '0')
    }
    // 避免重复添加ID
    if (!expandedRowKeys.value.includes(rowId)) {
      expandedRowKeys.value.push(rowId)
    }
  })
})

// 获取机器列表
const fetchMachineList = () => {
  machineStore.fetchMachineList()
}

// 处理搜索
const handleSearch = () => {
  machineStore.filters.page = 1
  fetchMachineList()
}

// 处理日期范围变化
const handleDateChange = (val: [string, string] | null) => {
  if (val) {
    machineStore.filters.startDate = val[0]
    machineStore.filters.endDate = val[1]
  } else {
    machineStore.filters.startDate = ''
    machineStore.filters.endDate = ''
  }
  machineStore.filters.page = 1
  fetchMachineList()
}

// 处理重置
const handleReset = () => {
  machineStore.resetFilters()
  dateRange.value = null
  fetchMachineList()
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  machineStore.filters.pageSize = size
  machineStore.filters.page = 1
  fetchMachineList()
}

// 处理当前页变化
const handleCurrentChange = (current: number) => {
  machineStore.filters.page = current
  fetchMachineList()
}

// 处理选择变化
const handleSelectionChange = (selection: Machine[]) => {
  selectedIds.value = selection.map(item => item.id)
}

// 处理添加机器
const handleAdd = () => {
  isEdit.value = false
  resetMachineForm()
  dialogVisible.value = true
}

// 处理删除机器
const handleDelete = (id: number) => {
  ElMessageBox.confirm('确定要删除该机器吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const success = await machineStore.removeMachine(id)
    if (success) {
      ElMessage.success('删除成功')
      selectedIds.value = selectedIds.value.filter(item => item !== id)
    } else {
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 处理批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 台机器吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const success = await machineStore.batchRemoveMachine(selectedIds.value)
    if (success) {
      ElMessage.success('批量删除成功')
      selectedIds.value = []
    } else {
      ElMessage.error('批量删除失败')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 处理刷新单个机器数据
const handleRefresh = async (id: number) => {
  try {
    const machine = await machineStore.getMachineDetail(id)
    if (machine) {
      ElMessage.success('刷新成功')
    } else {
      ElMessage.error('刷新失败')
    }
  } catch (error) {
    console.error('刷新机器数据失败:', error)
    ElMessage.error('刷新失败')
  }
}

// 处理注册机器
const handleRegister = async (id: number) => {
  try {
    const success = await machineStore.registerMachine(id)
    if (success) {
      ElMessage.success('注册成功')
    } else {
      ElMessage.error('注册失败')
    }
  } catch (error) {
    console.error('注册机器失败:', error)
    ElMessage.error('注册失败')
  }
}

// 处理对话框提交
const handleDialogSubmit = async () => {
  if (!machineFormRef.value) return
  
  try {
    await machineFormRef.value.validate()
    dialogLoading.value = true
    
    let result
    if (isEdit.value) {
      // 更新机器
      if (machineForm.id) {
        result = await machineStore.updateExistingMachine(machineForm.id, machineForm)
      }
    } else {
      // 添加机器
      result = await machineStore.addNewMachine(machineForm)
    }
    
    if (result) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      dialogVisible.value = false
      resetMachineForm()
    } else {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    dialogLoading.value = false
  }
}

// 重置机器表单
const resetMachineForm = () => {
  Object.assign(machineForm, {
    id: undefined,
    name: '',
    ip: '',
    cpu: 1,
    memory: 4,
    disk: 100,
    status: 'online'
  })
  
  if (machineFormRef.value) {
    machineFormRef.value.resetFields()
  }
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'online':
      return 'success'
    case 'offline':
      return 'danger'
    case 'maintenance':
      return 'warning'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'online':
      return '在线'
    case 'offline':
      return '离线'
    case 'maintenance':
      return '维护中'
    default:
      return status
  }
}

// 处理行点击事件
const handleRowClick = (row: Machine) => {
  // 只处理主行（非子行）
  if (row.isChild) return
  
  // 转换id为数字类型用于expandedRowKeys数组
  let rowId: number
  if (typeof row.id === 'number') {
    rowId = row.id
  } else {
    const idStr = row.id.toString()
    const parts = idStr.split('-')
    rowId = parseInt(parts[0] || '0')
  }
  
  const index = expandedRowKeys.value.indexOf(rowId)
  if (index > -1) {
    // 折叠行
    expandedRowKeys.value.splice(index, 1)
  } else {
    // 展开行
    expandedRowKeys.value.push(rowId)
  }
}

// 生成子行数据
const getChildren = (row: Machine) => {
  // 生成3个子行数据
  return Array.from({ length: 3 }, (_, index) => {
    // 生成不同的IP地址，基于主行IP的最后一位递增
    const ipParts = row.ip.split('.')
    const lastOctet = parseInt(ipParts[3] || '0')
    const newLastOctet = lastOctet + index + 1
    const newIp = `${ipParts[0]}.${ipParts[1]}.${ipParts[2]}.${newLastOctet}`
    
    // 生成不同的机器名称
    const newName = `${row.name}-node-${index + 1}`
    
    // 随机调整CPU、内存和磁盘规格（在原基础上上下浮动20%）
    const cpuVariation = Math.floor(Math.random() * 4) - 2 // -2到+2核
    const memoryVariation = Math.floor(Math.random() * 8) - 4 // -4到+4GB
    const diskVariation = Math.floor(Math.random() * 200) - 100 // -100到+100GB
    
    // 随机分配状态
    const statuses: Array<'online' | 'offline' | 'maintenance'> = ['online', 'offline', 'maintenance']
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
    
    return {
      ...row,
      id: `${row.id}-${index + 1}`,
      name: newName,
      ip: newIp,
      cpu: Math.max(1, row.cpu + cpuVariation),
      memory: Math.max(1, row.memory + memoryVariation),
      disk: Math.max(10, row.disk + diskVariation),
      status: randomStatus,
      isChild: true
    }
  })
}
</script>

<style scoped>
.machine-list {
  padding: 0 20px 20px 20px;
}

.page-header h2 {
  margin: 0 0 20px 0;
  color: #1890ff;
  font-size: 30px;
  font-weight: 600;
}

.search-filters {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-input {
  width: 250px;
}

.filter-select {
  width: 150px;
}

.date-picker {
  width: 300px;
}

.machine-table {
  margin-bottom: 20px;
  width: 100%;
}

.pagination {
  text-align: center;
  margin-bottom: 20px;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.batch-actions {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>

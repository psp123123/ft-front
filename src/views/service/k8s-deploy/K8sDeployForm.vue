<template>
  <div class="k8s-deploy-form">
    <div class="page-header">
      <h2>部署Kubernetes集群</h2>
      <p>通过分步表单配置Kubernetes集群部署参数</p>
    </div>

    <el-steps :active="activeStep" class="deploy-steps" align-center>
      <el-step title="基础集群信息" />
      <el-step title="节点配置" />
      <el-step title="核心组件配置" />
      <el-step title="网络配置" />
      <el-step title="存储配置" />
      <el-step title="高级配置" />
      <el-step title="部署确认" />
    </el-steps>

    <div class="deploy-content">
      <!-- 步骤1: 基础集群信息 -->
      <div v-if="activeStep === 0" class="step-content">
        <el-form
          ref="step1FormRef"
          :model="deployConfig.clusterBasicInfo"
          :rules="step1Rules"
          label-position="top"
          label-width="120px"
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="集群名称" prop="clusterName">
                <el-input
                  v-model="deployConfig.clusterBasicInfo.clusterName"
                  placeholder="请输入集群名称"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="K8s版本" prop="version">
                <el-select
                  v-model="deployConfig.clusterBasicInfo.version"
                  placeholder="请选择K8s版本"
                  clearable
                >
                  <el-option
                    v-for="version in k8sVersions"
                    :key="version.version"
                    :label="version.version + (version.recommended ? ' (推荐)' : '')"
                    :value="version.version"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="部署模式" prop="deployMode">
                <el-radio-group v-model="deployConfig.clusterBasicInfo.deployMode">
                  <el-radio label="single">单节点</el-radio>
                  <el-radio label="cluster">多节点</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="镜像源" prop="imageSource">
                <el-select
                  v-model="deployConfig.clusterBasicInfo.imageSource"
                  placeholder="请选择镜像源"
                >
                  <el-option label="默认" value="default" />
                  <el-option label="阿里云" value="aliyun" />
                  <el-option label="腾讯云" value="tencent" />
                  <el-option label="自定义" value="custom" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <div v-if="deployConfig.clusterBasicInfo.imageSource === 'custom'" class="custom-registry">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="自定义镜像仓库" prop="customRegistry">
                  <el-input
                    v-model="deployConfig.clusterBasicInfo.customRegistry"
                    placeholder="例如: registry.example.com"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="用户名" prop="registryUsername">
                  <el-input
                    v-model="deployConfig.clusterBasicInfo.registryUsername"
                    placeholder="镜像仓库用户名"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="密码" prop="registryPassword">
                  <el-input
                    v-model="deployConfig.clusterBasicInfo.registryPassword"
                    placeholder="镜像仓库密码"
                    type="password"
                    show-password
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
      </div>

      <!-- 步骤2: 节点配置 -->
      <div v-if="activeStep === 1" class="step-content">
        <el-alert
          title="注意"
          type="info"
          :closable="false"
          class="step-alert"
        >
          主节点至少需要2核CPU和4GB内存，建议选择性能较好的机器
        </el-alert>
        
        <NodeSelect
          :machines="machines"
          v-model="deployConfig.nodeConfig"
          masterTitle="主节点（控制平面）"
          workerTitle="工作节点（数据平面）"
        />

        <div class="node-labels-taints">
          <el-card class="label-taint-card">
            <template #header>
              <div class="card-header-title">
                <span>主节点标签</span>
              </div>
            </template>
            <LabelGroup v-model="deployConfig.nodeConfig.masterLabels" />
          </el-card>
          
          <el-card class="label-taint-card">
            <template #header>
              <div class="card-header-title">
                <span>主节点污点</span>
              </div>
            </template>
            <TaintGroup v-model="deployConfig.nodeConfig.masterTaints" />
          </el-card>
          
          <el-card class="label-taint-card">
            <template #header>
              <div class="card-header-title">
                <span>工作节点标签</span>
              </div>
            </template>
            <LabelGroup v-model="deployConfig.nodeConfig.workerLabels" />
          </el-card>
          
          <el-card class="label-taint-card">
            <template #header>
              <div class="card-header-title">
                <span>工作节点污点</span>
              </div>
            </template>
            <TaintGroup v-model="deployConfig.nodeConfig.workerTaints" />
          </el-card>
        </div>
      </div>

      <!-- 步骤3: 核心组件配置 -->
      <div v-if="activeStep === 2" class="step-content">
        <el-form
          ref="step3FormRef"
          :model="deployConfig.coreComponentsConfig"
          label-position="top"
          label-width="150px"
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="kube-proxy模式">
                <el-select
                  v-model="deployConfig.coreComponentsConfig.kubeProxyMode"
                  placeholder="选择kube-proxy模式"
                >
                  <el-option label="iptables" value="iptables" />
                  <el-option label="ipvs" value="ipvs" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Pause镜像">
                <el-input
                  v-model="deployConfig.coreComponentsConfig.pauseImage"
                  placeholder="自定义pause镜像"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="启用功能">
                <el-checkbox-group v-model="coreFeatures">
                  <el-checkbox label="enableRBAC">启用RBAC</el-checkbox>
                  <el-checkbox label="enablePodSecurityPolicy">启用Pod安全策略</el-checkbox>
                  <el-checkbox label="enableAudit">启用审计日志</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-col>
          </el-row>

          <div v-if="coreFeatures.includes('enableAudit')" class="audit-config">
            <el-form-item label="审计策略文件">
              <el-input
                v-model="deployConfig.coreComponentsConfig.auditPolicy"
                type="textarea"
                rows="4"
                placeholder="输入审计策略配置"
              />
            </el-form-item>
          </div>
        </el-form>
      </div>

      <!-- 步骤4: 网络配置 -->
      <div v-if="activeStep === 3" class="step-content">
        <el-form
          ref="step4FormRef"
          :model="deployConfig.networkConfig"
          :rules="step4Rules"
          label-position="top"
          label-width="150px"
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="网络插件" prop="networkPlugin">
                <el-select
                  v-model="deployConfig.networkConfig.networkPlugin"
                  placeholder="选择网络插件"
                >
                  <el-option label="Calico" value="calico" />
                  <el-option label="Flannel" value="flannel" />
                  <el-option label="Cilium" value="cilium" />
                  <el-option label="Weave" value="weave" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="Pod CIDR" prop="podCIDR">
                <el-input
                  v-model="deployConfig.networkConfig.podCIDR"
                  placeholder="例如: 10.244.0.0/16"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Service CIDR" prop="serviceCIDR">
                <el-input
                  v-model="deployConfig.networkConfig.serviceCIDR"
                  placeholder="例如: 10.96.0.0/12"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="DNS Service IP" prop="dnsServiceIP">
                <el-input
                  v-model="deployConfig.networkConfig.dnsServiceIP"
                  placeholder="例如: 10.96.0.10"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="集群域名" prop="clusterDomain">
                <el-input
                  v-model="deployConfig.networkConfig.clusterDomain"
                  placeholder="例如: cluster.local"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="代理模式" prop="proxyMode">
                <el-select
                  v-model="deployConfig.networkConfig.proxyMode"
                  placeholder="选择代理模式"
                >
                  <el-option label="iptables" value="iptables" />
                  <el-option label="ipvs" value="ipvs" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 网络插件特定配置 -->
          <div v-if="deployConfig.networkConfig.networkPlugin === 'calico'" class="plugin-config">
            <el-form-item label="Calico配置">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="VXLAN模式">
                    <el-switch v-model="deployConfig.networkConfig.calicoConfig.vxlanMode" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="MTU值">
                    <el-input-number
                      v-model="deployConfig.networkConfig.calicoConfig.mtu"
                      :min="1200"
                      :max="9000"
                      :step="100"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form-item>
          </div>

          <div v-if="deployConfig.networkConfig.networkPlugin === 'flannel'" class="plugin-config">
            <el-form-item label="Flannel配置">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="后端类型">
                    <el-select v-model="deployConfig.networkConfig.flannelConfig.backend">
                      <el-option label="VXLAN" value="vxlan" />
                      <el-option label="Host-GW" value="host-gw" />
                      <el-option label="UDP" value="udp" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form-item>
          </div>
        </el-form>
      </div>

      <!-- 步骤5: 存储配置 -->
      <div v-if="activeStep === 4" class="step-content">
        <el-form
          ref="step5FormRef"
          :model="deployConfig.storageConfig"
          label-position="top"
          label-width="150px"
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="默认存储类">
                <el-switch v-model="deployConfig.storageConfig.defaultStorageClass" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="存储供应器" prop="storageProvisioner">
                <el-select
                  v-model="deployConfig.storageConfig.storageProvisioner"
                  placeholder="选择存储供应器"
                >
                  <el-option label="本地路径" value="local-path" />
                  <el-option label="NFS客户端" value="nfs-client" />
                  <el-option label="CSI" value="csi" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 本地路径配置 -->
          <div v-if="deployConfig.storageConfig.storageProvisioner === 'local-path'" class="storage-config">
            <el-form-item label="本地路径">
              <el-input
                v-model="deployConfig.storageConfig.localPathConfig.path"
                placeholder="例如: /var/lib/local-path-provisioner"
              />
            </el-form-item>
          </div>

          <!-- NFS配置 -->
          <div v-if="deployConfig.storageConfig.storageProvisioner === 'nfs-client'" class="storage-config">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="NFS服务器IP">
                  <el-input
                    v-model="deployConfig.storageConfig.nfsConfig.server"
                    placeholder="NFS服务器IP地址"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="NFS共享路径">
                  <el-input
                    v-model="deployConfig.storageConfig.nfsConfig.path"
                    placeholder="例如: /data/nfs"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- CSI配置 -->
          <div v-if="deployConfig.storageConfig.storageProvisioner === 'csi'" class="storage-config">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="CSI驱动名称">
                  <el-input
                    v-model="deployConfig.storageConfig.csiConfig.driver"
                    placeholder="例如: csi.aliyun.com"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="控制器数量">
                  <el-input-number
                    v-model="deployConfig.storageConfig.csiConfig.controllerCount"
                    :min="1"
                    :max="5"
                    :step="1"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
      </div>

      <!-- 步骤6: 高级配置 -->
      <div v-if="activeStep === 5" class="step-content">
        <el-form
          ref="step6FormRef"
          :model="deployConfig.advancedConfig"
          label-position="top"
          label-width="150px"
        >
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="可选组件">
                <el-checkbox-group v-model="advancedComponents">
                  <el-checkbox label="enableNodeLocalDNS">启用NodeLocal DNS</el-checkbox>
                  <el-checkbox label="enableMetricsServer">启用Metrics Server</el-checkbox>
                  <el-checkbox label="enableDashboard">启用Kubernetes Dashboard</el-checkbox>
                  <el-checkbox label="enablePrometheus">启用Prometheus</el-checkbox>
                  <el-checkbox label="enableIngressNginx">启用Ingress Nginx</el-checkbox>
                  <el-checkbox label="enableHelm">启用Helm</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-col>
          </el-row>

          <div class="extra-args">
            <el-card class="extra-args-card">
              <template #header>
                <div class="card-header-title">
                  <span>Kubelet额外参数</span>
                </div>
              </template>
              <KeyValueGroup v-model="deployConfig.advancedConfig.extraKubeletArgs" />
            </el-card>

            <el-card class="extra-args-card">
              <template #header>
                <div class="card-header-title">
                  <span>KubeProxy额外参数</span>
                </div>
              </template>
              <KeyValueGroup v-model="deployConfig.advancedConfig.extraKubeProxyArgs" />
            </el-card>

            <el-card class="extra-args-card">
              <template #header>
                <div class="card-header-title">
                  <span>API Server额外参数</span>
                </div>
              </template>
              <KeyValueGroup v-model="deployConfig.advancedConfig.extraAPIServerArgs" />
            </el-card>
          </div>
        </el-form>
      </div>

      <!-- 步骤7: 部署确认 -->
      <div v-if="activeStep === 6" class="step-content">
        <el-card class="confirm-card">
          <template #header>
            <div class="card-header-title">
              <span>部署配置确认</span>
            </div>
          </template>
          <div class="confirm-content">
            <h3>集群基本信息</h3>
            <div class="confirm-item">
              <span class="label">集群名称:</span>
              <span class="value">{{ deployConfig.clusterBasicInfo.clusterName }}</span>
            </div>
            <div class="confirm-item">
              <span class="label">K8s版本:</span>
              <span class="value">{{ deployConfig.clusterBasicInfo.version }}</span>
            </div>
            <div class="confirm-item">
              <span class="label">镜像源:</span>
              <span class="value">{{ getImageSourceText(deployConfig.clusterBasicInfo.imageSource) }}</span>
            </div>

            <h3>节点配置</h3>
            <div class="confirm-item">
              <span class="label">主节点数量:</span>
              <span class="value">{{ deployConfig.nodeConfig.masterNodes.length }}个</span>
            </div>
            <div class="confirm-item">
              <span class="label">工作节点数量:</span>
              <span class="value">{{ deployConfig.nodeConfig.workerNodes.length }}个</span>
            </div>

            <h3>网络配置</h3>
            <div class="confirm-item">
              <span class="label">网络插件:</span>
              <span class="value">{{ deployConfig.networkConfig.networkPlugin }}</span>
            </div>
            <div class="confirm-item">
              <span class="label">Pod CIDR:</span>
              <span class="value">{{ deployConfig.networkConfig.podCIDR }}</span>
            </div>
            <div class="confirm-item">
              <span class="label">Service CIDR:</span>
              <span class="value">{{ deployConfig.networkConfig.serviceCIDR }}</span>
            </div>

            <h3>存储配置</h3>
            <div class="confirm-item">
              <span class="label">存储供应器:</span>
              <span class="value">{{ deployConfig.storageConfig.storageProvisioner }}</span>
            </div>
            <div class="confirm-item">
              <span class="label">默认存储类:</span>
              <span class="value">{{ deployConfig.storageConfig.defaultStorageClass ? '是' : '否' }}</span>
            </div>

            <h3>高级配置</h3>
            <div class="confirm-item">
              <span class="label">启用组件:</span>
              <span class="value">{{ getEnabledComponents() }}</span>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <div class="step-actions">
      <el-button
        v-if="activeStep > 0"
        @click="prevStep"
        :disabled="loading"
      >
        上一步
      </el-button>
      <div class="action-spacer"></div>
      <el-button
        v-if="activeStep < 6"
        type="primary"
        @click="nextStep"
        :disabled="loading"
      >
        下一步
      </el-button>
      <el-button
        v-if="activeStep === 6"
        type="success"
        :loading="loading"
        @click="submitDeploy"
      >
        开始部署
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import NodeSelect from '@/components/k8s/NodeSelect.vue'
import LabelGroup from '@/components/k8s/LabelGroup.vue'
import TaintGroup from '@/components/k8s/TaintGroup.vue'
import KeyValueGroup from '@/components/k8s/KeyValueGroup.vue'
import type { FormInstance } from 'element-plus'
import {
  getK8sVersions,
  getMachines,
  checkClusterName,
  submitDeployConfig
} from '../../../api/index'
import type { 
  DeployConfig,
  K8sMachineInfo,
  SubmitDeployConfigResponse,
  K8sVersion
} from '../../../types/k8s-deploy'

const router = useRouter()

// 表单引用
const step1FormRef = ref<FormInstance>()
const step4FormRef = ref<FormInstance>()

// 表单数据
const activeStep = ref(0)
const loading = ref(false)
const k8sVersions = ref<any[]>([])
const machines = ref<K8sMachineInfo[]>([])

// 部署配置
const deployConfig = reactive<{
  clusterBasicInfo: {
    clusterName: string
    version: string
    deployMode: 'single' | 'cluster'
    imageSource: 'default' | 'aliyun' | 'tencent' | 'custom'
    customRegistry?: string
    registryUsername?: string
    registryPassword?: string
  }
  nodeConfig: {
    masterNodes: number[]
    workerNodes: number[]
    masterLabels: Record<string, string>
    workerLabels: Record<string, string>
    masterTaints: any[]
    workerTaints: any[]
  }
  coreComponentsConfig: {
    etcdVersion?: string
    apiServerVersion?: string
    controllerManagerVersion?: string
    schedulerVersion?: string
    pauseImage?: string
    kubeProxyMode: 'iptables' | 'ipvs'
    enablePodSecurityPolicy: boolean
    enableRBAC: boolean
    enableAudit: boolean
    auditPolicy?: string
  }
  networkConfig: {
    networkPlugin: 'calico' | 'flannel' | 'cilium' | 'weave'
    podCIDR: string
    serviceCIDR: string
    dnsServiceIP: string
    clusterDomain: string
    proxyMode: 'iptables' | 'ipvs'
    calicoConfig: {
      vxlanMode: boolean
      mtu: number
      ipipMode?: boolean
    }
    flannelConfig: {
      backend: 'vxlan' | 'host-gw' | 'udp'
    }
  }
  storageConfig: {
    defaultStorageClass: boolean
    storageProvisioner: 'local-path' | 'nfs-client' | 'csi'
    localPathConfig: {
      path: string
    }
    nfsConfig: {
      server: string
      path: string
    }
    csiConfig: {
      driver: string
      controllerCount: number
    }
  }
  advancedConfig: {
    enableNodeLocalDNS: boolean
    enableMetricsServer: boolean
    enableDashboard: boolean
    enablePrometheus: boolean
    enableIngressNginx: boolean
    enableHelm: boolean
    extraKubeletArgs: any[]
    extraKubeProxyArgs: any[]
    extraAPIServerArgs: any[]
  }
}>({
  clusterBasicInfo: {
    clusterName: '',
    version: '',
    deployMode: 'cluster',
    imageSource: 'default'
  },
  nodeConfig: {
    masterNodes: [],
    workerNodes: [],
    masterLabels: {},
    workerLabels: {},
    masterTaints: [],
    workerTaints: []
  },
  coreComponentsConfig: {
    kubeProxyMode: 'iptables',
    enablePodSecurityPolicy: false,
    enableRBAC: true,
    enableAudit: false
  },
  networkConfig: {
    networkPlugin: 'calico',
    podCIDR: '10.244.0.0/16',
    serviceCIDR: '10.96.0.0/12',
    dnsServiceIP: '10.96.0.10',
    clusterDomain: 'cluster.local',
    proxyMode: 'iptables',
    calicoConfig: {
      vxlanMode: true,
      mtu: 1450
    },
    flannelConfig: {
      backend: 'vxlan'
    }
  },
  storageConfig: {
    defaultStorageClass: true,
    storageProvisioner: 'local-path',
    localPathConfig: {
      path: '/var/lib/local-path-provisioner'
    },
    nfsConfig: {
      server: '',
      path: ''
    },
    csiConfig: {
      driver: '',
      controllerCount: 1
    }
  },
  advancedConfig: {
    enableNodeLocalDNS: false,
    enableMetricsServer: true,
    enableDashboard: false,
    enablePrometheus: false,
    enableIngressNginx: false,
    enableHelm: true,
    extraKubeletArgs: [],
    extraKubeProxyArgs: [],
    extraAPIServerArgs: []
  }
})

// 核心功能开关
const coreFeatures = computed({
  get: () => {
    const features: string[] = []
    if (deployConfig.coreComponentsConfig.enableRBAC) features.push('enableRBAC')
    if (deployConfig.coreComponentsConfig.enablePodSecurityPolicy) features.push('enablePodSecurityPolicy')
    if (deployConfig.coreComponentsConfig.enableAudit) features.push('enableAudit')
    return features
  },
  set: (value: string[]) => {
    deployConfig.coreComponentsConfig.enableRBAC = value.includes('enableRBAC')
    deployConfig.coreComponentsConfig.enablePodSecurityPolicy = value.includes('enablePodSecurityPolicy')
    deployConfig.coreComponentsConfig.enableAudit = value.includes('enableAudit')
  }
})

// 高级组件开关
const advancedComponents = computed({
  get: () => {
    const components: string[] = []
    if (deployConfig.advancedConfig.enableNodeLocalDNS) components.push('enableNodeLocalDNS')
    if (deployConfig.advancedConfig.enableMetricsServer) components.push('enableMetricsServer')
    if (deployConfig.advancedConfig.enableDashboard) components.push('enableDashboard')
    if (deployConfig.advancedConfig.enablePrometheus) components.push('enablePrometheus')
    if (deployConfig.advancedConfig.enableIngressNginx) components.push('enableIngressNginx')
    if (deployConfig.advancedConfig.enableHelm) components.push('enableHelm')
    return components
  },
  set: (value: string[]) => {
    deployConfig.advancedConfig.enableNodeLocalDNS = value.includes('enableNodeLocalDNS')
    deployConfig.advancedConfig.enableMetricsServer = value.includes('enableMetricsServer')
    deployConfig.advancedConfig.enableDashboard = value.includes('enableDashboard')
    deployConfig.advancedConfig.enablePrometheus = value.includes('enablePrometheus')
    deployConfig.advancedConfig.enableIngressNginx = value.includes('enableIngressNginx')
    deployConfig.advancedConfig.enableHelm = value.includes('enableHelm')
  }
})

// 表单验证规则
const step1Rules = {
  clusterName: [
    { required: true, message: '请输入集群名称', trigger: 'blur' },
    { min: 2, max: 30, message: '集群名称长度在 2 到 30 个字符', trigger: 'blur' }
  ],
  version: [
    { required: true, message: '请选择K8s版本', trigger: 'change' }
  ],
  imageSource: [
    { required: true, message: '请选择镜像源', trigger: 'change' }
  ],
  customRegistry: [
    { required: deployConfig.clusterBasicInfo.imageSource === 'custom', message: '请输入自定义镜像仓库地址', trigger: 'blur' }
  ]
}

const step4Rules = {
  networkPlugin: [
    { required: true, message: '请选择网络插件', trigger: 'change' }
  ],
  podCIDR: [
    { required: true, message: '请输入Pod CIDR', trigger: 'blur' },
    { pattern: /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,2}$/, message: '请输入有效的CIDR格式', trigger: 'blur' }
  ],
  serviceCIDR: [
    { required: true, message: '请输入Service CIDR', trigger: 'blur' },
    { pattern: /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,2}$/, message: '请输入有效的CIDR格式', trigger: 'blur' }
  ],
  dnsServiceIP: [
    { required: true, message: '请输入DNS Service IP', trigger: 'blur' },
    { pattern: /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/, message: '请输入有效的IP地址', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(() => {
  loadK8sVersions()
  loadMachines()
})

const loadK8sVersions = async () => {
  try {
    const response = await getK8sVersions()
    k8sVersions.value = response
    // 自动选择推荐版本
    const recommendedVersion = response.find((version: K8sVersion) => version.recommended)
    if (recommendedVersion) {
      deployConfig.clusterBasicInfo.version = recommendedVersion.version
    }
  } catch (error: any) {
    ElMessage.error('获取K8s版本列表失败: ' + (error.msg || error.message))
  }
}

const loadMachines = async () => {
  try {
    const response = await getMachines({ status: 'online' })
    console.log('获取到的机器列表数据:', response)
    machines.value = response
  } catch (error: any) {
    console.error('获取机器列表失败:', error)
    ElMessage.error('获取机器列表失败: ' + (error.msg || error.message))
  }
}

// 步骤切换
const prevStep = () => {
  activeStep.value--
}

const nextStep = async () => {
  // 验证当前步骤表单
  let isValid = true
  if (activeStep.value === 0) {
    isValid = await step1FormRef.value?.validate() || false
    if (isValid) {
      // 验证集群名称唯一性
      try {
        const response = await checkClusterName({ 
          clusterName: deployConfig.clusterBasicInfo.clusterName 
        })
        if (!response) {
          ElMessage.error('集群名称已存在')
          return false
        }
      } catch (error: any) {
        ElMessage.error('验证集群名称失败: ' + (error.msg || error.message))
        isValid = false
      }
    }
  } else if (activeStep.value === 1) {
    // 验证节点配置
    if (deployConfig.nodeConfig.masterNodes.length === 0) {
      ElMessage.error('请至少选择一个主节点')
      isValid = false
    }
  } else if (activeStep.value === 3) {
    isValid = await step4FormRef.value?.validate() || false
  }

  if (isValid) {
    activeStep.value++
  }
}

// 提交部署
const submitDeploy = async () => {
  loading.value = true
  try {
    const response: SubmitDeployConfigResponse = await submitDeployConfig(
      deployConfig as unknown as DeployConfig
    )
    ElMessage.success('部署任务已创建')
    // 跳转到部署进度页面
    router.push({
      path: '/service/k8s-deploy/progress',
      query: { deployId: response.deployId }
    })
  } catch (error: any) {
    ElMessage.error('提交部署失败: ' + (error.msg || error.message))
  } finally {
    loading.value = false
  }
}

// 辅助方法
const getImageSourceText = (source: string): string => {
  const sourceMap: Record<string, string> = {
    'default': '默认源',
    'aliyun': '阿里云',
    'tencent': '腾讯云',
    'custom': '自定义'
  }
  return sourceMap[source] || source
}

const getEnabledComponents = (): string => {
  const components = []
  if (deployConfig.advancedConfig.enableNodeLocalDNS) components.push('NodeLocal DNS')
  if (deployConfig.advancedConfig.enableMetricsServer) components.push('Metrics Server')
  if (deployConfig.advancedConfig.enableDashboard) components.push('Dashboard')
  if (deployConfig.advancedConfig.enablePrometheus) components.push('Prometheus')
  if (deployConfig.advancedConfig.enableIngressNginx) components.push('Ingress Nginx')
  if (deployConfig.advancedConfig.enableHelm) components.push('Helm')
  return components.length > 0 ? components.join(', ') : '无'
}
</script>

<style scoped>
.k8s-deploy-form {
  width: 100%;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h2 {
  color: #1890ff;
  margin-bottom: 10px;
}

.deploy-steps {
  margin-bottom: 40px;
}

.deploy-content {
  background-color: #fff;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.step-content {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.step-alert {
  margin-bottom: 20px;
}

.node-labels-taints {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin-top: 20px;
  max-height: 350px;
  overflow-y: auto;
  padding-right: 8px;
}

.label-taint-card {
  margin-bottom: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  min-height: 180px;
  display: flex;
  flex-direction: column;
}

.label-taint-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header-title {
  font-weight: bold;
  font-size: 15px;
  color: #1E40AF;
  display: flex;
  align-items: center;
}

.card-header-title::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 16px;
  background-color: #1E40AF;
  border-radius: 3px;
  margin-right: 8px;
}

/* 确保卡片内容区域占满空间 */
.label-taint-card :deep(.el-card__body) {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
}

/* 确保标签和污点内容垂直居中 */
.label-taint-card .label-group,
.label-taint-card .taint-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.core-features {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.audit-config {
  margin-top: 20px;
}

.plugin-config {
  margin-top: 20px;
  padding: 15px;
  background-color: #f0f9eb;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
}

.storage-config {
  margin-top: 20px;
}

.extra-args {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.extra-args-card {
  margin-bottom: 0;
}

.confirm-card {
  margin-bottom: 0;
}

.confirm-content h3 {
  margin-top: 20px;
  margin-bottom: 15px;
  color: #1890ff;
  font-size: 16px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 5px;
}

.confirm-content h3:first-child {
  margin-top: 0;
}

.confirm-item {
  display: flex;
  margin-bottom: 10px;
}

.confirm-item .label {
  font-weight: bold;
  min-width: 120px;
  color: #6b7280;
}

.confirm-item .value {
  color: #374151;
  word-break: break-all;
}

.step-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 30px;
}

.action-spacer {
  flex: 1;
}
</style>
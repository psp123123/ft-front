// K8s版本信息
export interface K8sVersion {
  version: string;
  description: string;
  recommended: boolean;
}

// 机器信息扩展（用于K8s部署）
export interface K8sMachineInfo {
  id: number;
  name: string;
  ip: string;
  cpu: number;
  memory: number;
  disk: number;
  status: 'online' | 'offline' | 'maintenance';
  labels?: Record<string, string>;
  taints?: Taint[];
}

// 污点信息
export interface Taint {
  key: string;
  value: string;
  effect: 'NoSchedule' | 'PreferNoSchedule' | 'NoExecute';
}

// 标签组
export interface LabelGroup {
  labels: Record<string, string>;
}

// 键值对
export interface KeyValuePair {
  key: string;
  value: string;
}

// 基础集群信息
export interface ClusterBasicInfo {
  clusterName: string;
  version: string;
  deployMode: 'single' | 'cluster';
  imageSource: 'default' | 'aliyun' | 'tencent' | 'custom';
  customRegistry?: string;
  registryUsername?: string;
  registryPassword?: string;
}

// 节点配置
export interface NodeConfig {
  masterNodes: number[]; // 主节点ID列表
  workerNodes: number[]; // 工作节点ID列表
  masterLabels?: Record<string, string>;
  workerLabels?: Record<string, string>;
  masterTaints?: Taint[];
  workerTaints?: Taint[];
}

// 核心组件配置
export interface CoreComponentsConfig {
  etcdVersion?: string;
  apiServerVersion?: string;
  controllerManagerVersion?: string;
  schedulerVersion?: string;
  pauseImage?: string;
  kubeProxyMode: 'iptables' | 'ipvs';
  enablePodSecurityPolicy: boolean;
  enableRBAC: boolean;
  enableAudit: boolean;
  auditPolicy?: string;
}

// 网络配置
export interface NetworkConfig {
  networkPlugin: 'calico' | 'flannel' | 'cilium' | 'weave';
  podCIDR: string;
  serviceCIDR: string;
  dnsServiceIP: string;
  clusterDomain: string;
  proxyMode: 'iptables' | 'ipvs';
  calicoConfig?: {
    vxlanMode: boolean;
    mtu: number;
    ipipMode?: boolean;
  };
  flannelConfig?: {
    backend: 'vxlan' | 'host-gw' | 'udp';
  };
}

// 存储配置
export interface StorageConfig {
  defaultStorageClass: boolean;
  storageProvisioner: 'local-path' | 'nfs-client' | 'csi';
  localPathConfig?: {
    path: string;
  };
  nfsConfig?: {
    server: string;
    path: string;
  };
  csiConfig?: {
    driver: string;
    controllerCount: number;
  };
}

// 高级配置
export interface AdvancedConfig {
  enableNodeLocalDNS: boolean;
  enableMetricsServer: boolean;
  enableDashboard: boolean;
  enablePrometheus: boolean;
  enableIngressNginx: boolean;
  enableHelm: boolean;
  extraKubeletArgs?: KeyValuePair[];
  extraKubeProxyArgs?: KeyValuePair[];
  extraAPIServerArgs?: KeyValuePair[];
}

// 完整部署配置
export interface DeployConfig extends ClusterBasicInfo {
  nodeConfig: NodeConfig;
  coreComponentsConfig: CoreComponentsConfig;
  networkConfig: NetworkConfig;
  storageConfig: StorageConfig;
  advancedConfig: AdvancedConfig;
}

// 部署进度信息
export interface DeployProgress {
  progress: number;
  status: 'pending' | 'running' | 'success' | 'failed' | 'cancelled';
  currentStep: string;
  stepProgress: number;
  startTime?: string;
  endTime?: string;
  error?: string;
}

// 部署日志信息
export interface DeployLog {
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  step?: string;
}

// API请求参数
export interface GetK8sVersionsParams {}
export interface GetMachinesParams {
  status?: string;
  keyword?: string;
  minCpu?: number;
  minMemory?: number;
}
export interface CheckClusterNameParams {
  clusterName: string;
}
export interface SubmitDeployConfigParams extends DeployConfig {}
export interface GetDeployProgressParams {
  deployId: string;
}
export interface GetDeployLogsParams {
  deployId: string;
  offset?: number;
  limit?: number;
}

// API响应数据
export type GetK8sVersionsResponse = K8sVersion[];
export type GetMachinesResponse = K8sMachineInfo[];
export type CheckClusterNameResponse = boolean;
export interface SubmitDeployConfigResponse {
  deployId: string;
}
export type GetDeployProgressResponse = DeployProgress;
export interface GetDeployLogsResponse {
  logs: DeployLog[];
  total: number;
  hasMore: boolean;
}

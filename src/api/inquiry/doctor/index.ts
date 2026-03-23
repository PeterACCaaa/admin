import request from '@/config/axios'

// 问诊医生 API
export const InquiryDoctorApi = {
  // ========== 基础配置接口 ==========

  // 获取问诊权限（用户登录后，查询用户图文/视频问诊权限）
  getInquiryPermission: async () => {
    return await request.get({ url: `/inquiry/permission` })
  },

  // 获取问诊规则配置（身份证必填/监护人必填/带出药品等）
  getInquiryRuleConfig: async () => {
    return await request.get({ url: `/inquiry/rule-config` })
  },

  // ========== 患者信息接口 ==========

  // 获取患者列表
  getPatientList: async (params) => {
    return await request.get({ url: `/inquiry/patient/page`, params })
  },

  // 获取历史患者信息
  getLastInquiryRecord: async (params) => {
    return await request.get({ url: `/inquiry/patient/last-record`, params })
  },

  // 删除关联患者
  delSuggestPeople: async (params) => {
    return await request.get({ url: `/inquiry/patient/delete`, params })
  },

  // ========== 过敏史接口 ==========

  // 获取默认过敏列表
  getAllergyList: async () => {
    return await request.get({ url: `/inquiry/allergy/default` })
  },

  // 分页获取过敏数据
  queryAllergyList: async (params) => {
    return await request.get({ url: `/inquiry/allergy/query-list`, params })
  },

  // ========== 药品接口 ==========

  // 查询药品名称
  getProductNames: async (params) => {
    return await request.get({ url: `/inquiry/product/names`, params })
  },

  // 查询药品列表
  getProducts: async (params) => {
    return await request.get({ url: `/inquiry/product/search`, params })
  },

  // 通过条形码查询药品
  queryProductByBarcode: async (params) => {
    return await request.get({ url: `/inquiry/product/barcode`, params })
  },

  // 查询药品用法用量
  usageAndDosageRule: async (data) => {
    return await request.post({ url: `/inquiry/product/usage-dosage-rule`, data })
  },

  // ========== 诊断接口 ==========

  // 推荐诊断
  recommendDiagnosis: async (data) => {
    return await request.post({ url: `/inquiry/diagnosis/recommend`, data })
  },

  // 诊断分页
  diagnosisPages: async (params) => {
    return await request.get({ url: `/inquiry/diagnosis/pages`, params })
  },

  // 常用诊断
  commonDiagnosis: async (params) => {
    return await request.get({ url: `/inquiry/diagnosis/common`, params })
  },

  // ========== 病情描述接口 ==========

  // 获取病情描述
  inquiryMainSuit: async (params) => {
    return await request.get({ url: `/inquiry/main-suit/get`, params })
  },

  // 搜索病情描述
  queryInquiryMainSuit: async (params) => {
    return await request.get({ url: `/inquiry/main-suit/pages`, params })
  },

  // ========== 问诊单接口 ==========

  // 预问诊-字段校验
  drugstoreInquiryPreCheck: async (data) => {
    return await request.post({ url: `/inquiry/pre-check`, data })
  },

  // 创建问诊单
  createInquiry: async (data) => {
    return await request.post({ url: `/inquiry/create`, data })
  },

  // 获取问诊队列
  getInquiryQueue: async (params) => {
    return await request.get({ url: `/inquiry/queue`, params })
  },

  // 取消问诊单
  cancelInquiry: async (params) => {
    return await request.put({ url: `/inquiry/cancel`, params })
  },

  // ========== 处方接口 ==========

  // 获取处方详情
  getPrescription: async (params) => {
    return await request.get({ url: `/inquiry/prescription`, params })
  },

  // ========== 字典接口 ==========

  // 获取字典列表
  getDictList: async (params) => {
    return await request.get({ url: `/system/dict-data/types`, params })
  },

  // ========== IM 相关接口 ==========

  // 获取 IM 用户信息
  getInquiryImUser: async (params) => {
    return await request.get({ url: `/inquiry/im/user`, params })
  },

  // 发起视频通话
  auditStartVideoCall: async (params) => {
    return await request.put({ url: `/inquiry/video/start`, params })
  },

  // ========== 审核接口 ==========

  // 限药审核
  limitDrugAudit: async (data) => {
    return await request.post({ url: `/inquiry/audit/limit-drug`, data })
  },

  // 中药计量审核
  tcmDosageAuditReview: async (data) => {
    return await request.post({ url: `/inquiry/audit/tcm-dosage`, data })
  },

  // 西药数量审核
  checkDosage: async (data) => {
    return await request.post({ url: `/inquiry/audit/check-dosage`, data })
  },

  // ========== 患者检查接口 ==========

  // 参保人信息检查
  getPatientCheck: async (data) => {
    return await request.post({ url: `/inquiry/patient/check`, data })
  },

  // 校验姓名或身份证
  checkNameOrIdCard: async (data) => {
    return await request.post({ url: `/inquiry/form-rule`, data })
  }
}

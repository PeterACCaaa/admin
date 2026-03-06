<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="问诊单号" prop="inquiryNo">
        <el-input v-model="queryParams.inquiryNo" placeholder="请输入问诊单号" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="患者姓名" prop="patientName">
        <el-input v-model="queryParams.patientName" placeholder="请输入患者姓名" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="问诊状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="待接诊" :value="0" />
          <el-option label="问诊中" :value="1" />
          <el-option label="已开方" :value="2" />
          <el-option label="已完成" :value="3" />
          <el-option label="已取消" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="问诊时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="问诊单号" align="center" prop="inquiryNo" min-width="180" />
      <el-table-column label="患者姓名" align="center" prop="patientName" min-width="120" />
      <el-table-column label="患者性别" align="center" prop="patientSex" min-width="80">
        <template #default="{ row }">
          {{ row.patientSex === 1 ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column label="患者年龄" align="center" prop="patientAge" min-width="80" />
      <el-table-column label="接诊医生" align="center" prop="doctorName" min-width="120" />
      <el-table-column label="问诊方式" align="center" prop="inquiryType" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.inquiryType === 1 ? '' : 'success'" round>
            {{ row.inquiryType === 1 ? '图文问诊' : '视频问诊' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="问诊状态" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" round>{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="问诊时间" align="center" prop="createTime" min-width="180"
        :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" fixed="right" min-width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'InquiryRecord' })

const loading = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const queryFormRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  inquiryNo: undefined,
  patientName: undefined,
  status: undefined,
  createTime: []
})

const statusText = (status: number) => {
  const map: Record<number, string> = { 0: '待接诊', 1: '问诊中', 2: '已开方', 3: '已完成', 4: '已取消' }
  return map[status] || '未知'
}

const statusTagType = (status: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: '', 2: 'success', 3: 'info', 4: 'danger' }
  return map[status] || 'info'
}

const getList = async () => {
  loading.value = true
  try {
    // TODO: 替换为实际 API 调用
    list.value = [
      { inquiryNo: 'INQ20250301001', patientName: '张三', patientSex: 1, patientAge: 35, doctorName: '李医生', inquiryType: 1, status: 3, createTime: '2025-03-01 09:30:00' },
      { inquiryNo: 'INQ20250301002', patientName: '王芳', patientSex: 2, patientAge: 28, doctorName: '赵医生', inquiryType: 2, status: 1, createTime: '2025-03-01 10:15:00' },
      { inquiryNo: 'INQ20250302001', patientName: '刘伟', patientSex: 1, patientAge: 42, doctorName: '李医生', inquiryType: 1, status: 2, createTime: '2025-03-02 14:00:00' },
      { inquiryNo: 'INQ20250302002', patientName: '陈静', patientSex: 2, patientAge: 55, doctorName: '孙医生', inquiryType: 2, status: 0, createTime: '2025-03-02 16:20:00' },
      { inquiryNo: 'INQ20250303001', patientName: '赵强', patientSex: 1, patientAge: 60, doctorName: '赵医生', inquiryType: 1, status: 4, createTime: '2025-03-03 08:45:00' },
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const handleDetail = (row: any) => {
  console.log('查看详情:', row.inquiryNo)
}

onMounted(() => {
  getList()
})
</script>

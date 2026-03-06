<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="医生姓名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入医生姓名" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="科室" prop="department">
        <el-select v-model="queryParams.department" placeholder="请选择科室" clearable class="!w-240px">
          <el-option label="全科" value="全科" />
          <el-option label="内科" value="内科" />
          <el-option label="外科" value="外科" />
          <el-option label="儿科" value="儿科" />
          <el-option label="皮肤科" value="皮肤科" />
          <el-option label="中医科" value="中医科" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-240px">
          <el-option label="在线" :value="1" />
          <el-option label="离线" :value="0" />
          <el-option label="停诊" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="handleAdd"><Icon icon="ep:plus" class="mr-5px" /> 新增医生</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="医生编号" align="center" prop="id" min-width="80" />
      <el-table-column label="头像" align="center" min-width="80">
        <template #default="{ row }">
          <el-avatar :size="40" :src="row.avatar">{{ row.name?.charAt(0) }}</el-avatar>
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" prop="name" min-width="100" />
      <el-table-column label="职称" align="center" prop="title" min-width="120" />
      <el-table-column label="科室" align="center" prop="department" min-width="100" />
      <el-table-column label="所属医院" align="center" prop="hospital" min-width="160" show-overflow-tooltip />
      <el-table-column label="擅长" align="center" prop="specialty" min-width="200" show-overflow-tooltip />
      <el-table-column label="今日接诊" align="center" prop="todayCount" min-width="90">
        <template #default="{ row }">
          <span class="text-[#00B955] font-600">{{ row.todayCount }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" min-width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : row.status === 0 ? 'info' : 'danger'" round>
            {{ row.status === 1 ? '在线' : row.status === 0 ? '离线' : '停诊' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" min-width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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
defineOptions({ name: 'InquiryDoctor' })

const loading = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const queryFormRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  department: undefined,
  status: undefined
})

const getList = async () => {
  loading.value = true
  try {
    list.value = [
      { id: 1, name: '李明', title: '主任医师', department: '全科', hospital: '仁济互联网医院', specialty: '常见病、多发病诊治，慢性病管理', todayCount: 12, status: 1, avatar: '' },
      { id: 2, name: '赵红', title: '副主任医师', department: '内科', hospital: '仁济互联网医院', specialty: '心血管疾病、高血压、糖尿病', todayCount: 8, status: 1, avatar: '' },
      { id: 3, name: '孙伟', title: '主治医师', department: '儿科', hospital: '仁济互联网医院', specialty: '儿童常见病、新生儿护理', todayCount: 5, status: 0, avatar: '' },
      { id: 4, name: '王丽', title: '主任医师', department: '皮肤科', hospital: '仁济互联网医院', specialty: '湿疹、荨麻疹、痤疮', todayCount: 0, status: 2, avatar: '' },
      { id: 5, name: '张建国', title: '副主任医师', department: '中医科', hospital: '仁济互联网医院', specialty: '中医内科、中药调理', todayCount: 6, status: 1, avatar: '' },
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleAdd = () => { console.log('新增医生') }
const handleEdit = (row: any) => { console.log('编辑医生:', row.id) }
const handleDelete = (row: any) => { console.log('删除医生:', row.id) }

onMounted(() => { getList() })
</script>

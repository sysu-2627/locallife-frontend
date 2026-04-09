<template>
  <div class="voucher-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>优惠券列表</span>
          <el-button type="primary" @click="handleAdd">新增优惠券</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="优惠券名称">
          <el-input v-model="queryForm.title" placeholder="请输入优惠券名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="优惠券名称" min-width="150" />
        <el-table-column prop="subTitle" label="副标题" min-width="150" show-overflow-tooltip />
        <el-table-column prop="shopId" label="关联商铺" width="100">
          <template #default="{ row }">
            {{ row.shopId ? `商铺${row.shopId}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="payValue" label="面值" width="100" align="center">
          <template #default="{ row }">
            <span class="price">¥{{ row.payValue / 100 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="actualValue" label="抵扣" width="100" align="center">
          <template #default="{ row }">
            <span class="price">¥{{ row.actualValue / 100 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'danger' : 'success'">
              {{ row.type === 1 ? '秒杀券' : '普通券' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rules" label="使用规则" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增优惠券对话框 -->
    <el-dialog v-model="dialogVisible" title="新增优惠券" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="商铺" prop="shopId">
          <el-input-number v-model="formData.shopId" :min="1" placeholder="请输入商铺ID" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入优惠券标题" />
        </el-form-item>
        <el-form-item label="副标题" prop="subTitle">
          <el-input v-model="formData.subTitle" placeholder="请输入副标题" />
        </el-form-item>
        <el-form-item label="面值(分)" prop="payValue">
          <el-input-number v-model="formData.payValue" :min="1" />
        </el-form-item>
        <el-form-item label="抵扣(分)" prop="actualValue">
          <el-input-number v-model="formData.actualValue" :min="1" />
        </el-form-item>
        <el-form-item label="使用规则" prop="rules">
          <el-input v-model="formData.rules" type="textarea" :rows="3" placeholder="请输入使用规则" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryVoucherList, saveVoucher, deleteVoucher } from '@/api/admin'

const queryForm = reactive({
  title: ''
})

const tableData = ref([])
const loading = ref(false)
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const formRef = ref(null)
const formData = reactive({
  shopId: null,
  title: '',
  subTitle: '',
  payValue: 100,
  actualValue: 100,
  rules: '',
  type: 0
})

const formRules = {
  shopId: [{ required: true, message: '请输入商铺ID', trigger: 'blur' }],
  title: [{ required: true, message: '请输入优惠券标题', trigger: 'blur' }],
  payValue: [{ required: true, message: '请输入面值', trigger: 'blur' }],
  actualValue: [{ required: true, message: '请输入抵扣金额', trigger: 'blur' }]
}

const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString()
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...queryForm
    }
    const res = await queryVoucherList(params)
    if (res.success) {
      tableData.value = res.data.records || []
      pagination.total = res.data.total || 0
    }
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  loadData()
}

const handleReset = () => {
  queryForm.title = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.size = val
  loadData()
}

const handleCurrentChange = (val) => {
  pagination.current = val
  loadData()
}

const handleAdd = () => {
  Object.keys(formData).forEach(key => {
    if (key === 'shopId') {
      formData[key] = null
    } else if (key === 'payValue' || key === 'actualValue') {
      formData[key] = 100
    } else if (key === 'type') {
      formData[key] = 0
    } else {
      formData[key] = ''
    }
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await saveVoucher(formData)
        if (res.success) {
          ElMessage.success('新增成功')
          dialogVisible.value = false
          loadData()
        } else {
          ElMessage.error(res.errorMsg || '新增失败')
        }
      } catch (e) {
        ElMessage.error('新增失败')
      }
    }
  })
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定要删除优惠券"${row.title}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    const res = await deleteVoucher(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadData()
    } else {
      ElMessage.error(res.errorMsg || '删除失败')
    }
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.voucher-manage {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .price {
    color: #f56c6c;
    font-weight: 600;
  }

  .pagination-wrapper {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>

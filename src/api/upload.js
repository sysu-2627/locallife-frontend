import request from '@/utils/request'

/**
 * 文件上传相关 API
 */
export const uploadApi = {
  // 上传博客图片（也支持上传用户头像）
  uploadBlogImage(fileOrFormData) {
    // 如果传入的是 FormData，直接使用；否则创建新的 FormData
    const formData = fileOrFormData instanceof FormData 
      ? fileOrFormData 
      : (() => {
          const fd = new FormData()
          fd.append('file', fileOrFormData)
          return fd
        })()
    
    return request({
      url: '/upload/blog',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 删除博客图片
  deleteBlogImage(filename) {
    return request({
      url: '/upload/blog/delete',
      method: 'get',
      params: { name: filename }
    })
  }
}


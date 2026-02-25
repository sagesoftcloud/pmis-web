/***
 * File name: fileInputMixin.js
 *
 * Program Description:
 * This file contains all the reusable functions for downloading a file.
 */
import crud from '@/rest/crud'

export default {
  methods: {
    $_downloadBase64File (href, name) {
      const link = document.createElement('a')
      link.href = href
      link.download = name
      link.click()
    },
    $_fileValidation (file, mode = 'task') {
      const acceptedFileTypes = ['pdf', 'docx', 'xlsx', 'doc', 'xls', 'png', 'jpg', 'jpeg']
      const maxSizeInBytes = 31457280
      const fileType = file.name.split('.')[file.name.split('.').length - 1]
      const filesList = this.documentsArray.map(file => file.name || file.originalname)
      const isSizeValid = file.size <= maxSizeInBytes
      const isTypeValid = acceptedFileTypes.includes(fileType)
      const isFileUnique = mode === 'tagged' || !filesList.includes(file.name)
      if (isSizeValid && isTypeValid && isFileUnique) return file
      return {
        name: file.name,
        size: file.size,
        isInvalid: true,
        errorMessage: !isSizeValid ? 'The file size exceeds the limit allowed' : (!isTypeValid ? 'This document is not supported' : 'This document has a duplicate')
      }
    },
    $_deleteChip (index) {
      this.attachments.splice(index, 1)
    },
    async $_localDownload (file) {
      if (Array.isArray(file)) {
        file.forEach((item) => {
          this.$_downloadFile(item, item.name)
        })
      } else {
        this.$_downloadFile(file, file.name)
      }
    },
    $_downloadFile (blob, name) {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.style.display = 'none'
      link.href = url
      link.download = name
      document.body.appendChild(link)

      link.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        })
      )
      document.body.removeChild(link)
    },
    $_getImageDetails (item, pictureField) {
      if (!item[`${pictureField}`]) return null
      const { _id } = item
      const { fieldname, filename } = item[`${pictureField}`]
      return {
        fieldname,
        filename,
        _id
      }
    },
    async $_download (url, files, callback = () => {}) {
      files.forEach(async (file) => {
        const resp = await crud(`${url}/${file.fieldname}/${file.filename}`).get()
        if (resp.ok) {
          const data = await resp.json()
          const downloadLink = document.createElement('a')
          downloadLink.href = data.file
          downloadLink.download = file.originalname
          downloadLink.click()
          callback()
        } else {
          this.$_localDownload(files)
          callback()
        }
      })
    }
  }
}

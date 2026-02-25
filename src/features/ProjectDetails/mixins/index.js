/***
 * File name: index.js
 *
 * Program Description:
 * This file contains all the reusable functions for the
 * project module
 *
 */

import crud from '../../../rest/crud'

export default {
  methods: {
    async $_getAllMembers () {
      const data = await crud('admin/users').list({ dataview: 'projectUsers', count: 1000000 })

      if (data.ok) {
        for (const i of data.entries) {
          this.membersDropdown.push({
            ...i,
            _id: i.department,
            isHeader: true,
            memberIds: i.members.map(({ _id }) => _id)
          })
          this.membersDropdown = [...this.membersDropdown, ...i.members]
        }

        const profilePictures = await getProfilePictures(data)
        setProfilePictureUrls(profilePictures, this.membersDropdown)
      }
    },
    $_setDepartmentHasFetchedProfilePictures (data) {
      let departmentItems = []

      if (data.ok) {
        departmentItems = data.entries.map(val => ({ ...val, hasFetchedProfilePictures: false }))
        departmentItems = { entries: departmentItems, ok: true }
      }

      this.$_setDropdownItems(departmentItems, 'departmentItems')
    },
    $_addFilesToList (event, mode = 'task') {
      const files = event.dataTransfer ? Object.values(event.dataTransfer.files) : event
      this.newDocs = [...this.newDocs, ...files.map(file => this.$_fileValidation(file, mode))]
    },
    $_removeFileFromList ({ name }) {
      this.newDocs = this.newDocs.filter(item => item.name !== name)
    },
    $_getPlaceholder (member) {
      const name = (typeof member === 'string') ? member : (member.fullName || member.name || '')
      const split = name.trim().split(' ')
      const placeholder = `${split[0][0]}${split[split.length - 1][0]}`

      return placeholder
    },
    $_setDropdownItems (data, propItemName) {
      if (data.ok) {
        this.$_setState({
          [`${propItemName}`]: data.entries
        })
      }
    },
    $_setState (data) {
      this.$store.commit({
        type: 'project/set',
        ...data
      })
    }
  }
}

const setProfilePictureUrls = (profilePictures, membersDropdown) => {
  for (const picture of profilePictures) {
    const found = membersDropdown.find(({ _id }) => _id === picture._id)

    if (found) {
      found.url = picture.file
    }
  }
}

const getProfilePictures = async (data) => {
  const members = data.entries.map(({ members }) => [...members]).flat()
  const result = await Promise.all(
    members.reduce((acc, { _id, url }) => {
      if (url) {
        acc.push(crud(`attachment/user/${_id}/${url.fieldname}/${url.fieldname}`).get({}, true))
      }

      return acc
    }, [])
  )

  return result
}

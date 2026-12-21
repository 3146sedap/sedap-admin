import PagePlaceholder from '../components/PagePlaceholder'

export default function StaffPage() {
  return (
    <PagePlaceholder
      title="Xodimlar"
      description="Xodim qo'shish, rol biriktirish va bloklash"
      permission="staff.read"
      assignee="Jamoa"
      filePath="src/pages/StaffPage.jsx"
    />
  )
}

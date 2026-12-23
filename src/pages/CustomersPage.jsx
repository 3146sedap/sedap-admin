import PagePlaceholder from '../components/PagePlaceholder'

export default function CustomersPage() {
  return (
    <PagePlaceholder
      title="Customer"
      description="Mijozlar jadvali, saralash, ko'rish, tahrirlash va bloklash"
      permission="customers.read"
      assignee="Umar"
      filePath="src/pages/CustomersPage.jsx"
    />
  )
}

import PagePlaceholder from '../components/PagePlaceholder'

export default function OrdersPage() {
  return (
    <PagePlaceholder
      title="Order List"
      description="Buyurtmalar jadvali, holat va sana filtri, qabul va rad tugmalari, sahifalash"
      permission="orders.read"
      assignee="Sarvar"
      filePath="src/pages/OrdersPage.jsx"
    />
  )
}

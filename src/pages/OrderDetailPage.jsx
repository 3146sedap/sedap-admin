import { useParams } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

export default function OrderDetailPage() {
  const { id } = useParams()
  return (
    <PagePlaceholder
      title={`Order Detail #${id}`}
      description="Mijoz, izoh, taomlar, holat tarixi, xarita va kuryer ma'lumotlari"
      permission="orders.read"
      assignee="Sarvar"
      filePath="src/pages/OrderDetailPage.jsx"
    />
  )
}

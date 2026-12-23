import { useParams } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

export default function CustomerDetailPage() {
  const { id } = useParams()
  return (
    <PagePlaceholder
      title={`Customer Detail #${id}`}
      description="Mijoz profili, ko'p buyurtma qilgan va yoqtirgan taomlari, jami xarajat"
      permission="customers.read"
      assignee="Umar"
      filePath="src/pages/CustomerDetailPage.jsx"
    />
  )
}

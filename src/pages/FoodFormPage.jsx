import { useParams } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

export default function FoodFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  return (
    <PagePlaceholder
      title={isEdit ? `Taomni tahrirlash #${id}` : 'Yangi taom qo‘shish'}
      description="Yangi taom yaratish va mavjud taomni tahrirlash uchun yagona forma"
      permission="foods.write"
      assignee="Muhammadamin"
      filePath="src/pages/FoodFormPage.jsx"
    />
  )
}

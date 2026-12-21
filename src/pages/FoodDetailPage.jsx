import { useParams } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

export default function FoodDetailPage() {
  const { id } = useParams()
  return (
    <PagePlaceholder
      title={`Food Detail #${id}`}
      description="Taom tarkibi, ozuqa qiymati, tushum grafigi va sharhlar"
      permission="foods.write"
      assignee="Muhammadamin"
      filePath="src/pages/FoodDetailPage.jsx"
    />
  )
}

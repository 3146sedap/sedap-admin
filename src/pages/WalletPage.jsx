import PagePlaceholder from '../components/PagePlaceholder'

export default function WalletPage() {
  return (
    <PagePlaceholder
      title="Wallet"
      description="Balans, kirim va chiqim, to'lovlar tarixi"
      permission="wallet.read"
      assignee="Hasan"
      filePath="src/pages/WalletPage.jsx"
    />
  )
}

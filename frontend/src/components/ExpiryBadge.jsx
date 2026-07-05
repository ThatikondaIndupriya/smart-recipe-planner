export default function ExpiryBadge({ status }) {
  const styles = {
    critical: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    ok: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  }
  const labels = { critical: '≤3 days', warning: '≤7 days', ok: 'Fresh' }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles.ok}`}>
      {labels[status] || status}
    </span>
  )
}

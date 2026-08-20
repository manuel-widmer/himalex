import { format } from 'date-fns'
import { useSnackbar } from 'notistack'

export function formatFilenameDate(dateString: Date | string = new Date()) {
  return format(dateString, 'yyyy-MM-dd')
}

function escapeCsvValue(value: null | number | string | undefined): string {
  const stringValue = String(value ?? '')

  return `"${stringValue.replaceAll('"', '""')}"`
}

export function useDownloadCsv() {
  const { enqueueSnackbar } = useSnackbar()

  return function download(props: {
    columns: Array<{ header: string; key: string }>
    data: Array<Record<string, null | number | string | undefined>>
    filename: string
  }) {
    const headerRow = props.columns
      .map((column) => escapeCsvValue(column.header))
      .join(',')

    const dataRows = props.data.map((row) =>
      props.columns.map((column) => escapeCsvValue(row[column.key])).join(','),
    )

    const csv = [headerRow, ...dataRows].join('\r\n')

    try {
      const blob = new Blob(['\uFEFF', csv], {
        type: 'text/csv;charset=utf-8',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${props.filename}.csv`

      document.body.appendChild(link)
      link.click()
      link.remove()

      URL.revokeObjectURL(url)
    } catch (err) {
      enqueueSnackbar('Export failed!', {
        variant: 'error',
      })

      console.error(err)
      // Sentry.captureException(err);
    }
  }
}

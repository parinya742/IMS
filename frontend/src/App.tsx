import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { apiUrl } from '@/lib/api'

function App() {
  const [status, setStatus] = useState<'checking' | 'up' | 'down'>('checking')

  useEffect(() => {
    fetch(apiUrl('/up'))
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <div className="flex min-h-svh items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>IMS</CardTitle>
          <CardDescription>
            Laravel + React + PostgreSQL, running in Docker
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            Backend status:{' '}
            <span
              className={
                status === 'up'
                  ? 'text-green-600'
                  : status === 'down'
                    ? 'text-red-600'
                    : 'text-muted-foreground'
              }
            >
              {status}
            </span>
          </p>
          <Button onClick={() => window.location.reload()}>Recheck</Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default App

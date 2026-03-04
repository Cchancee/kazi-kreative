'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'


export default function UnauthorizedPage() {
  const { user } = useAuth()
  
  const lk = user ? user.role : ''


  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-background to-muted/20">
      <Card className="max-w-md p-8 text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to access this page. If you believe this is an error, 
            please contact support.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Your current role doesn't grant access to this resource.
          </p>
        </div>

        <div className="flex gap-3">
          <Link href={`/${lk}`} className="flex-1">
            <Button variant="outline" className="w-full bg-transparent cursor-pointer">
              Go to Dashboard
            </Button>
          </Link>
          <Link href="/" className="flex-1  ">
            <Button className="w-full cursor-pointer">
              Go Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

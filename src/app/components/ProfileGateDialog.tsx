'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface ProfileGateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  missingFields: string[];
}

export function ProfileGateDialog({ open, onOpenChange, missingFields }: ProfileGateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Complete Your Profile</DialogTitle>
              <DialogDescription className="mt-1">
                Required information missing
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            To book or rent services, you must complete the following required fields in your profile:
          </p>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <ul className="space-y-2">
              {missingFields.map((field) => (
                <li key={field} className="flex items-center gap-2 text-sm">
                  <span className="w-1.5 h-1.5 bg-amber-600 rounded-full" />
                  <span className="font-medium">{field}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-muted-foreground">
            This information helps us ensure secure transactions and enables service providers to contact you.
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Link href="/profile/edit">
            <Button className="bg-primary hover:bg-primary/90">
              Complete Profile
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

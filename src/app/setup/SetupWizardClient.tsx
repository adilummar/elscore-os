'use client'

import React, { useState } from 'react'
import { ShieldCheck, User, Phone, CheckCircle, ArrowRight, ArrowLeft, Building2 } from 'lucide-react'
import { initializeOrganizationAction } from './actions'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface SetupWizardClientProps {
  userEmail: string
}

export function SetupWizardClient({ userEmail }: SetupWizardClientProps) {
  const [step, setStep] = useState(1)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleNext = () => {
    if (step === 2) {
      if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
        setError('Please fill in all details before proceeding.')
        return;
      }
      // Simple phone format validation matching our schema rule
      const phoneRegex = /^\+?[0-9\s\-()]+$/
      if (!phoneRegex.test(phone) || phone.length < 5 || phone.length > 20) {
        setError('Invalid phone number format. Use numeric characters (5 to 20 digits).')
        return;
      }
    }
    setError(null)
    setStep(prev => prev + 1)
  }

  const handleBack = () => {
    setError(null)
    setStep(prev => prev - 1)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)

    const res = await initializeOrganizationAction({
      firstName,
      lastName,
      phone
    })

    setIsSubmitting(false)

    if (res.success) {
      setStep(4) // Move to Success step
      setTimeout(() => {
        window.location.replace('/dashboard')
      }, 2000)
    } else {
      setError(res.error || 'Failed to initialize organization.')
    }
  }

  return (
    <div className="min-h-screen bg-surface-2 flex flex-col items-center justify-center p-6 text-white relative select-none">
      {/* Background glowing meshes */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-xl bg-surface/40 backdrop-blur-xl border border-border-color/30/80 rounded-3xl p-8 shadow-2xl relative z-10 transition-all duration-300">
        
        {/* Step Indicator Progress Bar */}
        {step < 4 && (
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-400" />
              <span className="text-xs uppercase font-semibold text-text-muted tracking-wider">Setup Wizard</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map(s => (
                <div
                  key={s}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    s === step 
                      ? 'w-8 bg-teal-400' 
                      : s < step 
                        ? 'w-4 bg-teal-500/40' 
                        : 'w-4 bg-surface-2'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Welcome screen */}
        {step === 1 && (
          <div className="flex flex-col items-center text-center animate-fadeIn">
            <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 rounded-2xl flex items-center justify-center mb-6">
              <ShieldCheck className="w-8 h-8 text-teal-400 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold mb-3 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Welcome to El Score OS
            </h1>
            <p className="text-text-muted text-sm leading-relaxed mb-8 max-w-md">
              You are the first user to authenticate. As the primary administrator, you will initialize the organization structure and bootstrap your CEO profile credentials.
            </p>
            <Button
              onClick={handleNext}
              className="w-full py-6 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Step 2: Information form */}
        {step === 2 && (
          <div className="animate-fadeIn">
            <h2 className="text-xl font-bold mb-2">Create CEO Profile</h2>
            <p className="text-text-muted text-xs mb-6">
              Please enter your operational profile credentials. Your email address is pre-filled from your authenticated session.
            </p>

            <div className="flex flex-col gap-5 mb-8">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">First Name</label>
                  <Input
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(e: any) => setFirstName(e.target.value)}
                    leftIcon={<User className="w-4 h-4" />}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">Last Name</label>
                  <Input
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(e: any) => setLastName(e.target.value)}
                    leftIcon={<User className="w-4 h-4" />}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted mb-1.5 block">Registered Email</label>
                <div className="p-3 bg-surface-3 border border-border-color/30/80 rounded-xl text-text-muted text-sm font-mono block select-text">
                  {userEmail}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted mb-1.5 block">Phone Number</label>
                <Input
                  placeholder="e.g. +91 99999 99999"
                  value={phone}
                  onChange={(e: any) => setPhone(e.target.value)}
                  leftIcon={<Phone className="w-4 h-4" />}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 mb-6 font-medium">
                {error}
              </div>
            )}

            <div className="flex items-center gap-4">
              <Button
                onClick={handleBack}
                variant="ghost"
                className="flex-1 py-5 border border-border-color/30 text-text hover:text-white rounded-xl flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 py-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Bootstrap */}
        {step === 3 && (
          <div className="animate-fadeIn">
            <h2 className="text-xl font-bold mb-2">Review Configurations</h2>
            <p className="text-text-muted text-xs mb-6">
              Confirm your operational profile setup parameters before building the default ledger configuration.
            </p>

            <div className="bg-surface-2/50 border border-border-color/30/80 rounded-2xl p-5 mb-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-border-color/30 pb-3">
                <span className="text-xs text-text-muted font-medium">Role Assignment</span>
                <span className="text-xs bg-teal-500/10 text-teal-400 border border-teal-500/20 px-2.5 py-1 rounded-full font-bold">CEO / Primary Administrator</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Full Name</span>
                <span className="text-xs font-semibold">{firstName} {lastName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">System Email</span>
                <span className="text-xs font-mono text-text">{userEmail}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Phone Contact</span>
                <span className="text-xs font-semibold">{phone}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 mb-6 font-medium">
                {error}
              </div>
            )}

            <div className="flex items-center gap-4">
              <Button
                onClick={handleBack}
                variant="ghost"
                disabled={isSubmitting}
                className="flex-1 py-5 border border-border-color/30 text-text hover:text-white rounded-xl flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Initializing...
                  </>
                ) : (
                  <>
                    Bootstrap Ledger <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Success screen */}
        {step === 4 && (
          <div className="flex flex-col items-center text-center animate-fadeIn py-4">
            <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-8 h-8 text-teal-400 animate-bounce" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-white">
              Ledger Initialized Successfully
            </h2>
            <p className="text-text-muted text-sm leading-relaxed mb-6 max-w-sm">
              Your CEO employee profile, user account maps, and secure administrative controls have been generated.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 font-semibold bg-teal-500/5 border border-teal-500/10 px-4 py-2 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
              Syncing security session ledger... Redirecting...
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

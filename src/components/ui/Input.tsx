'use client'

import * as React from 'react'
import { Eye, EyeOff, Search, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  prefix?: React.ReactNode // e.g. "₹" or "$"
  suffix?: React.ReactNode // e.g. ".com"
  isLoading?: boolean
  onClear?: () => void // specifically for search types to clear input
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      required,
      leftIcon,
      rightIcon,
      prefix,
      suffix,
      isLoading = false,
      onClear,
      id,
      disabled,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId
    const [showPassword, setShowPassword] = React.useState(false)
    const isPassword = type === 'password'
    const isSearch = type === 'search'
    
    const togglePasswordVisibility = () => {
      setShowPassword(prev => !prev)
    }

    const currentType = isPassword ? (showPassword ? 'text' : 'password') : type === 'search' ? 'text' : type

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-text-muted tracking-wider uppercase flex items-center gap-1 select-none"
          >
            {label}
            {required && <span className="text-error" aria-hidden="true">*</span>}
          </label>
        )}
        
        <div className="relative flex items-center w-full">
          {/* Prefix (e.g. currency symbol) */}
          {prefix && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-text-subtle font-medium text-sm">
              {prefix}
            </div>
          )}

          {/* Left Icon (e.g. Search icon) */}
          {!prefix && (leftIcon || isSearch) && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-text-subtle">
              {leftIcon || <Search size={18} />}
            </div>
          )}
          
          <input
            id={inputId}
            ref={ref}
            type={currentType}
            disabled={disabled}
            value={value}
            onChange={onChange}
            className={cn(
              // Base Input Styles
              'w-full py-3 px-4 bg-surface border border-border-color rounded-global text-sm text-text placeholder:text-text-subtle transition-all duration-200 outline-none select-text min-h-[48px] shadow-sm',
              'focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-2',
              
              // Left side paddings for Prefix and Icons
              (prefix) && 'pl-8.5',
              (!prefix && (leftIcon || isSearch)) && 'pl-10',
              
              // Right side paddings for Suffix, Icons, Loader, and Toggles
              (suffix) && 'pr-8.5',
              (isPassword || isSearch || isLoading || rightIcon) && 'pr-10',
              
              // Error State
              error && 'border-error/50 focus:border-error focus:ring-error-subtle',
              className
            )}
            required={required}
            {...props}
          />
          
          {/* Right Suffix (e.g. unit types) */}
          {suffix && !rightIcon && !isLoading && (
            <div className="absolute right-3.5 flex items-center pointer-events-none text-text-subtle text-sm">
              {suffix}
            </div>
          )}

          {/* Right Icon slots (Loader, Toggle, Clear, Custom icon) */}
          <div className="absolute right-3.5 flex items-center gap-1.5 text-text-subtle">
            {isLoading ? (
              <Loader2 size={18} className="animate-spin text-accent" />
            ) : isSearch && value && onClear ? (
              <button
                type="button"
                onClick={onClear}
                className="hover:text-text transition-colors p-0.5 rounded-full hover:bg-surface-2 cursor-pointer"
                aria-label="Clear search input"
              >
                <X size={16} />
              </button>
            ) : isPassword ? (
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="hover:text-text transition-colors p-0.5 rounded-full hover:bg-surface-2 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            ) : rightIcon ? (
              rightIcon
            ) : null}
          </div>
        </div>

        {error ? (
          <p className="text-xs text-error font-medium" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-text-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'

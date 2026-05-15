import { describe, it, expect } from 'vitest'
import { registerSchema, loginSchema } from '../src/services/auth.service'

describe('Auth Validation', () => {
  describe('registerSchema', () => {
    it('should accept valid registration data', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
        name: '张三',
        role: 'student',
      })
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const result = registerSchema.safeParse({
        email: 'invalid-email',
        password: 'password123',
        name: '张三',
        role: 'student',
      })
      expect(result.success).toBe(false)
    })

    it('should reject short password', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: '12345',
        name: '张三',
        role: 'student',
      })
      expect(result.success).toBe(false)
    })

    it('should reject invalid role', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
        name: '张三',
        role: 'admin',
      })
      expect(result.success).toBe(false)
    })

    it('should accept optional studentCode', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
        name: '张三',
        role: 'student',
        studentCode: 'STU001',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('loginSchema', () => {
    it('should accept valid login data', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('should reject missing email', () => {
      const result = loginSchema.safeParse({
        password: 'password123',
      })
      expect(result.success).toBe(false)
    })
  })
})

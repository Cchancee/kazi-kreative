'use client'

import React from "react"

import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from 'firebase/auth'
import { auth, db } from '@/lib/firebase'
import { User } from '@/types'
import { doc, serverTimestamp, setDoc, getDoc, updateDoc } from "firebase/firestore"
import { adminService } from '@/lib/adminService'
import { GoogleAuthProvider, signInWithPopup, signInWithCredential } from "firebase/auth"
import { sanitizeSkills } from '@/lib/skillUtils'

const provider = new GoogleAuthProvider()

interface AuthContextType {
  user: User | null
  firebaseUser: FirebaseUser | null
  loading: boolean
  isNewUser: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
  switchRole: (role: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  loginWithGoogleOneTap: (idToken: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [isNewUser, setIsNewUser] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    let unsubscribe: (() => void) | undefined

    const setup = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence)
      } catch (error) {
        console.error('Persistence error:', error)
      }

      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseUser(firebaseUser)
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid)
          const userDoc = await getDoc(userDocRef)

          if (userDoc.exists()) {
            const userData = userDoc.data()
            const role = userData.role || 'learner'
            const normalizedSkills = sanitizeSkills(userData.skills)

            if (!Array.isArray(userData.skills) || normalizedSkills.length !== userData.skills.length) {
              try {
                await updateDoc(userDocRef, {
                  skills: normalizedSkills,
                  updatedAt: serverTimestamp(),
                })
              } catch (skillsSyncError) {
                console.warn('Could not normalize user skills on login:', skillsSyncError)
              }
            }
            
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || userData.displayName || 'User',
              avatar: userData.avatar || undefined,
              skills: normalizedSkills,
              role,
              createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(),
              updatedAt: userData.updatedAt?.toDate ? userData.updatedAt.toDate() : new Date(),
            })
            setIsNewUser(false)
          } else {
            // User doc doesn't exist, set default learner role
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || 'User',
              avatar: firebaseUser.photoURL || undefined,
              skills: [],
              role: 'learner',
              createdAt: new Date(firebaseUser.metadata.creationTime || ''),
              updatedAt: new Date(),
            })
            setIsNewUser(true)
          }
        } catch (error) {
          console.error('Error fetching user data:', error)
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'User',
            avatar: firebaseUser.photoURL || undefined,
            skills: [],
            role: 'learner',
            createdAt: new Date(firebaseUser.metadata.creationTime || ''),
            updatedAt: new Date(),
          })
          setIsNewUser(true)
        }
      } else {
        setFirebaseUser(null)
        setUser(null)
        setIsNewUser(false)
      }
      setLoading(false)
      })
    }

    setup()

    return () => unsubscribe?.()
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      adminService.logUserActivity(
        result.user.uid,
        result.user.email || email,
        'user_login',
        'user',
        result.user.uid,
        { method: 'email' }
      ).catch(console.error)
    } catch (error: any) {
      let message = "Something went wrong"

      if (error.code === "auth/invalid-credential") {
        message = "Invalid email or password"
      }
      if (error.code === "auth/user-not-found") {
        message = "Account does not exist"
      }
      if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Try later."
      }

      throw new Error(message)
    }
  }

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      if (result.user) {
        const userRef = doc(db, "users", result.user.uid)
        try {
          await setDoc(userRef, {
            email,
            displayName,
            avatar: null,
            skills: [],
            role: null, // Role will be set during onboarding
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            onboardingCompleted: false,
          })
        } catch (err) {
          throw err
        }
        adminService.logUserActivity(
          result.user.uid,
          email,
          'user_registered',
          'user',
          result.user.uid,
          { displayName }
        ).catch(console.error)
        setUser({
          id: result.user.uid,
          email: result.user.email || '',
          displayName: displayName,
          skills: [],
          role: "",
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        setIsNewUser(true)
      }
    } catch (error: any) {
      let message = "Something went wrong"

      if (error.code === "auth/email-already-in-use") {
        message = "This Email is already in use"
      }

      throw new Error(message)
    }
  }

  const loginWithGoogle = async() => {
    const result = await signInWithPopup(auth, provider)
    const firebaseUser = result.user

    const userRef = doc(db, "users", firebaseUser.uid)
    const userSnap = await getDoc(userRef)

    // create Firestore user if first login
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        avatar: firebaseUser.photoURL,
        skills: [],
        role: "learner", // IMPORTANT
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      adminService.logUserActivity(
        firebaseUser.uid,
        firebaseUser.email || '',
        'user_registered',
        'user',
        firebaseUser.uid,
        { method: 'google', displayName: firebaseUser.displayName }
      ).catch(console.error)
    } else {
      const normalizedSkills = sanitizeSkills(userSnap.data().skills)
      await updateDoc(userRef, {
        lastLogin: new Date(),
        ...(Array.isArray(userSnap.data().skills) ? {} : { skills: normalizedSkills }),
      })
      adminService.logUserActivity(
        firebaseUser.uid,
        firebaseUser.email || '',
        'user_login',
        'user',
        firebaseUser.uid,
        { method: 'google' }
      ).catch(console.error)
    }
  }

  const loginWithGoogleOneTap = async (idToken: string) => {
    const credential = GoogleAuthProvider.credential(idToken)
    const result = await signInWithCredential(auth, credential)
    const firebaseUser = result.user

    const userRef = doc(db, "users", firebaseUser.uid)
    const userSnap = await getDoc(userRef)

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        avatar: firebaseUser.photoURL,
        skills: [],
        role: "learner",
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      adminService.logUserActivity(
        firebaseUser.uid,
        firebaseUser.email || '',
        'user_registered',
        'user',
        firebaseUser.uid,
        { method: 'google_one_tap', displayName: firebaseUser.displayName }
      ).catch(console.error)
    } else {
      const normalizedSkills = sanitizeSkills(userSnap.data().skills)
      await updateDoc(userRef, {
        lastLogin: new Date(),
        ...(Array.isArray(userSnap.data().skills) ? {} : { skills: normalizedSkills }),
      })
      adminService.logUserActivity(
        firebaseUser.uid,
        firebaseUser.email || '',
        'user_login',
        'user',
        firebaseUser.uid,
        { method: 'google_one_tap' }
      ).catch(console.error)
    }
  }

  const logout = async () => {
    setLoading(true)
    try {
      await signOut(auth)
      setUser(null)
      setFirebaseUser(null)
    } finally {
      setLoading(false)
    }
  }

  const switchRole = async (role: string) => {
    setLoading(true)
    try {
      const userDocRef = doc(db, 'users', firebaseUser?.uid || '')
      await updateDoc(userDocRef, { role })
      setUser(prevUser => prevUser ? { ...prevUser, role } : null)
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error: any) {
      let message = "Something went wrong"

      if (error.code === "auth/user-not-found") {
        message = "No account found with this email address"
      }
      if (error.code === "auth/too-many-requests") {
        message = "Too many requests. Please try again later."
      }
      if (error.code === "auth/invalid-email") {
        message = "Invalid email address"
      }

      throw new Error(message)
    }
  }

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, isNewUser, signIn, signUp, logout, switchRole, loginWithGoogle, loginWithGoogleOneTap, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

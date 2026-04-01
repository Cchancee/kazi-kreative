import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { TrainerReport } from '@/types'

const COL = 'trainerReports'

function mapReport(id: string, d: Record<string, any>): TrainerReport {
  return {
    id,
    learnerId: d.learnerId,
    learnerName: d.learnerName,
    learnerEmail: d.learnerEmail,
    trainerId: d.trainerId,
    trainerName: d.trainerName,
    courseId: d.courseId,
    courseTitle: d.courseTitle,
    reason: d.reason,
    description: d.description,
    proofUrls: d.proofUrls || [],
    status: d.status || 'pending',
    registrarResponse: d.registrarResponse,
    registrarId: d.registrarId,
    registrarName: d.registrarName,
    createdAt: d.createdAt?.toDate?.() ?? new Date(),
    resolvedAt: d.resolvedAt?.toDate?.(),
  }
}

export async function submitTrainerReport(
  report: Omit<TrainerReport, 'id' | 'status' | 'createdAt' | 'resolvedAt'>
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...report,
    status: 'pending',
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function getAllTrainerReports(): Promise<TrainerReport[]> {
  const snap = await getDocs(
    query(collection(db, COL), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => mapReport(d.id, d.data() as Record<string, any>))
}

export async function getMyTrainerReports(learnerId: string): Promise<TrainerReport[]> {
  const snap = await getDocs(
    query(collection(db, COL), where('learnerId', '==', learnerId), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => mapReport(d.id, d.data() as Record<string, any>))
}

export async function respondToReport(
  reportId: string,
  response: string,
  registrarId: string,
  registrarName: string,
  status: TrainerReport['status']
): Promise<void> {
  await updateDoc(doc(db, COL, reportId), {
    registrarResponse: response,
    registrarId,
    registrarName,
    status,
    resolvedAt: serverTimestamp(),
  })
}

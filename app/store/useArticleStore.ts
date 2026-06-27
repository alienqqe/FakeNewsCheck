'use client'

import { create } from 'zustand'
import { PredictionResult } from '../types/PredictionResult'
import { ClaimResult } from '../types/ClaimResult'

type ArticleState = {
  articleLink: string
  articleText: string
  claimOffset: number
  singleClaim: string
  predictionResult: PredictionResult | null
  claimResult: ClaimResult | null
  searchFilter: string
  setSearchFilter: (searchFilter: string) => void
  setClaimResult: (claimResult: ClaimResult) => void
  setSingleClaim: (singleClaim: string) => void
  setArticleLink: (articleLink: string) => void
  setArticleText: (articleText: string) => void
  setClaimOffset: (claimOffset: number) => void
  setPredictionResult: (predictionResult: PredictionResult) => void
  clearClaimResult: () => void
  clearPredictionResult: () => void
  resetArticleLink: () => void
  resetArticleText: () => void
}

export const useArticleStore = create<ArticleState>((set) => ({
  articleLink: '',
  articleText: '',
  claimOffset: 0,
  claimResult: null,
  predictionResult: null,
  singleClaim: '',
  searchFilter: '',
  setSearchFilter: (searchFilter) => set({ searchFilter }),
  setClaimResult: (claimResult) => set({ claimResult }),
  setSingleClaim: (singleClaim) => set({ singleClaim }),
  setArticleLink: (articleLink) => set({ articleLink }),
  setArticleText: (articleText) => set({ articleText }),
  setClaimOffset: (claimOffset) =>
    set({ claimOffset: Math.max(0, claimOffset) }),
  setPredictionResult: (predictionResult) => set({ predictionResult }),
  clearClaimResult: () => set({ claimResult: null }),
  clearPredictionResult: () => set({ predictionResult: null }),
  resetArticleLink: () => set({ articleLink: '' }),
  resetArticleText: () => set({ articleText: '' }),
}))

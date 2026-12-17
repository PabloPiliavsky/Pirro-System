// Anchored to REQ-EJE-001, REQ-EJE-006
import { useState, useEffect } from 'react'
import { useEjercicios } from '../hooks/useEjercicios'
import { EjerciciosHeader } from './EjerciciosHeader'
import { EjerciciosSearchBar } from './EjerciciosSearchBar'
import { EjerciciosGrid } from './EjerciciosGrid'
import { EjercicioFormModal } from './EjercicioFormModal'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { VStack } from '@/components/ui/VStack'

const EJERCICIOS_PAGE_SIZE = 10

export function EjerciciosPage() {
  const {
    ejercicios,
    equipamiento,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    selectedMuscles,
    toggleMuscleFilter,
    muscleGroups,
    handleSave,
    handleDelete,
  } = useEjercicios()

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEjercicio, setSelectedEjercicio] = useState(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(EJERCICIOS_PAGE_SIZE)

  useEffect(() => {
    setPage(1)
  }, [searchQuery, selectedMuscles, pageSize])

  const isShowAll = pageSize === 'all'
  const numericPageSize = isShowAll ? ejercicios.length || 1 : Number(pageSize)
  const totalPages = isShowAll ? 1 : Math.max(1, Math.ceil(ejercicios.length / numericPageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedEjercicios = isShowAll
    ? ejercicios
    : ejercicios.slice((safePage - 1) * numericPageSize, safePage * numericPageSize)

  const openCreate = () => {
    setSelectedEjercicio(null)
    setModalOpen(true)
  }

  const openEdit = (ej) => {
    setSelectedEjercicio(ej)
    setModalOpen(true)
  }

  return (
    <VStack className="gap-6">
      <EjerciciosHeader onOpenCreate={openCreate} />

      <EjerciciosSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        muscleGroups={muscleGroups}
        selectedMuscles={selectedMuscles}
        onToggleMuscleFilter={toggleMuscleFilter}
      />

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
          {error}
        </div>
      )}

      <EjerciciosGrid
        ejercicios={paginatedEjercicios}
        loading={loading}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <PaginationBar
        currentPage={safePage}
        totalItems={ejercicios.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        itemLabel="ejercicios"
      />

      {modalOpen && (
        <EjercicioFormModal
          ejercicio={selectedEjercicio}
          equipamientoList={equipamiento}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </VStack>
  )
}

export default EjerciciosPage
